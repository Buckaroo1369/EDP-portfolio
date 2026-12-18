/* ========================================
   CVT — GALAXY BACKGROUND
   A fixed canvas of twinkling stars that sits
   behind every page, plus a rare shooting star.
   The soft nebula glow lives in global.css.
======================================== */

// STAR COLORS (taken from the palette in global.css)

const STAR_COLORS = [
    "232, 237, 247",   // stardust
    "199, 213, 234",   // moonlight
    "102, 140, 203",   // stellar
    "189, 164, 119"    // gold (rare)
];

// TUNING KNOBS

const STAR_DENSITY = 7000;          // one star per this many pixels of screen
const MAX_STARS = 450;              // never draw more than this
const PARALLAX_STRENGTH = 0.12;     // how much stars drift while scrolling
const SHOOTING_STAR_DELAY = [6000, 14000];   // ms between shooting stars


/* ----------------------------------------
   CONSTELLATIONS
   Star positions come from the real sky (RA / Dec), flattened
   into a 0-1 box. x runs left to right across the shape and
   y runs top to bottom, both measured in "widths", so
   `aspect` is the shape's height divided by its width.
---------------------------------------- */

const CONSTELLATION_FADE_IN = 2500;     // ms for the lines to glow in
const CONSTELLATION_PARALLAX = 0.04;    // they drift less than the stars, being far away

const CONSTELLATION_STAR_SIZES = { small: 1.4, mid: 2.0, big: 2.8 };

// LEO: the lion, for the zodiac sign. Gold, like the sun that rules it.

const LEO = {
    name: "LEO",
    symbol: "\u264C\uFE0E",
    color: "189, 164, 119",
    anchor: { x: 0.64, y: 0.12 },   // top-left corner, as a fraction of the screen
    aspect: 0.483,

    stars: {
        regulus:  { x: 0.817, y: 0.483, size: "big" },     // the lion's heart
        eta:      { x: 0.826, y: 0.318, size: "small" },
        algieba:  { x: 0.723, y: 0.212, size: "mid" },
        adhafera: { x: 0.750, y: 0.089, size: "small" },
        rasalas:  { x: 0.944, y: 0.000, size: "small" },
        algenubi: { x: 1.000, y: 0.077, size: "small" },   // these first six make the "sickle", the mane
        zosma:    { x: 0.283, y: 0.189, size: "mid" },
        chertan:  { x: 0.282, y: 0.364, size: "small" },
        denebola: { x: 0.000, y: 0.393, size: "big" }      // the tail
    },

    lines: [
        ["regulus", "eta"],
        ["eta", "algieba"],
        ["algieba", "adhafera"],
        ["adhafera", "rasalas"],
        ["rasalas", "algenubi"],
        ["algieba", "zosma"],
        ["zosma", "denebola"],
        ["denebola", "chertan"],
        ["chertan", "zosma"],
        ["chertan", "regulus"]
    ]
};

// SAGITTARIUS: the archer, for the Green Archers. Green, naturally.
// Its brightest stars form the famous "teapot" shape.

const SAGITTARIUS = {
    name: "SAGITTARIUS",
    symbol: "\u2650\uFE0E",
    color: "104, 178, 138",
    anchor: { x: 0.05, y: 0.50 },
    aspect: 0.854,

    stars: {
        alnasl:        { x: 1.000, y: 0.377, size: "mid" },     // the tip of the arrow
        kausMedia:     { x: 0.751, y: 0.332, size: "mid" },
        kausBorealis:  { x: 0.638, y: 0.000, size: "mid" },
        phi:           { x: 0.349, y: 0.118, size: "small" },
        nunki:         { x: 0.191, y: 0.066, size: "big" },
        tau:           { x: 0.000, y: 0.169, size: "small" },
        ascella:       { x: 0.071, y: 0.336, size: "mid" },
        kausAustralis: { x: 0.700, y: 0.675, size: "big" },     // the bow, drawn back
        eta:           { x: 0.806, y: 0.854, size: "small" }
    },

    lines: [
        ["alnasl", "kausMedia"],
        ["kausMedia", "kausBorealis"],
        ["kausBorealis", "phi"],
        ["phi", "nunki"],
        ["nunki", "tau"],
        ["tau", "ascella"],
        ["ascella", "phi"],
        ["ascella", "kausAustralis"],
        ["kausAustralis", "kausMedia"],
        ["kausAustralis", "eta"]
    ]
};

const CONSTELLATIONS = [LEO, SAGITTARIUS];


/* ----------------------------------------
   SETUP
---------------------------------------- */

document.addEventListener("DOMContentLoaded", () => {
    startGalaxy();
});

function startGalaxy() {

    const galaxy = {
        canvas: createCanvas(),
        stars: [],
        shootingStar: null,
        nextShootingStarAt: 0,
        reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        startedAt: performance.now()
    };

    createNebulaLayer();

    resizeGalaxy(galaxy);
    window.addEventListener("resize", () => resizeGalaxy(galaxy));

    // People who prefer less motion get one still sky, no animation.
    if (galaxy.reducedMotion) {
        drawFrame(galaxy, 0);
        return;
    }

    scheduleShootingStar(galaxy, performance.now());
    requestAnimationFrame(time => animateGalaxy(galaxy, time));
}

function createCanvas() {

    const canvas = document.createElement("canvas");

    canvas.className = "galaxy-canvas";
    canvas.setAttribute("aria-hidden", "true");

    document.body.prepend(canvas);

    return canvas;
}

function createNebulaLayer() {

    const nebula = document.createElement("div");

    nebula.className = "galaxy-nebula";
    nebula.setAttribute("aria-hidden", "true");

    document.body.prepend(nebula);
}

function resizeGalaxy(galaxy) {

    const ratio = window.devicePixelRatio || 1;
    const { canvas } = galaxy;

    // Draw at the screen's real pixel density so stars stay crisp.
    canvas.width = window.innerWidth * ratio;
    canvas.height = window.innerHeight * ratio;

    canvas.getContext("2d").setTransform(ratio, 0, 0, ratio, 0, 0);

    galaxy.stars = createStars(window.innerWidth, window.innerHeight);
}


/* ----------------------------------------
   STARS
---------------------------------------- */

function createStars(width, height) {

    const total = Math.min(MAX_STARS, Math.floor((width * height) / STAR_DENSITY));
    const stars = [];

    for (let i = 0; i < total; i++) {
        stars.push(createStar(width, height));
    }

    return stars;
}

function createStar(width, height) {

    // depth: 0.2 is far away (tiny, slow), 1 is close (bigger, faster).
    const depth = 0.2 + Math.random() * 0.8;

    // Gold stars are special, so they only show up about 1 time in 12.
    const colorIndex = Math.random() < 0.08
        ? 3
        : Math.floor(Math.random() * 3);

    return {
        x: Math.random() * width,
        y: Math.random() * height,
        depth: depth,
        radius: 0.3 + depth * 1.1,
        color: STAR_COLORS[colorIndex],
        twinkleSpeed: 0.0006 + Math.random() * 0.0018,
        twinklePhase: Math.random() * Math.PI * 2
    };
}

function drawStar(context, star, time, scrollOffset, height) {

    // Close stars slide further than far ones, which gives a feeling of depth.
    let y = star.y - scrollOffset * star.depth * PARALLAX_STRENGTH;

    // Wrap around so the sky never runs out of stars.
    y = ((y % height) + height) % height;

    // Brightness gently rises and falls between 0.25 and 1.
    const twinkle = 0.625 + 0.375 * Math.sin(time * star.twinkleSpeed + star.twinklePhase);
    const opacity = twinkle * (0.35 + star.depth * 0.65);

    context.beginPath();
    context.arc(star.x, y, star.radius, 0, Math.PI * 2);
    context.fillStyle = `rgba(${star.color}, ${opacity})`;
    context.fill();

    // The closest stars get a soft halo.
    if (star.depth > 0.85) {
        context.beginPath();
        context.arc(star.x, y, star.radius * 3.2, 0, Math.PI * 2);
        context.fillStyle = `rgba(${star.color}, ${opacity * 0.12})`;
        context.fill();
    }
}


/* ----------------------------------------
   SHOOTING STAR
---------------------------------------- */

function scheduleShootingStar(galaxy, now) {

    const [shortest, longest] = SHOOTING_STAR_DELAY;

    galaxy.nextShootingStarAt = now + shortest + Math.random() * (longest - shortest);
}

function launchShootingStar(galaxy, now) {

    const width = window.innerWidth;
    const height = window.innerHeight;

    galaxy.shootingStar = {
        startX: width * (0.3 + Math.random() * 0.6),
        startY: height * Math.random() * 0.4,
        length: 140 + Math.random() * 100,
        travel: 380 + Math.random() * 220,
        startedAt: now,
        duration: 900
    };
}

function drawShootingStar(context, galaxy, now) {

    const star = galaxy.shootingStar;
    const progress = (now - star.startedAt) / star.duration;

    // Once it has crossed the sky, put it away and wait for the next one.
    if (progress >= 1) {
        galaxy.shootingStar = null;
        scheduleShootingStar(galaxy, now);
        return;
    }

    // It flies toward the lower left, fading out as it goes.
    const headX = star.startX - star.travel * progress;
    const headY = star.startY + star.travel * 0.55 * progress;
    const tailX = headX + star.length;
    const tailY = headY - star.length * 0.55;
    const fade = 1 - progress;

    const trail = context.createLinearGradient(headX, headY, tailX, tailY);
    trail.addColorStop(0, `rgba(232, 237, 247, ${fade})`);
    trail.addColorStop(1, "rgba(232, 237, 247, 0)");

    context.beginPath();
    context.moveTo(headX, headY);
    context.lineTo(tailX, tailY);
    context.strokeStyle = trail;
    context.lineWidth = 1.4;
    context.stroke();
}


/* ----------------------------------------
   CONSTELLATION DRAWING
---------------------------------------- */

function getConstellationScale(screenWidth) {

    // Phones get a bigger share of the screen so the shapes stay readable.
    if (screenWidth < 700) {
        return screenWidth * 0.5;
    }

    return Math.min(screenWidth * 0.28, 400);
}

function drawConstellations(galaxy, context, time) {

    const width = window.innerWidth;
    const height = window.innerHeight;
    const scale = getConstellationScale(width);

    // Lines and stars slowly glow in after the page loads.
    const fade = galaxy.reducedMotion
        ? 1
        : Math.min(1, (time - galaxy.startedAt) / CONSTELLATION_FADE_IN);

    CONSTELLATIONS.forEach(constellation => {
        drawConstellation(context, constellation, { width, height, scale, fade, time });
    });
}

function drawConstellation(context, constellation, view) {

    // Where the constellation's top-left corner sits right now.
    const originX = constellation.anchor.x * view.width;
    const originY = constellation.anchor.y * view.height - window.scrollY * CONSTELLATION_PARALLAX;

    // Turns a star's 0-1 position into real screen pixels.
    const toScreen = star => ({
        x: originX + star.x * view.scale,
        y: originY + star.y * view.scale
    });

    drawConstellationLines(context, constellation, toScreen, view.fade);
    drawConstellationStars(context, constellation, toScreen, view);
    drawConstellationLabel(context, constellation, originX, originY, view);
}

function drawConstellationLines(context, constellation, toScreen, fade) {

    context.strokeStyle = `rgba(${constellation.color}, ${0.28 * fade})`;
    context.lineWidth = 1;

    constellation.lines.forEach(([fromName, toName]) => {
        const from = toScreen(constellation.stars[fromName]);
        const to = toScreen(constellation.stars[toName]);

        context.beginPath();
        context.moveTo(from.x, from.y);
        context.lineTo(to.x, to.y);
        context.stroke();
    });
}

function drawConstellationStars(context, constellation, toScreen, view) {

    Object.values(constellation.stars).forEach((star, index) => {
        const position = toScreen(star);
        const radius = CONSTELLATION_STAR_SIZES[star.size];

        // Each star twinkles on its own beat, a little slower than the background ones.
        const twinkle = 0.75 + 0.25 * Math.sin(view.time * 0.0012 + index * 1.7);
        const opacity = twinkle * view.fade;

        // Soft halo first, then the bright core on top.
        context.beginPath();
        context.arc(position.x, position.y, radius * 4, 0, Math.PI * 2);
        context.fillStyle = `rgba(${constellation.color}, ${opacity * 0.14})`;
        context.fill();

        context.beginPath();
        context.arc(position.x, position.y, radius, 0, Math.PI * 2);
        context.fillStyle = `rgba(232, 237, 247, ${opacity})`;
        context.fill();
    });
}

function drawConstellationLabel(context, constellation, originX, originY, view) {

    const labelY = originY + constellation.aspect * view.scale + 30;

    context.font = '10px "Space Mono", monospace';
    context.letterSpacing = "3px";
    context.fillStyle = `rgba(${constellation.color}, ${0.6 * view.fade})`;
    context.fillText(`${constellation.symbol}  ${constellation.name}`, originX, labelY);
    context.letterSpacing = "0px";
}


/* ----------------------------------------
   ANIMATION LOOP
---------------------------------------- */

function animateGalaxy(galaxy, time) {

    if (!galaxy.shootingStar && time >= galaxy.nextShootingStarAt) {
        launchShootingStar(galaxy, time);
    }

    drawFrame(galaxy, time);

    requestAnimationFrame(next => animateGalaxy(galaxy, next));
}

function drawFrame(galaxy, time) {

    const context = galaxy.canvas.getContext("2d");
    const height = window.innerHeight;

    context.clearRect(0, 0, window.innerWidth, height);

    galaxy.stars.forEach(star => {
        drawStar(context, star, time, window.scrollY, height);
    });

    drawConstellations(galaxy, context, time);

    if (galaxy.shootingStar) {
        drawShootingStar(context, galaxy, time);
    }
}
