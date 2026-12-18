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
        reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches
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

    if (galaxy.shootingStar) {
        drawShootingStar(context, galaxy, time);
    }
}
