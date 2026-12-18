
/* ========================================
   CVT — CONTACT LOCATION MAP
======================================== */

document.addEventListener("DOMContentLoaded", () => {

    const mapElement = document.getElementById("contact-map");

    if (!mapElement || typeof L === "undefined") return;

    const myLocation = [8.378061, 124.861983];

    const map = L.map("contact-map", {
        scrollWheelZoom: false,
        zoomControl: true
    }).setView(myLocation, 14);


    // MAP LAYERS

    const streetLayer = L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
            maxZoom: 19,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        }
    );

    const satelliteLayer = L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        {
            maxZoom: 19,
            attribution: "Tiles &copy; Esri"
        }
    );

    // Default map view
    streetLayer.addTo(map);

    // Layer selector
    L.control.layers(
        {
            "Street Map": streetLayer,
            "Satellite View": satelliteLayer
        },
        null,
        {
            collapsed: false,
            position: "topright"
        }
    ).addTo(map);


    // LOCATION DATA

    const locations = [
        {
            name: "My Location",
            description: "My personal point of reference.",
            coordinates: [8.378061, 124.861983],
            type: "personal"
        },
        {
            name: "Northern Bukidnon State College",
            description: "My college and academic institution.",
            coordinates: [8.35962, 124.86808]
        },
        {
            name: "Jollibee Manolo Fortich",
            description: "Jollibee along Sayre Highway.",
            coordinates: [8.3674375, 124.8653906]
        },
        {
            name: "MR.DIY — Fuentes Building",
            description: "MR.DIY branch in Manolo Fortich.",
            coordinates: [8.3672, 124.8663],
            approximate: true
        },
        {
            name: "Centennial Plaza",
            description: "The town's central public plaza.",
            coordinates: [8.3675, 124.8658],
            approximate: true
        },
        {
            name: "Immaculate Conception Church",
            description: "The town's parish church.",
            coordinates: [8.3683625, 124.8658281]
        },
        {
            name: "Prince Hypermart",
            description: "Prince Hypermart, Manolo Fortich.",
            coordinates: [8.36725, 124.86715]
        },
        {
            name: "Manolo Fortich Bus Terminal",
            description: "The town's public transportation terminal.",
            coordinates: [8.3662875, 124.8649844]
        },
        {
            name: "Vertex",
            description: "A location in Manolo Fortich.",
            coordinates: [8.361322, 124.865614]
        },
        {
            name: "MF Grand Arena",
            description: "Manolo Fortich Grand Arena.",
            coordinates: [8.376444, 124.864719]
        },
        {
            name: "7-Eleven Manolo Centro",
            description: "7-Eleven along Sayre Highway.",
            coordinates: [8.36879, 124.86477]
        }
    ];


    // CUSTOM MAP PINS

    function createPin(isPersonal) {

        const color = isPersonal ? "#BDA477" : "#668CCB";

        return L.divIcon({
            className: "cvt-marker-wrapper",

            html: `
                <svg
                    width="38"
                    height="48"
                    viewBox="0 0 38 48"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    <path
                        d="M19 2C9.6 2 2 9.6 2 19C2 31 19 46 19 46C19 46 36 31 36 19C36 9.6 28.4 2 19 2Z"
                        fill="${color}"
                        stroke="#E8EDF7"
                        stroke-width="1.5"
                    />
                    <circle
                        cx="19"
                        cy="19"
                        r="6"
                        fill="#070C1A"
                    />
                    ${isPersonal ? `
                        <circle
                            cx="19"
                            cy="19"
                            r="3"
                            fill="#BDA477"
                        />
                    ` : ""}
                </svg>
            `,

            iconSize: [38, 48],
            iconAnchor: [19, 46],
            popupAnchor: [0, -42]
        });
    }


    // ADD MARKERS

    locations.forEach(location => {

        const marker = L.marker(location.coordinates, {
            icon: createPin(location.type === "personal")
        }).addTo(map);

        const approximateNote = location.approximate
            ? "<small>Approximate marker — verify its position.</small>"
            : "";

        marker.bindPopup(`
            <div class="cvt-map-popup">

                <span class="popup-number">
                    ${location.type === "personal" ? "PERSONAL LOCATION" : "POINT OF INTEREST"}
                </span>

                <h3>${location.name}</h3>

                <p>${location.description}</p>

                ${approximateNote}

            </div>
        `);

    });


    // MAP SCALE

    L.control.scale({
        imperial: false
    }).addTo(map);


    // SCROLL BEHAVIOR

    map.on("click", () => {
        map.scrollWheelZoom.enable();
    });

    map.on("mouseout", () => {
        map.scrollWheelZoom.disable();
    });

});
