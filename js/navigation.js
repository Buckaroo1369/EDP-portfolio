
/* ========================================
   CVT — SHARED NAVIGATION
======================================== */

document.addEventListener("DOMContentLoaded", () => {

    const header = document.getElementById("site-header");

    if (header && !header.querySelector(".nav-container")) {

        const pages = [
            { name: "Home", url: "index.html" },
            { name: "About", url: "about.html" },
            { name: "Journey", url: "journey.html" },
            { name: "Works", url: "works.html" },
            { name: "Interests", url: "interests.html" },
            { name: "Contact", url: "contact.html" }
        ];

        const currentPage =
            window.location.pathname.split("/").pop() || "index.html";

        const navLinks = pages.map(page => {
            const active = currentPage === page.url;

            return `
                <li>
                    <a
                        href="${page.url}"
                        class="${active ? "active" : ""}"
                        ${active ? 'aria-current="page"' : ""}
                    >
                        ${page.name}
                    </a>
                </li>
            `;
        }).join("");

        header.innerHTML = `
            <nav class="site-header">
                <div class="nav-container">

                    <a href="index.html" class="nav-brand">
                        <img
                            src="assets/images/cvt-emblem.png"
                            alt="CVT celestial bird emblem"
                            class="brand-logo"
                        >
                        <span class="brand-name">CVT.</span>
                    </a>

                    <ul class="nav-links" id="nav-links">
                        ${navLinks}
                    </ul>

                    <div class="nav-status">
                        <span class="status-dot"></span>
                        <span>EXPLORING THE UNKNOWN</span>
                    </div>

                    <button
                        class="menu-toggle"
                        id="menu-toggle"
                        aria-label="Toggle navigation"
                        aria-expanded="false"
                        aria-controls="nav-links"
                    >
                        <span></span>
                        <span></span>
                    </button>

                </div>
            </nav>
        `;

        // MOBILE MENU

        const menuToggle = document.getElementById("menu-toggle");
        const navMenu = document.getElementById("nav-links");

        menuToggle.addEventListener("click", () => {
            const isOpen = navMenu.classList.toggle("open");

            menuToggle.classList.toggle("active", isOpen);
            menuToggle.setAttribute("aria-expanded", String(isOpen));
        });

        // CLOSE MENU AFTER NAVIGATION

        navMenu.querySelectorAll("a").forEach(link => {
            link.addEventListener("click", () => {
                navMenu.classList.remove("open");
                menuToggle.classList.remove("active");
                menuToggle.setAttribute("aria-expanded", "false");
            });
        });

        // CLOSE MENU WITH ESCAPE

        document.addEventListener("keydown", event => {
            if (event.key === "Escape") {
                navMenu.classList.remove("open");
                menuToggle.classList.remove("active");
                menuToggle.setAttribute("aria-expanded", "false");
            }
        });

    }

    // SHARED FOOTER

    if (!document.querySelector(".site-footer")) {

        const footer = document.createElement("footer");
        footer.className = "site-footer";

        footer.innerHTML = `
            <div class="footer-container">

                <div class="footer-brand">
                    <span class="footer-logo">CVT.</span>
                    <p>Somewhere between code and cosmos.</p>
                </div>

                <div class="footer-navigation">
                    <a href="index.html">Home</a>
                    <a href="about.html">About</a>
                    <a href="journey.html">Journey</a>
                    <a href="works.html">Works</a>
                    <a href="interests.html">Interests</a>
                    <a href="contact.html">Contact</a>
                </div>

                <div class="footer-bottom">
                    <span>© ${new Date().getFullYear()} CLISTER VINCE TUDTUD</span>
                    <span>MADE WHILE EXPLORING THE UNKNOWN.</span>
                </div>

            </div>
        `;

        document.body.appendChild(footer);
    }

});
