/* =====================================
           RADIO TRACKS
        ===================================== */

        const tracks = [
            {
                title: "Basement Jaxx — Where's Your Head At",
                src: "../recourse/music/Basement Jaxx - Where's Your Head At [5.1].mp3"
            },
            {
                title: "Cassius — Cassius 1999",
                src: "../recourse/music/Cassius - Cassius 1999 (Radio Edit) [Official Audio].mp3"
            },
            {
                title: "Mason vs Princess Superstar — Perfect (Exceeder)",
                src: "../recourse/music/Mason vs Princess Superstar - Perfect (Exceeder) [Official Music Video] [Saltburn Soundtrack].mp3"
            },
            {
                title: "The Chemical Brothers — Setting Sun",
                src: "../recourse/music/The Chemical Brothers - Setting Sun (Official Music Video).mp3"
            },
            {
                title: "The Prodigy — Firestarter",
                src: "../recourse/music/The Prodigy-Firestarter (high quality).mp3"
            },
            {
                title: "Underworld — Born Slippy (Nuxx)",
                src: "../recourse/music/Underworld - Born Slippy (Nuxx).mp3"
            }
        ];


        /* =====================================
           ELEMENTS
        ===================================== */

        const audio = document.getElementById("radioAudio");
        const player = document.getElementById("radioPlayer");
        const siteFrame = document.getElementById("siteFrame");

        const trackName = document.getElementById("trackName");
        const radioStatus = document.getElementById("radioStatus");

        const playButton = document.getElementById("playButton");
        const previousButton = document.getElementById("previousButton");
        const nextButton = document.getElementById("nextButton");
        const shuffleButton = document.getElementById("shuffleButton");

        const progressBar = document.getElementById("progressBar");
        const currentTimeDisplay = document.getElementById("currentTime");
        const remainingTimeDisplay = document.getElementById("remainingTime");

        const volumeSlider = document.getElementById("volumeSlider");
        const collapseButton = document.getElementById("radioCollapse");


        /* =====================================
           STATE
        ===================================== */

        let currentTrack = 0;
        let shuffleEnabled = true;
        let isSeeking = false;
        let previousTracks = [];
        let videoObserver = null;

        audio.volume = 0.7;


        /* =====================================
           TIME FORMAT
        ===================================== */

        function formatTime(seconds) {
            if (!Number.isFinite(seconds)) return "0:00";

            const minutes = Math.floor(seconds / 60);
            const remainingSeconds = Math.floor(seconds % 60);

            return minutes + ":" + String(remainingSeconds).padStart(2, "0");
        }


        /* =====================================
           PLAYBACK UI
        ===================================== */

        function updatePlaybackUI() {
            if (audio.paused) {
                playButton.textContent = "▶";
                playButton.setAttribute("aria-label", "Play");
                playButton.title = "Play";
                player.classList.remove("playing");
            } else {
                playButton.textContent = "Ⅱ";
                playButton.setAttribute("aria-label", "Pause");
                playButton.title = "Pause";
                player.classList.add("playing");
            }
        }

        audio.addEventListener("play", () => {
            radioStatus.textContent = "ON AIR";
            updatePlaybackUI();
        });

        audio.addEventListener("pause", () => {
            updatePlaybackUI();

            if (audio.ended) return;

            if (radioStatus.textContent === "ON AIR") {
                radioStatus.textContent = "PAUSED";
            }
        });


        /* =====================================
           LOAD TRACK
        ===================================== */

        function loadTrack(index, autoplay = false) {
            currentTrack = (index + tracks.length) % tracks.length;

            const track = tracks[currentTrack];

            trackName.textContent = track.title;

            audio.src = track.src;
            audio.load();

            progressBar.value = 0;
            currentTimeDisplay.textContent = "0:00";
            remainingTimeDisplay.textContent = "-0:00";

            radioStatus.textContent = "READY";

            if (autoplay) {
                playTrack();
            } else {
                audio.pause();
                updatePlaybackUI();
            }
        }


        /* =====================================
           PLAY / PAUSE
        ===================================== */

        async function playTrack() {
            try {
                await audio.play();
            } catch (error) {
                radioStatus.textContent = "PLAY ERROR";
                console.error("Radio playback error:", error);
            }
        }

        function pauseTrack() {
            audio.pause();
            radioStatus.textContent = "PAUSED";
            updatePlaybackUI();
        }

        playButton.addEventListener("click", () => {
            if (audio.paused) {
                playTrack();
            } else {
                pauseTrack();
            }
        });


        /* =====================================
           SHUFFLE AND TRACK HISTORY
        ===================================== */

        function getRandomTrack() {
            if (tracks.length <= 1) return currentTrack;

            let next;

            do {
                next = Math.floor(Math.random() * tracks.length);
            } while (next === currentTrack);

            return next;
        }

        function nextTrack() {
            previousTracks.push(currentTrack);

            if (previousTracks.length > 50) {
                previousTracks.shift();
            }

            const next = shuffleEnabled
                ? getRandomTrack()
                : (currentTrack + 1) % tracks.length;

            loadTrack(next, true);
        }

        function previousTrack() {
            if (previousTracks.length > 0) {
                loadTrack(previousTracks.pop(), true);
            } else {
                const previous = (currentTrack - 1 + tracks.length) % tracks.length;
                loadTrack(previous, true);
            }
        }

        nextButton.addEventListener("click", nextTrack);
        previousButton.addEventListener("click", previousTrack);

        shuffleButton.addEventListener("click", () => {
            shuffleEnabled = !shuffleEnabled;
            shuffleButton.classList.toggle("active", shuffleEnabled);

            shuffleButton.title = shuffleEnabled
                ? "Shuffle on"
                : "Shuffle off";

            shuffleButton.setAttribute(
                "aria-label",
                shuffleEnabled ? "Shuffle on" : "Shuffle off"
            );
        });

        shuffleButton.classList.add("active");


        /* =====================================
           AUTOMATIC NEXT TRACK
        ===================================== */

        audio.addEventListener("ended", nextTrack);


        /* =====================================
           TRACK ERRORS
        ===================================== */

        audio.addEventListener("error", () => {
            radioStatus.textContent = "TRACK ERROR";
            console.error("Could not load track:", audio.src);
        });


        /* =====================================
           PROGRESS BAR
        ===================================== */

        audio.addEventListener("loadedmetadata", () => {
            if (Number.isFinite(audio.duration)) {
                remainingTimeDisplay.textContent =
                    "-" + formatTime(audio.duration);
            }
        });

        audio.addEventListener("timeupdate", () => {
            if (isSeeking || !Number.isFinite(audio.duration)) return;

            progressBar.value = (audio.currentTime / audio.duration) * 100;

            currentTimeDisplay.textContent = formatTime(audio.currentTime);

            remainingTimeDisplay.textContent =
                "-" + formatTime(audio.duration - audio.currentTime);
        });

        progressBar.addEventListener("input", () => {
            isSeeking = true;

            if (!Number.isFinite(audio.duration)) return;

            const seekTime = (progressBar.value / 100) * audio.duration;

            currentTimeDisplay.textContent = formatTime(seekTime);

            remainingTimeDisplay.textContent =
                "-" + formatTime(audio.duration - seekTime);
        });

        progressBar.addEventListener("change", () => {
            if (Number.isFinite(audio.duration)) {
                audio.currentTime =
                    (progressBar.value / 100) * audio.duration;
            }

            isSeeking = false;
        });


        /* =====================================
           VOLUME
        ===================================== */

        volumeSlider.addEventListener("input", () => {
            audio.volume = Number(volumeSlider.value);
        });


        /* =====================================
           COLLAPSE PLAYER
        ===================================== */

        collapseButton.addEventListener("click", () => {
            const collapsed = player.classList.toggle("collapsed");

            collapseButton.textContent = collapsed ? "+" : "−";

            collapseButton.setAttribute(
                "aria-label",
                collapsed ? "Expand radio player" : "Collapse radio player"
            );
        });


        /* =====================================
           PAUSE RADIO WHEN VIDEO PLAYS
        ===================================== */

        function watchFrameVideos() {
            try {
                const frameDocument =
                    siteFrame.contentDocument ||
                    siteFrame.contentWindow.document;

                if (!frameDocument) return;

                if (videoObserver) {
                    videoObserver.disconnect();
                }

                function attachVideoListeners() {
                    const videos = frameDocument.querySelectorAll("video");

                    videos.forEach(video => {
                        if (video.dataset.radioListenerAttached === "true") return;

                        video.dataset.radioListenerAttached = "true";

                        video.addEventListener("play", () => {
                            if (!audio.paused) {
                                pauseTrack();
                            }
                        });
                    });
                }

                attachVideoListeners();

                videoObserver = new MutationObserver(attachVideoListeners);

                if (frameDocument.documentElement) {
                    videoObserver.observe(frameDocument.documentElement, {
                        childList: true,
                        subtree: true
                    });
                }

            } catch (error) {
                console.warn("Could not access videos inside the page:", error);
            }
        }

        siteFrame.addEventListener("load", watchFrameVideos);


        /* =====================================
           FOOTER MENU
        ===================================== */

        const footer = document.getElementById("grimFooter");
        const footerMain = document.getElementById("footerMain");

        function toggleFooterMenu() {
            const isOpen = footer.classList.toggle("footer-open");

            footerMain.setAttribute("aria-expanded", String(isOpen));
        }

        footerMain.addEventListener("click", toggleFooterMenu);

        footerMain.addEventListener("keydown", event => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                toggleFooterMenu();
            }
        });


        /* =====================================
           INITIALISE
        ===================================== */

        loadTrack(0, false);
