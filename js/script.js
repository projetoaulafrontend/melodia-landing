const contactBtn = document.getElementById("contact-btn");
const contactEmail = document.getElementById("contact-email");

if (contactBtn && contactEmail) {
    contactBtn.addEventListener("click", function () {
        if (contactEmail.value.includes("@")) {
            this.innerHTML = '<i class="fa-solid fa-check mr-2"></i>Cadastrado!';
            this.classList.remove("bg-rose", "hover:bg-pink");
            this.classList.add("bg-navy");
            contactEmail.value = "";

            setTimeout(() => {
                this.innerHTML = '<i class="fa-solid fa-paper-plane mr-2"></i>Enviar';
                this.classList.remove("bg-navy");
                this.classList.add("bg-rose", "hover:bg-pink");
            }, 3000);
        } else {
            contactEmail.classList.add("border-pink");
            setTimeout(() => {
                contactEmail.classList.remove("border-pink");
            }, 1500);
        }
    });
}

const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            entry.target.classList.add("visible");
        }
    });
}, { threshold: 0.12 });

document.querySelectorAll(".fade-up").forEach((el) => {
    observer.observe(el);
});

const iframeElement = document.getElementById("sc-iframe");

if (iframeElement && typeof SC !== "undefined") {
    const widget = SC.Widget(iframeElement);

    const playBtn = document.getElementById("cp-playbtn");
    const prevBtn = document.getElementById("cp-prev");
    const nextBtn = document.getElementById("cp-next");
    const playIcon = document.getElementById("cp-play-icon");
    const volEl = document.getElementById("cp-vol");
    const progBar = document.getElementById("cp-progresso-bar");
    const fillEl = document.getElementById("cp-fill");
    const curEl = document.getElementById("cp-cur");
    const totalEl = document.getElementById("cp-total");
    const nomeEl = document.getElementById("cp-nome");
    const artistaEl = document.getElementById("cp-artista");
    const durEl = document.getElementById("cp-dur");
    const emojiEl = document.getElementById("cp-art-emoji");
    const artImg = document.getElementById("cp-art-img");
    const playlistEl = document.getElementById("cp-playlist");

    let isPlaying = false;
    let totalTracks = 0;
    let currentIdx = 0;
    let duration = 0;
    let soundList = [];

    function formatTime(ms) {
        const totalSeconds = Math.floor(ms / 1000);
        const min = Math.floor(totalSeconds / 60);
        const sec = totalSeconds % 60;
        return `${min}:${sec.toString().padStart(2, "0")}`;
    }

    function updateTrack(sound) {
        if (!sound) return;

        nomeEl.textContent = sound.title || "Sem título";
        artistaEl.textContent = sound.user && sound.user.username
            ? sound.user.username
            : "Artista desconhecido";

        duration = sound.duration || 0;
        durEl.textContent = formatTime(duration);
        totalEl.textContent = formatTime(duration);

        if (sound.artwork_url) {
            artImg.src = sound.artwork_url.replace("-large", "-t500x500");
            artImg.classList.remove("hidden");
            emojiEl.classList.add("hidden");
        } else {
            artImg.classList.add("hidden");
            emojiEl.classList.remove("hidden");
        }
    }

    function renderPlaylist(sounds) {
        if (!playlistEl) return;

        if (!sounds || sounds.length === 0) {
            playlistEl.innerHTML = `
                <div class="py-4 text-center text-[0.8rem] text-white/30">
                    Nenhuma música encontrada.
                </div>
            `;
            return;
        }

        playlistEl.innerHTML = sounds.map((sound, index) => `
            <button
                class="playlist-item flex w-full items-center justify-between rounded-xl px-3 py-3 text-left transition-colors hover:bg-white/5 ${index === currentIdx ? "bg-white/5" : ""}"
                data-index="${index}"
            >
                <div class="min-w-0 flex-1">
                    <div class="truncate text-sm font-medium text-white">
                        ${sound.title || "Sem título"}
                    </div>
                    <div class="truncate text-xs text-white/40">
                        ${sound.user && sound.user.username ? sound.user.username : "Artista desconhecido"}
                    </div>
                </div>
                <div class="ml-4 text-xs text-white/30">
                    ${formatTime(sound.duration || 0)}
                </div>
            </button>
        `).join("");

        document.querySelectorAll(".playlist-item").forEach((item) => {
            item.addEventListener("click", () => {
                currentIdx = parseInt(item.dataset.index, 10);
                widget.skip(currentIdx);
                widget.play();
                renderPlaylist(soundList);
            });
        });
    }

    widget.bind(SC.Widget.Events.READY, () => {
        widget.setVolume(80);

        widget.getSounds((sounds) => {
            soundList = sounds || [];
            totalTracks = soundList.length;
            renderPlaylist(soundList);
        });

        widget.getCurrentSound((sound) => {
            updateTrack(sound);
        });
    });

    widget.bind(SC.Widget.Events.PLAY, () => {
        isPlaying = true;
        playIcon.className = "fa-solid fa-pause";

        widget.getCurrentSound((sound) => {
            updateTrack(sound);

            if (soundList.length > 0) {
                const foundIndex = soundList.findIndex((item) => item.id === sound.id);
                if (foundIndex !== -1) {
                    currentIdx = foundIndex;
                    renderPlaylist(soundList);
                }
            }
        });
    });

    widget.bind(SC.Widget.Events.PAUSE, () => {
        isPlaying = false;
        playIcon.className = "fa-solid fa-play";
    });

    widget.bind(SC.Widget.Events.PLAY_PROGRESS, (e) => {
        if (duration > 0) {
            const percent = (e.currentPosition / duration) * 100;
            fillEl.style.width = `${percent}%`;
            curEl.textContent = formatTime(e.currentPosition);
        }
    });

    widget.bind(SC.Widget.Events.FINISH, () => {
        if (currentIdx < totalTracks - 1) {
            currentIdx++;
            widget.skip(currentIdx);
            widget.play();
            renderPlaylist(soundList);
        } else {
            isPlaying = false;
            playIcon.className = "fa-solid fa-play";
            fillEl.style.width = "0%";
            curEl.textContent = "0:00";
        }
    });

    if (playBtn) {
        playBtn.addEventListener("click", () => {
            if (isPlaying) {
                widget.pause();
            } else {
                widget.play();
            }
        });
    }

    if (prevBtn) {
        prevBtn.addEventListener("click", () => {
            if (currentIdx > 0) {
                currentIdx--;
                widget.skip(currentIdx);
                widget.play();
                renderPlaylist(soundList);
            }
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener("click", () => {
            if (currentIdx < totalTracks - 1) {
                currentIdx++;
                widget.skip(currentIdx);
                widget.play();
                renderPlaylist(soundList);
            }
        });
    }

    if (progBar) {
        progBar.addEventListener("click", (e) => {
            const rect = progBar.getBoundingClientRect();
            const clickX = e.clientX - rect.left;
            const percent = clickX / rect.width;
            widget.seekTo(percent * duration);
        });
    }

    if (volEl) {
        volEl.addEventListener("input", () => {
            widget.setVolume(parseInt(volEl.value, 10));
        });
    }
}
