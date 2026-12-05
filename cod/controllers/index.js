/* PLAYLIST */

        document.addEventListener("click", function (event) {
            const footerButton = event.target.closest(".grim-footer-main");
            if (footerButton) footerButton.parentElement.classList.toggle("footer-open");
        });

        const tracks = [

            {
                title: "Basement Jaxx — Where's Your Head At",
                file: "../recourse/music/Basement Jaxx - Where's Your Head At [5.1].mp3"
            },

            {
                title: "Cassius — Cassius 1999",
                file: "../recourse/music/Cassius - Cassius 1999 (Radio Edit) [Official Audio].mp3"
            },

            {
                title: "Mason vs Princess Superstar — Perfect (Exceeder)",
                file: "../recourse/music/Mason vs Princess Superstar - Perfect (Exceeder) [Official Music Video] [Saltburn Soundtrack].mp3"
            },

            {
                title: "The Chemical Brothers — Setting Sun",
                file: "../recourse/music/The Chemical Brothers - Setting Sun (Official Music Video).mp3"
            },

            {
                title: "The Prodigy — Firestarter",
                file: "../recourse/music/The Prodigy-Firestarter (high quality).mp3"
            },

            {
                title: "Underworld — Born Slippy (Nuxx)",
                file: "../recourse/music/Underworld - Born Slippy (Nuxx).mp3"
            },

            {
                title: "Atari Teenage Riot — SPEED (REMASTERED)",
                file: "../recourse/music/Atari Teenage Riot SPEED (REMASTERED).mp3"
            },

            {
                title: "Fatboy Slim — Rockafeller Skank",
                file: "../recourse/music/Fatboy Slim - Rockafeller Skank (Official Audio).mp3"
            },

            {
                title: "Joey Valence & Brae — Punk Tactics",
                file: "../recourse/music/Joey Valence & Brae - Punk Tactics.mp3"
            },

            {
                title: "M.O.P. — Ante Up",
                file: "../recourse/music/M.O.P. - Ante Up (Official Audio).mp3"
            },

            {
                title: "Beastie Boys — Sabotage",
                file: "../recourse/music/Sabotage (Remastered 2009).mp3"
            },

            {
                title: "Stick 'em up",
                file: "../recourse/music/Stick 'em up.mp3"
            }

        ];

        const audio = document.getElementById("grimAudio");
        const title = document.getElementById("trackTitle");
        const status = document.getElementById("radioStatus");
        const playButton = document.getElementById("playButton");
        const volumeControl = document.getElementById("volumeControl");
        const progressSlider = document.getElementById("progressSlider");
        const progressFill = document.getElementById("progressFill");
        const currentTimeDisplay = document.getElementById("currentTime");
        const totalTimeDisplay = document.getElementById("totalTime");
        const radioPlayer = document.querySelector(".radio-player");

        const shuffleButton = document.getElementById("shuffleButton");
        const repeatButton = document.getElementById("repeatButton");
        const muteButton = document.getElementById("muteButton");

        let currentTrack = -1;
        let previousTracks = [];
        let shuffleEnabled = true;
        let repeatMode = "off";
        let lastVolume = 0.7;
        let isMuted = false;

        audio.volume = 0.7;

        /* TIME FORMAT */

        function formatTime(seconds) {

            if (!Number.isFinite(seconds) || seconds < 0) {
                return "0:00";
            }

            const minutes = Math.floor(seconds / 60);
            const remainingSeconds = Math.floor(seconds % 60);

            return minutes + ":" + String(remainingSeconds).padStart(2, "0");

        }

        /* UPDATE PROGRESS */

        function updateProgress() {

            const duration = audio.duration;
            const current = audio.currentTime || 0;

            currentTimeDisplay.textContent = formatTime(current);

            if (!Number.isFinite(duration) || duration <= 0) {

                totalTimeDisplay.textContent = "0:00";
                progressSlider.value = 0;
                progressFill.style.width = "0%";

                return;
            }

            const percentage = (current / duration) * 100;

            progressSlider.value = Math.round(percentage * 10);
            progressFill.style.width = percentage + "%";
            totalTimeDisplay.textContent = formatTime(duration);

        }

        progressSlider.addEventListener("input", () => {

            if (Number.isFinite(audio.duration) && audio.duration > 0) {

                audio.currentTime =
                    (Number(progressSlider.value) / 1000) * audio.duration;

                updateProgress();

            }

        });

        audio.addEventListener("timeupdate", updateProgress);
        audio.addEventListener("loadedmetadata", updateProgress);
        audio.addEventListener("durationchange", updateProgress);
        audio.addEventListener("seeked", updateProgress);

        /* GLITCH EFFECT */

        function glitchTitle() {

            title.classList.remove("glitching");

            void title.offsetWidth;

            title.classList.add("glitching");

        }

        title.addEventListener("animationend", () => {
            title.classList.remove("glitching");
        });

        /* LOAD TRACK */

        function loadTrack(index, autoplay = false) {

            currentTrack = index;

            audio.src = tracks[currentTrack].file;

            title.textContent = tracks[currentTrack].title;

            glitchTitle();

            progressSlider.value = 0;
            progressFill.style.width = "0%";

            currentTimeDisplay.textContent = "0:00";
            totalTimeDisplay.textContent = "0:00";

            audio.load();

            if (autoplay) {
                playTrack();
            }

        }

        /* RANDOM TRACK */

        function getRandomTrack() {

            if (tracks.length <= 1) {
                return 0;
            }

            let next;

            do {
                next = Math.floor(Math.random() * tracks.length);
            } while (next === currentTrack);

            return next;

        }

        /* NEXT TRACK */

        function nextTrack(fromEnded = false) {

            if (repeatMode === "one" && fromEnded) {

                audio.currentTime = 0;
                playTrack();

                return;

            }

            if (currentTrack !== -1 && !fromEnded) {
                previousTracks.push(currentTrack);
            }

            let next;

            if (shuffleEnabled) {

                next = getRandomTrack();

            } else {

                next = currentTrack + 1;

                if (next >= tracks.length) {

                    if (repeatMode === "all") {

                        next = 0;

                    } else {

                        pauseTrack();
                        audio.currentTime = 0;

                        updateProgress();

                        status.textContent = "PLAYLIST ENDED";

                        return;

                    }

                }

            }

            loadTrack(next, true);

        }

        /* PREVIOUS TRACK */

        function previousTrack() {

            if (audio.currentTime > 3) {

                audio.currentTime = 0;
                updateProgress();

                return;

            }

            if (previousTracks.length > 0) {

                loadTrack(previousTracks.pop(), true);

            } else if (currentTrack > 0 && !shuffleEnabled) {

                loadTrack(currentTrack - 1, true);

            } else {

                audio.currentTime = 0;
                updateProgress();

            }

        }

        /* PLAY */

        function playTrack() {

            audio.play()

                .then(() => {

                    playButton.textContent = "PAUSE";
                    status.textContent = "ON AIR ✳︎";

                    radioPlayer.classList.add("is-playing");

                })

                .catch(() => {

                    status.textContent = "PRESS PLAY";
                    playButton.textContent = "PLAY";

                    radioPlayer.classList.remove("is-playing");

                });

        }

        /* PAUSE */

        function pauseTrack() {

            audio.pause();

            playButton.textContent = "PLAY";
            status.textContent = "PAUSED";

            radioPlayer.classList.remove("is-playing");

        }

        /* PLAY / PAUSE BUTTON */

        playButton.addEventListener("click", () => {

            if (audio.paused) {

                if (currentTrack === -1) {

                    loadTrack(getRandomTrack(), true);

                } else {

                    playTrack();

                }

            } else {

                pauseTrack();

            }

        });

        /* NEXT / PREVIOUS BUTTONS */

        document.getElementById("nextButton")
            .addEventListener("click", () => nextTrack(false));

        document.getElementById("previousButton")
            .addEventListener("click", previousTrack);

        /* SHUFFLE */

        shuffleButton.addEventListener("click", () => {

            shuffleEnabled = !shuffleEnabled;

            shuffleButton.textContent =
                shuffleEnabled ? "SHUFFLE: ON" : "SHUFFLE: OFF";

            shuffleButton.classList.toggle("active", shuffleEnabled);

            shuffleButton.setAttribute(
                "aria-pressed",
                String(shuffleEnabled)
            );

        });

        /* REPEAT: OFF -> ALL -> ONE -> OFF */

        repeatButton.addEventListener("click", () => {

            if (repeatMode === "off") {
                repeatMode = "all";
            } else if (repeatMode === "all") {
                repeatMode = "one";
            } else {
                repeatMode = "off";
            }

            repeatButton.textContent =
                "REPEAT: " + repeatMode.toUpperCase();

            repeatButton.classList.toggle(
                "active",
                repeatMode !== "off"
            );

            repeatButton.setAttribute(
                "aria-pressed",
                String(repeatMode !== "off")
            );

        });

        /* VOLUME */

        volumeControl.addEventListener("input", () => {

            const newVolume = Number(volumeControl.value);

            audio.volume = newVolume;

            if (newVolume > 0) {

                lastVolume = newVolume;
                isMuted = false;

                muteButton.textContent = "MUTE";
                muteButton.classList.remove("active");
                muteButton.setAttribute("aria-pressed", "false");

            } else {

                isMuted = true;

                muteButton.textContent = "UNMUTE";
                muteButton.classList.add("active");
                muteButton.setAttribute("aria-pressed", "true");

            }

        });

        /* MUTE / UNMUTE */

        muteButton.addEventListener("click", () => {

            if (isMuted || audio.volume === 0) {

                isMuted = false;

                audio.volume = lastVolume || 0.7;
                volumeControl.value = audio.volume;

                muteButton.textContent = "MUTE";
                muteButton.classList.remove("active");
                muteButton.setAttribute("aria-pressed", "false");

            } else {

                lastVolume = audio.volume;
                isMuted = true;

                audio.volume = 0;
                volumeControl.value = 0;

                muteButton.textContent = "UNMUTE";
                muteButton.classList.add("active");
                muteButton.setAttribute("aria-pressed", "true");

            }

        });

        /* AUTOMATIC NEXT TRACK */

        audio.addEventListener("ended", () => {
            nextTrack(true);
        });

        /* AUDIO STATUS */

        audio.addEventListener("playing", () => {

            playButton.textContent = "PAUSE";
            status.textContent = "ON AIR ✳︎";

            radioPlayer.classList.add("is-playing");

        });

        audio.addEventListener("pause", () => {

            playButton.textContent = "PLAY";

            radioPlayer.classList.remove("is-playing");

        });

        audio.addEventListener("waiting", () => {
            status.textContent = "BUFFERING";
        });

        audio.addEventListener("error", () => {

            status.textContent = "TRACK ERROR";

            radioPlayer.classList.remove("is-playing");

        });

        /* PAUSE RADIO WHEN VIDEO STARTS */

        const siteFrame = document.getElementById("siteFrame");

        function watchForVideos() {

            try {

                const page = siteFrame.contentDocument;

                if (!page) return;

                const updateRadioFooterClearance = () => {
                    const footer = page.querySelector(".grim-footer");
                    const mobile = window.matchMedia("(max-width: 500px)").matches;
                    const footerVisible = footer && footer.getBoundingClientRect().top < page.defaultView.innerHeight;
                    radioPlayer.classList.toggle("radio-clear-footer", Boolean(mobile && footerVisible));
                };

                page.addEventListener("scroll", updateRadioFooterClearance, { passive: true });
                updateRadioFooterClearance();

                page.addEventListener("play", event => {

                    if (event.target.tagName === "VIDEO") {

                        pauseTrack();

                        status.textContent = "VIDEO MODE";

                    }

                }, true);

            } catch (error) {

                console.log("Could not connect to website video.");

            }

        }

        siteFrame.addEventListener("load", watchForVideos);

        /* COLLAPSE / EXPAND RADIO */

        const radioToggle = document.getElementById("radioToggle");

        // Mobile starts collapsed.
        // Desktop keeps its original appearance.

        if (window.matchMedia("(max-width: 500px)").matches) {

            radioPlayer.classList.add("collapsed");

            radioToggle.textContent = "+";
            radioToggle.setAttribute("aria-expanded", "false");
            radioToggle.setAttribute("aria-label", "Expand radio");

        }

        radioToggle.addEventListener("click", () => {

            const isCollapsed = radioPlayer.classList.toggle("collapsed");

            radioToggle.textContent = isCollapsed ? "+" : "−";

            radioToggle.setAttribute(
                "aria-expanded",
                String(!isCollapsed)
            );

            radioToggle.setAttribute(
                "aria-label",
                isCollapsed ? "Expand radio" : "Collapse radio"
            );

        });

        /* INITIAL TRACK */

        loadTrack(getRandomTrack());
