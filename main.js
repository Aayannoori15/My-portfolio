const revealEls = document.querySelectorAll(
  ".section-shell, .about-stage, .about-points, .skills-rail, .timeline-item, .project-row, .feat, .edu-list, .contact-links"
);

revealEls.forEach((el) => el.classList.add("reveal"));

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
);

revealEls.forEach((el) => observer.observe(el));

const header = document.querySelector(".site-header");
const hero = document.querySelector(".hero");

function syncHeaderBlend() {
  if (!header || !hero) return;
  const pastHero = window.scrollY > hero.offsetHeight * 0.72;
  header.style.mixBlendMode = pastHero ? "normal" : "difference";
  header.style.color = pastHero ? "#121212" : "#fff";
}

window.addEventListener("scroll", syncHeaderBlend, { passive: true });
syncHeaderBlend();

/* —— Background music: looping SoundCloud track with volume control —— */
const bgm = document.getElementById("bgm");
const bgmFrame = document.getElementById("bgm-sc");
const bgmToggle = document.getElementById("bgm-toggle");
const bgmVolume = document.getElementById("bgm-volume");

if (bgm && bgmFrame && bgmToggle && bgmVolume && window.SC && SC.Widget) {
  const STORE_VOLUME = "bgm:volume";
  const STORE_ENABLED = "bgm:enabled";

  const read = (key) => {
    try {
      return localStorage.getItem(key);
    } catch (err) {
      return null;
    }
  };

  const write = (key, value) => {
    try {
      localStorage.setItem(key, value);
    } catch (err) {
      /* private mode — preference just won't persist */
    }
  };

  const widget = SC.Widget(bgmFrame);
  let playing = false;

  const storedVolume = Number.parseInt(read(STORE_VOLUME) ?? "", 10);
  const startVolume = Number.isFinite(storedVolume) ? storedVolume : 35;

  function applyVolume(percent) {
    const clamped = Math.min(100, Math.max(0, percent));
    bgmVolume.value = String(clamped);
    bgmVolume.style.setProperty("--bgm-fill", `${clamped}%`);
    widget.setVolume(clamped);
  }

  function syncToggle(isPlaying) {
    playing = isPlaying;
    bgm.classList.toggle("is-playing", isPlaying);
    bgmToggle.setAttribute("aria-pressed", isPlaying ? "true" : "false");
    bgmToggle.setAttribute(
      "aria-label",
      isPlaying ? "Pause background music" : "Play background music"
    );
  }

  bgmVolume.addEventListener("input", () => {
    applyVolume(Number(bgmVolume.value));
    write(STORE_VOLUME, bgmVolume.value);
  });

  bgmToggle.addEventListener("click", () => {
    clearPendingAutoplay();
    widget.toggle();
  });

  // Browsers block autoplay until the visitor interacts, so retry on first gesture.
  const GESTURES = ["pointerdown", "keydown", "scroll", "touchstart"];
  let pendingAutoplay = read(STORE_ENABLED) === "1";

  function clearPendingAutoplay() {
    pendingAutoplay = false;
    GESTURES.forEach((evt) => window.removeEventListener(evt, onFirstGesture));
  }

  function onFirstGesture() {
    if (!pendingAutoplay) return;
    clearPendingAutoplay();
    widget.play();
  }

  widget.bind(SC.Widget.Events.READY, () => {
    applyVolume(startVolume);

    if (pendingAutoplay) {
      widget.play();
      GESTURES.forEach((evt) =>
        window.addEventListener(evt, onFirstGesture, { passive: true })
      );
    }
  });

  widget.bind(SC.Widget.Events.PLAY, () => {
    syncToggle(true);
    clearPendingAutoplay();
    write(STORE_ENABLED, "1");
  });

  widget.bind(SC.Widget.Events.PAUSE, () => {
    // SoundCloud fires PAUSE at the end of a track too; FINISH handles the loop.
    syncToggle(false);
    if (!pendingAutoplay) write(STORE_ENABLED, "0");
  });

  // The widget has no loop flag — restart it ourselves.
  widget.bind(SC.Widget.Events.FINISH, () => {
    widget.seekTo(0);
    widget.play();
  });

  widget.bind(SC.Widget.Events.ERROR, () => {
    bgm.remove();
  });

  // "m" mutes/unmutes, unless the visitor is typing somewhere.
  window.addEventListener("keydown", (event) => {
    if (event.key !== "m" && event.key !== "M") return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    const muted = bgm.classList.toggle("is-muted");
    widget.setVolume(muted ? 0 : Number(bgmVolume.value));
  });
} else if (bgm) {
  // SoundCloud's API script didn't load (offline, blocked, ad blocker).
  bgm.remove();
}
