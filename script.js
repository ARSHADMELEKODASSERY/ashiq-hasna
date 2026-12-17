const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector(".primary-nav");

function closeMenu() {
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open menu");
  primaryNav.classList.remove("is-open");
  document.body.classList.remove("menu-open");
}

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Open menu" : "Close menu");
  primaryNav.classList.toggle("is-open", !isOpen);
  document.body.classList.toggle("menu-open", !isOpen);
});

primaryNav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMenu();
});

const weddingDate = new Date("2026-12-28T17:00:00+05:30").getTime();
const countdownFields = {
  days: document.querySelector("#days"),
  hours: document.querySelector("#hours"),
  minutes: document.querySelector("#minutes"),
  seconds: document.querySelector("#seconds"),
};

function updateCountdown() {
  const remaining = weddingDate - Date.now();
  if (remaining <= 0) {
    Object.values(countdownFields).forEach((field) => { field.textContent = "00"; });
    document.querySelector(".countdown-date").textContent = "TODAY IS THE DAY — 28 . 12 . 2026";
    return;
  }

  const days = Math.floor(remaining / 86400000);
  const hours = Math.floor((remaining % 86400000) / 3600000);
  const minutes = Math.floor((remaining % 3600000) / 60000);
  const seconds = Math.floor((remaining % 60000) / 1000);
  countdownFields.days.textContent = String(days).padStart(3, "0");
  countdownFields.hours.textContent = String(hours).padStart(2, "0");
  countdownFields.minutes.textContent = String(minutes).padStart(2, "0");
  countdownFields.seconds.textContent = String(seconds).padStart(2, "0");
}

updateCountdown();
window.setInterval(updateCountdown, 1000);

const revealElements = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}

function addPetals(section) {
  if (section.querySelector(".petal-layer")) return;
  const layer = document.createElement("div");
  layer.className = "petal-layer";
  layer.setAttribute("aria-hidden", "true");

  for (let index = 0; index < 14; index += 1) {
    const petal = document.createElement("span");
    petal.className = "petal";
    petal.style.left = `${5 + Math.random() * 90}%`;
    petal.style.setProperty("--petal-duration", `${4.5 + Math.random() * 3.5}s`);
    petal.style.setProperty("--petal-delay", `${Math.random() * 1.2}s`);
    petal.style.setProperty("--petal-drift", `${-70 + Math.random() * 140}px`);
    layer.appendChild(petal);
  }

  section.appendChild(layer);
  window.setTimeout(() => layer.remove(), 9000);
}

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) addPetals(entry.target);
  });
}, { threshold: 0.55 });

document.querySelectorAll("main > section").forEach((section) => sectionObserver.observe(section));

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const target = document.querySelector(link.getAttribute("href"));
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

const soundToggle = document.querySelector(".sound-toggle");
let audioContext;
let musicTimer;
let noteIndex = 0;
let soundRequested = true;
const notes = [261.63, 329.63, 392, 329.63, 293.66, 349.23, 440, 349.23];

function playAmbientNote() {
  if (!audioContext || audioContext.state !== "running") return;
  const now = audioContext.currentTime;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = "sine";
  oscillator.frequency.value = notes[noteIndex % notes.length];
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.025, now + 0.12);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.1);
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start(now);
  oscillator.stop(now + 2.2);
  noteIndex += 1;
}

async function startSound() {
  if (!audioContext) {
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextConstructor) {
      soundToggle.querySelector(".sound-label").textContent = "Audio unavailable";
      return;
    }
    audioContext = new AudioContextConstructor();
  }

  if (audioContext.state === "suspended") await audioContext.resume();
  if (!musicTimer) {
    playAmbientNote();
    musicTimer = window.setInterval(playAmbientNote, 850);
    soundToggle.setAttribute("aria-pressed", "true");
    soundToggle.setAttribute("aria-label", "Pause ambient wedding music");
    soundToggle.querySelector(".sound-label").textContent = "Sound on";
  }
}

async function stopSound() {
  window.clearInterval(musicTimer);
  musicTimer = undefined;
  if (audioContext && audioContext.state === "running") await audioContext.suspend();
  soundToggle.setAttribute("aria-pressed", "false");
  soundToggle.setAttribute("aria-label", "Play ambient wedding music");
  soundToggle.querySelector(".sound-label").textContent = "Sound off";
}

soundToggle.addEventListener("click", async () => {
  soundRequested = soundToggle.getAttribute("aria-pressed") !== "true";
  if (soundRequested) await startSound();
  else await stopSound();
});

function unlockRequestedSound() {
  if (soundRequested) startSound();
  window.removeEventListener("pointerdown", unlockRequestedSound);
  window.removeEventListener("keydown", unlockRequestedSound);
}

window.addEventListener("pointerdown", unlockRequestedSound, { once: true });
window.addEventListener("keydown", unlockRequestedSound, { once: true });
startSound();

