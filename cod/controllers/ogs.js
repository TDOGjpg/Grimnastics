/* MAIN MENU */

        const ogsMenu = document.getElementById("ogsMenu");
        const ogsMenuButton = document.getElementById("ogsMenuButton");

        ogsMenuButton.addEventListener("click", function () {
            ogsMenu.classList.toggle("active");

            ogsMenuButton.textContent = ogsMenu.classList.contains("active")
                ? "MENU −"
                : "MENU +";
        });

        document.addEventListener("click", function (event) {
            if (!ogsMenu.contains(event.target)) {
                ogsMenu.classList.remove("active");
                ogsMenuButton.textContent = "MENU +";
            }
        });

        /* FOOTER MENU */

        const grimFooter = document.getElementById("grimFooter");
        const footerMenuButton = document.getElementById("footerMenuButton");
        const footerPlus = document.getElementById("footerPlus");

        function toggleFooter() {
            const isOpen = grimFooter.classList.toggle("footer-open");

            footerMenuButton.setAttribute("aria-expanded", isOpen);
            footerPlus.textContent = isOpen ? "−" : "+";
        }

        footerMenuButton.addEventListener("click", toggleFooter);

        footerMenuButton.addEventListener("keydown", function (event) {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                toggleFooter();
            }
        });

        /* BIG RED BUTTON */

        const bigRedButton = document.getElementById("bigRedButton");
        const buttonExplosion = document.getElementById("buttonExplosion");
        const explosionMessage = document.getElementById("explosionMessage");
        const buttonCounter = document.getElementById("buttonCounter");

        let buttonPresses = 0;
        let explosionTimeout;

        const explosionMessages = [
            "WHAT<br>HAVE<br>YOU DONE?!",
            "NO<br>GOING<br>BACK.",
            "SYSTEM<br>ERROR!",
            "TOO<br>LATE<br>NOW.",
            "WELCOME<br>TO THE<br>CHAOS.",
            "YOU<br>ASKED<br>FOR THIS."
        ];

        bigRedButton.addEventListener("click", function () {
            buttonPresses++;

            buttonCounter.textContent = "PRESSES: " + buttonPresses;

            explosionMessage.innerHTML =
                explosionMessages[(buttonPresses - 1) % explosionMessages.length];

            buttonExplosion.classList.remove("active");
            void buttonExplosion.offsetWidth;
            buttonExplosion.classList.add("active");

            clearTimeout(explosionTimeout);

            explosionTimeout = setTimeout(function () {
                buttonExplosion.classList.remove("active");
            }, 850);
        });

        /* VIDEO PLAYBACK */

        document.querySelectorAll(".film-item video").forEach(function (video) {
            video.addEventListener("play", function () {
                document.querySelectorAll(".film-item video").forEach(function (otherVideo) {
                    if (otherVideo !== video) {
                        otherVideo.pause();
                    }
                });
            });
        });

        /* VIDEO PREVIEWS */

        document.querySelectorAll(".film-item video").forEach(function (video) {
            video.addEventListener("loadeddata", function () {
                try {
                    video.currentTime = 0.1;
                } catch (error) {
                    // Ignore preview errors.
                }
            }, { once: true });
        });

        /* IMAGE LIGHTBOX */

        const lightbox = document.getElementById("lightbox");
        const lightboxImage = document.getElementById("lightboxImage");
        const lightboxClose = document.getElementById("lightboxClose");

        document.querySelectorAll(".fashion-item img").forEach(function (image) {
            image.addEventListener("click", function () {
                lightboxImage.src = image.src;
                lightboxImage.alt = image.alt;
                lightbox.classList.add("active");
            });
        });

        function closeLightbox() {
            lightbox.classList.remove("active");
            lightboxImage.src = "";
        }

        lightboxClose.addEventListener("click", closeLightbox);

        lightbox.addEventListener("click", function (event) {
            if (event.target === lightbox) {
                closeLightbox();
            }
        });

        document.addEventListener("keydown", function (event) {
            if (event.key === "Escape") {
                closeLightbox();
            }
        });

        /* LANGUAGE SWITCH */

        const languageButtons = document.querySelectorAll("[data-language]");
        const translatableElements = document.querySelectorAll("[data-en][data-nl]");

        function setLanguage(language) {
            document.documentElement.lang = language;

            translatableElements.forEach(function (element) {
                element.innerHTML = element.getAttribute("data-" + language);
            });

            languageButtons.forEach(function (button) {
                button.classList.toggle(
                    "active",
                    button.getAttribute("data-language") === language
                );
            });

            try {
                localStorage.setItem("grimLanguage", language);
            } catch (error) {
                // Language switching still works without local storage.
            }
        }

        languageButtons.forEach(function (button) {
            button.addEventListener("click", function () {
                setLanguage(button.getAttribute("data-language"));
            });
        });

        let savedLanguage = "en";

        try {
            savedLanguage = localStorage.getItem("grimLanguage") || "en";
        } catch (error) {
            savedLanguage = "en";
        }

        setLanguage(savedLanguage);

        /* =====================================
           DIGITAL MELTDOWN — CHAOS MODE
        ===================================== */

        const chaosToggle = document.getElementById("chaosToggle");
        const chaosFlash = document.getElementById("chaosFlash");

        /* Keep the chaos control visible while the mobile viewport moves. */
        const chaosMobileQuery = window.matchMedia("(max-width: 700px)");
        let chaosPositionFrame = 0;

        function updateChaosTogglePosition() {
            if (!chaosToggle) return;

            if (!chaosMobileQuery.matches) {
                ["position", "top", "bottom", "right", "left"].forEach(property => {
                    chaosToggle.style.removeProperty(property);
                });
                return;
            }

            const viewport = window.visualViewport;
            const viewportTop = viewport ? viewport.pageTop : window.scrollY;
            const viewportHeight = viewport ? viewport.height : window.innerHeight;
            const safeArea = parseFloat(getComputedStyle(document.documentElement)
                .getPropertyValue("--chaos-safe-bottom")) || 0;
            const bottomGap = Math.max(12, safeArea);
            const top = Math.max(
                viewportTop + 8,
                viewportTop + viewportHeight - chaosToggle.offsetHeight - bottomGap
            );

            chaosToggle.style.setProperty("position", "absolute", "important");
            chaosToggle.style.setProperty("top", `${Math.round(top)}px`, "important");
            chaosToggle.style.setProperty("bottom", "auto", "important");
            chaosToggle.style.setProperty("right", "max(10px, env(safe-area-inset-right, 0px))", "important");
            chaosToggle.style.setProperty("left", "auto", "important");
        }

        function scheduleChaosTogglePosition() {
            if (chaosPositionFrame) return;
            chaosPositionFrame = requestAnimationFrame(function () {
                chaosPositionFrame = 0;
                updateChaosTogglePosition();
            });
        }

        window.addEventListener("scroll", scheduleChaosTogglePosition, { passive: true });
        window.addEventListener("resize", scheduleChaosTogglePosition);
        window.visualViewport?.addEventListener("scroll", scheduleChaosTogglePosition, { passive: true });
        window.visualViewport?.addEventListener("resize", scheduleChaosTogglePosition);
        chaosMobileQuery.addEventListener?.("change", scheduleChaosTogglePosition);
        if ("ResizeObserver" in window && chaosToggle) {
            new ResizeObserver(scheduleChaosTogglePosition).observe(chaosToggle);
        }
        updateChaosTogglePosition();

        let particleInterval = null;
        let chaosInterval = null;
        let bannerInterval = null;
        let flashInterval = null;

        const chaosSymbols = [
            "✳︎", "!", "ERROR", "404", "GRIM",
            "NOPE", "WTF", "☠", "✕", "SYSTEM",
            "CHAOS", "???", "!!!", "∞",
            "DESTROY", "GLITCH", "HELP", "VOID"
        ];

        const chaosBanners = [
            "WELCOME TO THE MELTDOWN",
            "SYSTEM FAILURE",
            "NOTHING IS UNDER CONTROL",
            "THE GRIMNASTICS HAVE TAKEN OVER",
            "ERROR ERROR ERROR",
            "REALITY.EXE HAS STOPPED WORKING",
            "MAKE SOME NOISE",
            "THIS IS NOT A DRILL",
            "TOO MUCH INTERNET",
            "WE HAVE LOST CONTROL"
        ];

        function randomNumber(min, max) {
            return Math.random() * (max - min) + min;
        }

        /* CREATE FLOATING SYMBOLS */

        function createChaosParticle() {
            if (!document.body.classList.contains("chaos-mode")) return;

            const particle = document.createElement("div");
            particle.className = "chaos-particle";

            particle.textContent =
                chaosSymbols[Math.floor(Math.random() * chaosSymbols.length)];

            particle.style.left = Math.random() * 100 + "vw";
            particle.style.top = Math.random() * 100 + "vh";

            particle.style.setProperty(
                "--move-x",
                randomNumber(-350, 350) + "px"
            );

            particle.style.setProperty(
                "--move-y",
                randomNumber(-350, 350) + "px"
            );

            particle.style.setProperty(
                "--rotation",
                randomNumber(-700, 700) + "deg"
            );

            particle.style.setProperty(
                "--duration",
                randomNumber(1.2, 3.5) + "s"
            );

            document.body.appendChild(particle);

            setTimeout(function () {
                particle.remove();
            }, 4000);
        }

        /* BIG MOVING TEXT */

        function createChaosBanner() {
            if (!document.body.classList.contains("chaos-mode")) return;

            const banner = document.createElement("div");
            banner.className = "chaos-banner";

            banner.textContent =
                chaosBanners[Math.floor(Math.random() * chaosBanners.length)];

            banner.style.top = randomNumber(10, 85) + "vh";
            banner.style.animationDuration = randomNumber(2, 4) + "s";

            document.body.appendChild(banner);

            setTimeout(function () {
                banner.remove();
            }, 4500);
        }

        /* RANDOM FLASH */

        function createChaosFlash() {
            if (!document.body.classList.contains("chaos-mode")) return;

            chaosFlash.classList.remove("active");
            void chaosFlash.offsetWidth;
            chaosFlash.classList.add("active");
        }

        /* RANDOM ELEMENT MOVEMENT */

        function distortRandomElement() {
            if (!document.body.classList.contains("chaos-mode")) return;

            const elements = document.querySelectorAll(
                ".archive-section, .wip-section, .fashion-item, .film-item, .archive-index a"
            );

            const randomElement =
                elements[Math.floor(Math.random() * elements.length)];

            if (!randomElement) return;

            randomElement.animate([
                {
                    transform: "translate(0,0) rotate(0deg) scale(1)"
                },
                {
                    transform:
                        "translate(" +
                        randomNumber(-45, 45) + "px," +
                        randomNumber(-35, 35) + "px) " +
                        "rotate(" + randomNumber(-12, 12) + "deg) " +
                        "scale(" + randomNumber(.85, 1.2) + ")"
                },
                {
                    transform: "translate(0,0) rotate(0deg) scale(1)"
                }
            ], {
                duration: randomNumber(500, 1200),
                easing: "ease-in-out"
            });
        }

        /* START CHAOS */

        function startChaos() {
            document.body.classList.add("chaos-mode");

            chaosToggle.classList.add("active");
            chaosToggle.setAttribute("aria-pressed", "true");
            chaosToggle.textContent = "STOP THE CHAOS ✕";

            // Floating symbols appear continuously.
            particleInterval = setInterval(function () {
                for (let i = 0; i < 5; i++) {
                    createChaosParticle();
                }
            }, 160);

            // Huge text crosses the screen.
            bannerInterval = setInterval(function () {
                createChaosBanner();
            }, 1800);

            // Random page elements get thrown around.
            chaosInterval = setInterval(function () {
                for (let i = 0; i < 3; i++) {
                    distortRandomElement();
                }
            }, 300);

            // Occasional pink glitch flash.
            flashInterval = setInterval(function () {
                if (Math.random() > .35) {
                    createChaosFlash();
                }
            }, 1200);
        }

        /* STOP CHAOS */

        function stopChaos() {
            document.body.classList.remove("chaos-mode");

            chaosToggle.classList.remove("active");
            chaosToggle.setAttribute("aria-pressed", "false");
            chaosToggle.textContent = "CHAOS MODE: OFF";

            clearInterval(particleInterval);
            clearInterval(bannerInterval);
            clearInterval(chaosInterval);
            clearInterval(flashInterval);

            particleInterval = null;
            bannerInterval = null;
            chaosInterval = null;
            flashInterval = null;

            document.querySelectorAll(
                ".chaos-particle, .chaos-banner"
            ).forEach(function (element) {
                element.remove();
            });

            chaosFlash.classList.remove("active");
        }

        /* CHAOS BUTTON */

        chaosToggle.addEventListener("click", function () {
            if (document.body.classList.contains("chaos-mode")) {
                stopChaos();
            } else {
                startChaos();
            }
        });
