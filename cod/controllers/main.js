
/* ==========================================
   THE GRIMNASTICS — MENU
========================================== */

function toggleMenu() {

    const dropdown = document.getElementById("myDropdown");

    if (dropdown) {
        const isOpen = dropdown.classList.toggle("show");
        const menuButton = document.querySelector(".dropdown .dropbtn");

        if (menuButton) {
            menuButton.setAttribute("aria-expanded", String(isOpen));
        }
    }

}

// Compatibility with older menu buttons
function myFunction() {
    toggleMenu();
}

document.querySelectorAll(".dropdown .dropbtn").forEach(button => {
    button.addEventListener("click", toggleMenu);
});


// CLOSE MENU WHEN CLICKING OUTSIDE

window.addEventListener("click", function(event) {

    if (!event.target.closest(".dropdown")) {

        const dropdown = document.getElementById("myDropdown");

        if (dropdown) {
            dropdown.classList.remove("show");
        }

        const menuButton = document.querySelector(".dropdown .dropbtn");

        if (menuButton) {
            menuButton.setAttribute("aria-expanded", "false");
        }

    }

});


/* ==========================================
   THE GRIMNASTICS — MANIFEST INTERACTIONS
========================================== */


// SPLIT TEXT INTO INTERACTIVE LETTERS

document.querySelectorAll("[data-split]").forEach(element => {

    const text = element.innerHTML;
    const parts = text.split(/(<br\s*\/?>)/gi);

    element.innerHTML = parts.map(part => {

        if (part.match(/<br\s*\/?>/i)) {
            return part;
        }

        return part.replace(/([A-Za-z0-9]+)/g, word => {

            return `<span class="word">${
                [...word].map(letter => {

                    const rotation = Math.random() > 0.5 ? 1 : -1;

                    return `
                        <span
                            class="char"
                            style="--rotation:${rotation}"
                        >${letter}</span>
                    `;

                }).join("")
            }</span>`;

        });

    }).join("");

});


// RANDOM CARD MOVEMENT ON HOVER

document.querySelectorAll(".rule-card").forEach(card => {

    card.addEventListener("mouseenter", () => {

        const rotation = (Math.random() * 2 - 1) * 1.5;

        card.style.transform = `
            rotate(${rotation}deg)
            scale(1.005)
        `;

    });

    card.addEventListener("mouseleave", () => {

        card.style.transform = "rotate(0deg) scale(1)";

    });

});


// HOVER TEXT DISTORTION

document.querySelectorAll("[data-hover]").forEach(element => {

    element.addEventListener("mouseenter", () => {
        element.style.color = "#ff0054";
        element.style.letterSpacing = "3px";
    });

    element.addEventListener("mouseleave", () => {
        element.style.color = "";
        element.style.letterSpacing = "";
    });

});
