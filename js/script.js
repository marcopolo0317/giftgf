/* ============================================
   For You, My Love — Script
   ============================================ */

// ===== EDIT THESE =====
const ANNIVERSARY = new Date(2024, 6, 1); // July 1, 2024; month is 0-based.
const UNLOCK_AT = new Date(2027, 0, 1); // Local midnight on New Year's Day 2027.

// ============================================================
// OUR PHOTO WALL
// Put your pictures inside the "photos" folder.
// To ADD a photo: copy a line, change the file + caption.
// To REMOVE a photo: just delete that whole line.
// ============================================================
const PHOTOS = [
  { file: "photos/photo1.jpeg", cap: "our first photo ♡" },
  { file: "photos/photo2.jpeg", cap: "that perfect day" },
  { file: "photos/photo3.jpg", cap: "chasing sunsets" },
  { file: "photos/photo4.jpg", cap: "food dates > everything" },
  { file: "photos/photo5.jpg", cap: "our little adventure" },
  { file: "photos/photo6.jpg", cap: "us, always" },
];

// ============================================================
// US, IN NUMBERS — automatically calculated from ANNIVERSARY.
// To ADD a stat: copy a line, change the label + how it's computed.
// To REMOVE a stat: just delete that whole line.
// Available helpers: days(), hours(), minutes(), seconds(), years(), heartbeats()
// ============================================================
const STATS = [
  { calc: (ms) => days(ms),    label: "Days Together" },
  { calc: (ms) => hours(ms),   label: "Hours" },
  { calc: (ms) => minutes(ms), label: "Minutes" },
  { calc: () => "∞",           label: "Heartbeats for You" },
  // { calc: (ms) => years(ms), label: "Years" },              <- add like this
];

// ===== stat calculators (one unit each) =====
const days       = (ms) => Math.floor(ms / 864e5);
const hours      = (ms) => Math.floor(ms / 36e5);
const minutes    = (ms) => Math.floor(ms / 6e4);
const seconds    = (ms) => Math.floor(ms / 1e3);
const years      = (ms) => (ms / 31557600000).toFixed(1);
const heartbeats = (ms) => "~" + Math.floor((seconds(ms) * 1.16) / 1e6) + "M"; // ~72 bpm

// Floating heart emojis
const emojis = ["💗", "💖", "💕", "✨", "♡", "💫"];

// ===== build the photo wall =====
(function buildGallery() {
  const wrap = document.getElementById("gallery");
  if (!wrap) return;
  wrap.innerHTML = PHOTOS.map((p) => `
    <div class="polaroid reveal">
      <img src="${p.file}" alt="us" loading="lazy"
           onerror="this.outerHTML='<div class=\\'ph\\'>📸</div>'">
      <div class="cap">${p.cap}</div>
    </div>`).join("");
})();

// ===== build the "us in numbers" stat cards =====
(function buildStats() {
  const wrap = document.getElementById("stats");
  if (!wrap) return;
  wrap.innerHTML = STATS.map((s) =>
    `<div class="stat"><div class="big">0</div><div class="lab">${s.label}</div></div>`
  ).join("");
})();

// Play the selected soundtrack through the shared audio controls.
(function setupSongPlayer() {
  const player = document.getElementById("song-player");
  const status = document.getElementById("song-status");
  const songs = document.querySelectorAll(".song[data-audio]");
  if (!player || !status || songs.length === 0) return;

  const updatePlayingState = () => {
    songs.forEach((song) => {
      const selected = player.src === new URL(song.dataset.audio, document.baseURI).href;
      const isPlaying = selected && !player.paused;
      song.setAttribute("aria-pressed", String(isPlaying));
      song.classList.toggle("is-playing", isPlaying);
      song.querySelector(".cover").textContent = isPlaying ? "Ⅱ" : "▶";
    });
  };

  songs.forEach((song) => {
    song.addEventListener("click", () => {
      const source = new URL(song.dataset.audio, document.baseURI).href;
      const title = song.querySelector(".t").textContent;
      const artist = song.querySelector(".a").textContent;

      if (player.src === source && !player.paused) {
        player.pause();
        status.textContent = `Paused: ${title} — ${artist}`;
        return;
      }

      if (player.src !== source) {
        player.pause();
        player.src = source;
        player.load();
      }

      status.textContent = `Playing: ${title} — ${artist}`;
      player.play().catch(() => {
        status.textContent = `Couldn't play ${title}. Check that the MP3 file is available and supported.`;
      });
    });
  });

  player.addEventListener("play", () => {
    updatePlayingState();
    const song = Array.from(songs).find((item) =>
      player.src === new URL(item.dataset.audio, document.baseURI).href
    );
    if (song) {
      status.textContent = `Playing: ${song.querySelector(".t").textContent} — ${song.querySelector(".a").textContent}`;
    }
  });
  player.addEventListener("pause", updatePlayingState);
  player.addEventListener("ended", updatePlayingState);
  player.addEventListener("error", () => {
    status.textContent = "Couldn't load this song. Check that the MP3 file is available and supported.";
  });
})();

// Countdown to next Jan 1
function tick() {
  const now = new Date();
  const diff = Math.max(0, UNLOCK_AT - now);
  const d = Math.floor(diff / 864e5),
    h = Math.floor(diff / 36e5) % 24,
    m = Math.floor(diff / 6e4) % 60,
    s = Math.floor(diff / 1e3) % 60;
  document.getElementById("lk-d").textContent = d;
  document.getElementById("lk-h").textContent = String(h).padStart(2, "0");
  document.getElementById("lk-m").textContent = String(m).padStart(2, "0");
  document.getElementById("lk-s").textContent = String(s).padStart(2, "0");

  // ===== THE BARRIER: unlock when countdown reaches zero =====
  if (now >= UNLOCK_AT && document.body.classList.contains("locked")) {
    unlockNow();
  }

  // together-since counters (from the editable STATS list above)
  const ms = now - ANNIVERSARY;
  document.querySelectorAll("#stats .stat").forEach((el, i) => {
    const s = STATS[i];
    if (s) el.querySelector(".big").textContent =
      typeof s.calc(ms) === "number" ? s.calc(ms).toLocaleString() : s.calc(ms);
  });
}

function unlockNow() {
  document.body.classList.remove("locked");
  document.getElementById("lock-screen").classList.add("open");
  document.getElementById("unlock-flash").classList.add("go");
  launchFireworks(); // midnight fireworks — loops forever!
  // heart explosion!
  for (let i = 0; i < 80; i++) {
    setTimeout(() => {
      const h = document.createElement("div");
      h.className = "heart";
      h.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      h.style.left = Math.random() * 100 + "vw";
      h.style.fontSize = 14 + Math.random() * 30 + "px";
      h.style.animationDuration = 5 + Math.random() * 7 + "s";
      document.body.appendChild(h);
    }, i * 40);
  }
  // scroll to top so she starts from the hero
  window.scrollTo(0, 0);
}

// SECRET PREVIEW: add ?unlock=1 to the web address to skip the barrier (for testing)
if (window.location.search.includes("unlock")) {
  setTimeout(unlockNow, 100);
}

// Floating hearts in the background
for (let i = 0; i < 26; i++) {
  const h = document.createElement("div");
  h.className = "heart";
  h.textContent = emojis[Math.floor(Math.random() * emojis.length)];
  h.style.left = Math.random() * 100 + "vw";
  h.style.fontSize = 12 + Math.random() * 20 + "px";
  h.style.animationDuration = 8 + Math.random() * 12 + "s";
  h.style.animationDelay = Math.random() * 14 + "s";
  document.body.appendChild(h);
}

// Reveal on scroll
const io = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      if (e.isIntersecting) e.target.classList.add("visible");
    }),
  { threshold: 0.12 },
);
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

// Surprise button
function surprise() {
  const m = document.getElementById("surprise-msg");
  m.style.display = "block";
  for (let i = 0; i < 40; i++) {
    const h = document.createElement("div");
    h.className = "heart";
    h.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    h.style.left = 10 + Math.random() * 80 + "vw";
    h.style.fontSize = 16 + Math.random() * 26 + "px";
    h.style.animationDuration = 5 + Math.random() * 6 + "s";
    document.body.appendChild(h);
  }
  launchFireworks(); // extra burst on the surprise button
}

// alias so both callers use the loop
function launchFireworks() {
  startFireworkLoop();
}

// ============================================
// FIREWORKS (background, loops forever once started)
// ============================================
const fwCanvas = document.getElementById("fireworks");
const fwCtx = fwCanvas.getContext("2d");
let fwParticles = [];
let fwRunning = false;
let fwTimer = null;

function sizeFireworks() {
  fwCanvas.width = window.innerWidth;
  fwCanvas.height = window.innerHeight;
}
sizeFireworks();
window.addEventListener("resize", sizeFireworks);

const FW_COLORS = ["#c084fc", "#a855f7", "#e0b0ff", "#f5d78e", "#fff3ea", "#7c3aed"];

function burst(x, y) {
  const color = FW_COLORS[Math.floor(Math.random() * FW_COLORS.length)];
  const count = 60 + Math.floor(Math.random() * 50);
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.2;
    const speed = 2 + Math.random() * 4.5;
    fwParticles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 60 + Math.random() * 40,
      color: Math.random() > 0.25 ? color : "#ffffff",
      size: 1.4 + Math.random() * 2.2,
    });
  }
}

function launchRocket() {
  const x = window.innerWidth * (0.15 + Math.random() * 0.7);
  const y = window.innerHeight;
  const tx = x + (Math.random() - 0.5) * 120;
  const ty = window.innerHeight * (0.18 + Math.random() * 0.3);
  fwParticles.push({
    x, y, tx, ty,
    vx: (tx - x) / 55,
    vy: -(y - ty) / 55,
    life: 55,
    color: "#fff3ea",
    size: 2.2,
    rocket: true,
  });
}

function fwAnimate() {
  if (!fwRunning) return;
  fwCtx.clearRect(0, 0, fwCanvas.width, fwCanvas.height);
  fwParticles = fwParticles.filter((p) => p.life > 0);
  for (const p of fwParticles) {
    p.life--;
    if (p.rocket) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.045;
      if (p.life <= 0) burst(p.x, p.y);
      fwCtx.fillStyle = "rgba(255,243,234,.9)";
      fwCtx.beginPath();
      fwCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      fwCtx.fill();
    } else {
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.965;
      p.vy = p.vy * 0.965 + 0.03;
      const alpha = Math.min(1, p.life / 40);
      fwCtx.globalAlpha = alpha;
      fwCtx.fillStyle = p.color;
      fwCtx.beginPath();
      fwCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      fwCtx.fill();
      fwCtx.globalAlpha = 1;
    }
  }
  requestAnimationFrame(fwAnimate); // keep looping forever
}

function startFireworkLoop() {
  if (fwRunning) return; // already looping
  fwRunning = true;
  sizeFireworks();
  // keep launching rockets on a repeating loop
  fwTimer = setInterval(launchRocket, 700);
  requestAnimationFrame(fwAnimate);
}

tick();
setInterval(tick, 1000);

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch((error) => {
      console.error("Service worker registration failed:", error);
    });
  });
}

const installButton = document.getElementById("install-app");
let installPrompt;
window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  installPrompt = event;
  if (installButton) installButton.hidden = false;
});

if (installButton) {
  installButton.addEventListener("click", async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    await installPrompt.userChoice;
    installPrompt = null;
    installButton.hidden = true;
  });
}

window.addEventListener("appinstalled", () => {
  installPrompt = null;
  if (installButton) installButton.hidden = true;
});
