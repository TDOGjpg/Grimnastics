(function () {

    /* =====================================
       TRANSLATIONS
    ===================================== */

    const translations = {

        en: {
            menu: "MENU",
            navHome: "Home",
            navAbout: "About",
            navOgs: "DE OG'S",
            navManifest: "Manifest",
            navChannel: "The GRIMNASTICS CHANNEL",

            heroLabel: "WELCOME TO OUR LITTLE CORNER OF THE INTERNET.",
            heroSubtitleOne: "TWO GOONS.<br>TOO MANY PLANS.",
            heroSubtitleTwo: "NOT ENOUGH TIME.",

            invitationLabel: "YOU'RE INVITED. NO APPLICATION NEEDED.",

            invitationOne: "The GRIMNASTICS is about making things together. Learning from each other, trying stuff you've never tried and turning random ideas into something real.",
            invitationTwo: "You don't need experience. You don't need a masterplan. You don't even need to know where to start.",
            invitationThree: "Just bring your ideas, your curiosity and a willingness to create something with someone else.",
            invitationHighlight: "THERE'S ROOM FOR ONE MORE.",

            manifestTopline: "OKAY, BUT FIRST...",
            ringOne: "THE GRIMNASTICS ✳︎ MAKE SOMETHING ✳︎ MAKE A MESS ✳︎ MAKE IT TOGETHER ✳︎",
            ringTwo: "NO RULES? WELL, A FEW IDEAS ✳︎ READ THE MANIFEST ✳︎",
            sideLeft: "ATTENTION PLEASE!!!",
            sideRight: "THIS IS IMPORTANT!!!",
            buttonSmall: "⚠︎ HEY YOU!!! ⚠︎",
            buttonMain: "READ THE<br>MANIFEST",
            buttonBottom: "CLICK IT. CLICK IT. CLICK IT. ↗︎",
            manifestBottomline: "YOU KNOW YOU WANT TO.",

            marquee: "MAKE SOMETHING. MAKE A MESS. MAKE IT TOGETHER. ✳︎",

            footerMenu: "MENU",
            footerTitle: "TOGETHER WE CAN BE GRIMTASTIC.",
            footerHome: "HOME",
            footerAbout: "ABOUT",
            footerOgs: "DE OG'S",
            footerManifest: "MANIFEST",
            footerChannel: "THE GRIMNASTICS CHANNEL"
        },

        nl: {
            menu: "MENU",
            navHome: "Home",
            navAbout: "Over ons",
            navOgs: "DE OG'S",
            navManifest: "Manifest",
            navChannel: "Het GRIMNASTICS-kanaal",

            heroLabel: "WELKOM IN ONS KLEINE HOEKJE VAN HET INTERNET.",
            heroSubtitleOne: "TWEE GOONS.<br>TE VEEL PLANNEN.",
            heroSubtitleTwo: "TE WEINIG TIJD.",

            invitationLabel: "JE BENT UITGENODIGD. AANMELDEN HOEFT NIET.",

            invitationOne: "The GRIMNASTICS draait om samen dingen maken. Van elkaar leren, dingen proberen die je nog nooit hebt gedaan en willekeurige ideeën omzetten in iets echts.",
            invitationTwo: "Je hebt geen ervaring nodig. Je hebt geen masterplan nodig. Je hoeft niet eens te weten waar je moet beginnen.",
            invitationThree: "Neem gewoon je ideeën, je nieuwsgierigheid en de bereidheid mee om samen met iemand anders iets te creëren.",
            invitationHighlight: "ER IS NOG PLEK VOOR ÉÉN.",

            manifestTopline: "OKÉ, MAAR EERST...",
            ringOne: "THE GRIMNASTICS ✳︎ MAAK IETS ✳︎ MAAK ER EEN ZOOITJE VAN ✳︎ MAAK HET SAMEN ✳︎",
            ringTwo: "GEEN REGELS? NOU, EEN PAAR IDEEËN ✳︎ LEES HET MANIFEST ✳︎",
            sideLeft: "EVEN OPLETTEN!!!",
            sideRight: "DIT IS BELANGRIJK!!!",
            buttonSmall: "⚠︎ JIJ DAAR!!! ⚠︎",
            buttonMain: "LEES HET<br>MANIFEST",
            buttonBottom: "KLIK EROP. KLIK EROP. KLIK EROP. ↗︎",
            manifestBottomline: "JE WILT HET TOCH.",

            marquee: "MAAK IETS. MAAK ER EEN ZOOITJE VAN. MAAK HET SAMEN. ✳︎",

            footerMenu: "MENU",
            footerTitle: "SAMEN KUNNEN WE GRIMTASTIC ZIJN.",
            footerHome: "HOME",
            footerAbout: "OVER ONS",
            footerOgs: "DE OG'S",
            footerManifest: "MANIFEST",
            footerChannel: "HET GRIMNASTICS-KANAAL"
        }

    };


    /* =====================================
       CHANGE LANGUAGE
    ===================================== */

    function setLanguage(language) {

        if (!translations[language]) {
            language = "en";
        }

        document.documentElement.lang = language;

        document.querySelectorAll("[data-i18n]").forEach(element => {

            const key = element.dataset.i18n;
            const translation = translations[language][key];

            if (translation !== undefined) {
                element.innerHTML = translation;
            }

        });

        document.getElementById("language-en").classList.toggle("active", language === "en");
        document.getElementById("language-nl").classList.toggle("active", language === "nl");
        document.getElementById("language-en").setAttribute("aria-pressed", String(language === "en"));
        document.getElementById("language-nl").setAttribute("aria-pressed", String(language === "nl"));

        try {
            localStorage.setItem("grimnastics-language", language);
        } catch (error) {
            console.warn("Could not save language preference.", error);
        }

    }


    /* =====================================
       LANGUAGE BUTTON EVENTS
    ===================================== */

    document.getElementById("language-en").addEventListener("click", function () {
        setLanguage("en");
    });

    document.getElementById("language-nl").addEventListener("click", function () {
        setLanguage("nl");
    });


    /* =====================================
       MENU DROPDOWN
    ===================================== */

    window.toggleMenu = function () {
        const dropdown = document.getElementById("myDropdown");
        const menuButton = document.getElementById("menuButton");
        const isOpen = dropdown.classList.toggle("show");

        menuButton.setAttribute("aria-expanded", String(isOpen));
    };


    /* =====================================
       RANDOM GLITCH ON MANIFEST BUTTON
    ===================================== */

    const manifestButton = document.querySelector(".manifest-button");

    if (manifestButton && window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) {

        function randomGlitch() {

            if (Math.random() > 0.55) {

                manifestButton.style.filter =
                    `hue-rotate(${Math.random() * 90 - 45}deg)`;

                manifestButton.style.translate =
                    `${Math.random() * 8 - 4}px ${Math.random() * 8 - 4}px`;

                setTimeout(() => {

                    manifestButton.style.filter = "";
                    manifestButton.style.translate = "";

                }, 120);

            }

            setTimeout(
                randomGlitch,
                Math.random() * 2500 + 1000
            );

        }

        randomGlitch();

    }


    /* =====================================
       FOOTER MENU
    ===================================== */

    document.querySelectorAll(".grim-footer-main").forEach(button => {

        function toggleFooter() {
            const isOpen = this.parentElement.classList.toggle("footer-open");
            this.setAttribute("aria-expanded", String(isOpen));
        }

        button.addEventListener("click", toggleFooter);
        button.addEventListener("keydown", function (event) {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                toggleFooter.call(this);
            }
        });

    });


    /* =====================================
       LOAD SAVED LANGUAGE
    ===================================== */

    let savedLanguage = "en";

    try {
        savedLanguage = localStorage.getItem("grimnastics-language") || "en";
    } catch (error) {
        savedLanguage = "en";
    }

    setLanguage(savedLanguage);

})();
