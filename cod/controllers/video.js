function myFunction() {
            document.getElementById("myDropdown").classList.toggle("show");
        }

        window.onclick = function (event) {
            if (!event.target.matches('.dropbtn')) {
                const dropdowns = document.getElementsByClassName("dropdown-content");

                for (let i = 0; i < dropdowns.length; i++) {
                    let openDropdown = dropdowns[i];

                    if (openDropdown.classList.contains('show')) {
                        openDropdown.classList.remove('show');
                    }
                }
            }
        }

        // VIDEO PREVIEW

        document.querySelectorAll(".film-item video").forEach(video => {
            video.addEventListener("loadeddata", function () {
                video.currentTime = 0.1;
            }, { once: true });
        });
