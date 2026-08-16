/* ============================================================
   BIRTHDAY SURPRISE — CONFIGURATION
   Edit everything in this block to personalize the experience.
============================================================ */
const BIRTHDAY_CONFIG = {
  recipientName: "Laiba",
  senderName: "Muhammad Irfan",
  birthdayMonth: 8,      // August
  birthdayDay: 28,
  countdownMinutes: 5,   // length of the Page 0 countdown
  testMode: true          // set to false before sending the real link
};

// Kept for readability / backwards compatibility with the brief:
const BIRTHDAY_MONTH = BIRTHDAY_CONFIG.birthdayMonth;
const BIRTHDAY_DAY = BIRTHDAY_CONFIG.birthdayDay;
const TEST_MODE = BIRTHDAY_CONFIG.testMode;

// Photo paths — drop matching files into assets/images/ and these appear automatically.
const PHOTOS = [
  "assets/images/laiba-01.jpg",
  "assets/images/laiba-02.jpg",
  "assets/images/laiba-03.jpg",
  "assets/images/laiba-04.jpg",
  "assets/images/laiba-05.jpg",
  "assets/images/laiba-06.jpg"
];

// Chat screenshot placeholders — same idea, drop files into assets/images/.
const CHAT_SCREENSHOTS = [
  "assets/images/chat-01.jpg",
  "assets/images/chat-02.jpg"
];

// Sample conversation bubbles for Page 4 — replace with your own lines any time.
const CHAT_MESSAGES = [
  { from: "me",  text: "Guess who's turning a year more wonderful this month? \u2764\uFE0F", time: "11:58 PM" },
  { from: "her", text: "Stoppp \uD83D\uDE4A", time: "11:59 PM" },
  { from: "me",  text: "I made something for you. Keep scrolling \u2728", time: "12:00 AM" },
  { from: "her", text: "Muhammad Irfan what did you do \uD83D\uDC40", time: "12:01 AM" }
];

// Background music placeholder — add your own file and point this at it.
const BIRTHDAY_MUSIC = "assets/music/YOUR_MUSIC_FILE.mp3";

/* ============================================================
   PAGE ORDER + STATE
============================================================ */
const PAGE_ORDER = [0, 1, 2, 3, 4, 5, 6];
let currentIndex = 0;
let history = [0];

const pages = {};
PAGE_ORDER.forEach(n => { pages[n] = document.getElementById(`page-${n}`); });

const navBar = document.getElementById("nav-bar");
const navBack = document.getElementById("nav-back");
const navProgressFill = document.getElementById("nav-progress-fill");
const navCount = document.getElementById("nav-count");

function updateNav(){
  navBack.disabled = currentIndex === 0;
  const pct = ((currentIndex + 1) / PAGE_ORDER.length) * 100;
  navProgressFill.style.width = `${pct}%`;
  navCount.textContent = `${currentIndex + 1} / ${PAGE_ORDER.length}`;
}

/* Enter a page: reset its animation classes then re-trigger them (reflow trick)
   so Back -> Forward always replays the entrance, per the brief. */
function playEntrance(pageEl){
  pageEl.classList.remove("enter");
  // force reflow so the class removal registers before we re-add it
  void pageEl.offsetWidth;
  pageEl.classList.add("enter");

  if (pageEl.id === "page-2") animateHeartParticles();
  if (pageEl.id === "page-4") runChatSequence();
  if (pageEl.id === "page-5") runLetterReveal();
  if (pageEl.id === "page-6") runFinaleSequence();
}

function goToPage(targetPageNumber, { pushHistory = true, transition = true } = {}){
  const targetEl = pages[targetPageNumber];
  if (!targetEl) return;

  const doSwitch = () => {
    Object.values(pages).forEach(p => { p.classList.remove("active", "enter"); });
    targetEl.classList.add("active");
    requestAnimationFrame(() => playEntrance(targetEl));
    currentIndex = PAGE_ORDER.indexOf(targetPageNumber);
    if (pushHistory) history.push(targetPageNumber);
    updateNav();
    navBar.hidden = targetPageNumber === 0;
    window.scrollTo(0, 0);
  };

  if (transition && !prefersReducedMotion()) {
    runTransitionWipe(doSwitch);
  } else {
    doSwitch();
  }
}

function goBack(){
  if (history.length <= 1) return;
  history.pop(); // remove current
  const prev = history[history.length - 1];
  goToPage(prev, { pushHistory: false });
}

navBack.addEventListener("click", goBack);

/* ============================================================
   TRANSITION WIPE
============================================================ */
function runTransitionWipe(onMidpoint){
  const layer = document.createElement("div");
  layer.className = "page-transition run";
  document.body.appendChild(layer);
  let fired = false;
  const trigger = () => { if (!fired){ fired = true; onMidpoint(); } };
  setTimeout(trigger, 420); // roughly the clip-path midpoint
  layer.addEventListener("animationend", () => layer.remove());
  setTimeout(() => { if (layer.isConnected) layer.remove(); }, 1200);
}

function prefersReducedMotion(){
  return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/* ============================================================
   PAGE 0 — COUNTDOWN
============================================================ */
const countdownDisplay = document.getElementById("countdown-display");
const skipBtn = document.getElementById("skip-countdown");
const ringProgress = document.getElementById("ring-progress");
const RING_CIRCUMFERENCE = 2 * Math.PI * 90; // matches r="90" in the SVG

function startCountdown(){
  const totalDuration = TEST_MODE ? 8 : BIRTHDAY_CONFIG.countdownMinutes * 60;
  let totalSeconds = totalDuration;

  if (TEST_MODE) {
    skipBtn.hidden = false;
    skipBtn.addEventListener("click", () => finishCountdown());
  }

  const tick = () => {
    const m = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
    const s = Math.floor(totalSeconds % 60).toString().padStart(2, "0");
    countdownDisplay.textContent = `${m}:${s}`;

    const elapsedFraction = 1 - (totalSeconds / totalDuration);
    ringProgress.style.strokeDashoffset = (RING_CIRCUMFERENCE * elapsedFraction).toFixed(1);

    if (totalSeconds <= 0) {
      finishCountdown();
      return;
    }
    totalSeconds -= 1;
    countdownTimer = setTimeout(tick, 1000);
  };

  let countdownTimer = setTimeout(tick, 0);
}

let countdownFinished = false;
function finishCountdown(){
  if (countdownFinished) return;
  countdownFinished = true;
  spawnFinaleBurst(0.5); // small preview burst for drama
  goToPage(1);
}

/* ============================================================
   PAGE 1 — YES / NO
============================================================ */
const btnYes = document.getElementById("btn-yes");
const btnNo = document.getElementById("btn-no");
const noTeaser = document.getElementById("no-teaser");
const noMessages = [
  "Are you sure? \uD83D\uDC40",
  "C'mon, just one click \u2764\uFE0F",
  "It's a good surprise, promise!",
  "Okay okay, but YES is right there \u2728"
];
let noClicks = 0;

btnNo.addEventListener("click", () => {
  noTeaser.textContent = noMessages[Math.min(noClicks, noMessages.length - 1)];
  noClicks += 1;
  const dx = (Math.random() * 60 - 30).toFixed(0);
  btnNo.style.transform = `translateX(${dx}px)`;
  setTimeout(() => { btnNo.style.transform = ""; }, 350);
});

btnYes.addEventListener("click", () => goToPage(2));

/* ============================================================
   PAGE 2 — HEART
============================================================ */
document.getElementById("btn-continue-2").addEventListener("click", () => goToPage(3));

/* ============================================================
   PAGE 3 — GALLERY + LIGHTBOX
============================================================ */
const gallery = document.getElementById("gallery");
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightbox-img");
const lightboxClose = document.getElementById("lightbox-close");

gallery.addEventListener("click", (e) => {
  const card = e.target.closest(".poloroid");
  if (!card || card.classList.contains("img-missing")) return;
  const img = card.querySelector("img");
  if (!img || !img.src) return;
  lightboxImg.src = img.src;
  lightboxImg.alt = img.alt;
  lightbox.hidden = false;
});
lightboxClose.addEventListener("click", () => { lightbox.hidden = true; });
lightbox.addEventListener("click", (e) => { if (e.target === lightbox) lightbox.hidden = true; });

document.getElementById("btn-view-chat").addEventListener("click", () => goToPage(4));
document.getElementById("btn-next-3").addEventListener("click", () => goToPage(4));

/* ============================================================
   PAGE 4 — CHAT SEQUENCE
============================================================ */
const chatBody = document.getElementById("chat-body");
let chatSeqRunning = false;

function runChatSequence(){
  if (chatSeqRunning) return;
  chatSeqRunning = true;
  chatBody.innerHTML = "";

  let delay = 200;
  CHAT_MESSAGES.forEach((msg, i) => {
    const showTyping = msg.from === "her";
    if (showTyping) {
      setTimeout(() => {
        const dots = document.createElement("div");
        dots.className = "typing-dots";
        dots.innerHTML = "<span></span><span></span><span></span>";
        dots.id = `typing-${i}`;
        chatBody.appendChild(dots);
      }, delay);
      delay += 500;
    }
    setTimeout(() => {
      const typingEl = document.getElementById(`typing-${i}`);
      if (typingEl) typingEl.remove();
      const bubble = document.createElement("div");
      bubble.className = `bubble ${msg.from === "me" ? "me" : "her"}`;
      bubble.innerHTML = `${msg.text}<span class="time">${msg.time}</span>`;
      chatBody.appendChild(bubble);
    }, delay);
    delay += 650;
  });

  setTimeout(() => { chatSeqRunning = false; }, delay + 200);
}

document.getElementById("btn-continue-4").addEventListener("click", () => goToPage(5));

/* ============================================================
   PAGE 5 — LETTER REVEAL
============================================================ */
const letterLines = Array.from(document.querySelectorAll("#letter [data-line]"));
const btnContinue5 = document.getElementById("btn-continue-5");
let letterRunning = false;

function runLetterReveal(){
  if (letterRunning) return;
  letterRunning = true;
  btnContinue5.hidden = true;
  letterLines.forEach(l => l.classList.remove("shown"));

  letterLines.forEach((line, i) => {
    setTimeout(() => {
      line.classList.add("shown");
      if (i === letterLines.length - 1) {
        setTimeout(() => { btnContinue5.hidden = false; letterRunning = false; }, 500);
      }
    }, i * 900 + 300);
  });
}

btnContinue5.addEventListener("click", () => goToPage(6));

/* ============================================================
   PAGE 6 — GRAND FINALE
============================================================ */
const finaleHeart = document.getElementById("finale-heart");
const finaleName = document.getElementById("finale-name");
const finaleDate = document.getElementById("finale-date");
const finaleHeadline = document.getElementById("finale-headline");
const finaleFrom = document.getElementById("finale-from");
const ratingBlock = document.getElementById("rating-block");
let finaleRunning = false;

function runFinaleSequence(){
  if (finaleRunning) return;
  finaleRunning = true;
  [finaleHeart, finaleName, finaleDate, finaleHeadline, finaleFrom].forEach(el => el.classList.remove("show"));
  ratingBlock.hidden = true;
  ratingBlock.classList.remove("enter");

  const steps = [
    { el: finaleHeart, at: 300 },
    { el: finaleName,  at: 1100 },
    { el: finaleDate,  at: 1700 },
    { el: finaleHeadline, at: 2400 },
    { el: finaleFrom, at: 3100 }
  ];
  steps.forEach(s => setTimeout(() => s.el.classList.add("show"), s.at));

  setTimeout(() => spawnFinaleBurst(1), 2600);

  setTimeout(() => {
    ratingBlock.hidden = false;
    ratingBlock.classList.add("enter");
    finaleRunning = false;
  }, 3800);
}

document.getElementById("btn-loved").addEventListener("click", (e) => celebrateRating(e, "She loved every bit of it. \u2764\uFE0F"));
document.getElementById("btn-smile").addEventListener("click", (e) => celebrateRating(e, "Mission accomplished \u2014 a smile is everything. \uD83E\uDD79"));

function celebrateRating(e, message){
  document.getElementById("rating-response").textContent = message;
  spawnFinaleBurst(1.4);
}

/* ============================================================
   AMBIENT CANVAS: stars, floating hearts, particles, butterflies
============================================================ */
const canvas = document.getElementById("fx-canvas");
const ctx = canvas.getContext("2d");
let cw, ch, dpr;
let particles = [];
let burstParticles = [];
let running = true;

function resizeCanvas(){
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  cw = window.innerWidth;
  ch = window.innerHeight;
  canvas.width = cw * dpr;
  canvas.height = ch * dpr;
  canvas.style.width = cw + "px";
  canvas.style.height = ch + "px";
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

const PALETTE = ["#ff5d8f", "#ff9fbd", "#9b5cf0", "#f3c76b", "#fdf6ff"];

function makeAmbientParticle(){
  const type = Math.random() < 0.65 ? "star" : (Math.random() < 0.5 ? "heart" : "spark");
  return {
    type,
    x: Math.random() * cw,
    y: Math.random() * ch,
    size: type === "star" ? Math.random() * 1.6 + .6 : Math.random() * 8 + 6,
    speed: Math.random() * .35 + .08,
    drift: (Math.random() - .5) * .3,
    twinkle: Math.random() * Math.PI * 2,
    color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
    alpha: Math.random() * .6 + .3
  };
}

const AMBIENT_COUNT = window.innerWidth < 640 ? 55 : 90;
for (let i = 0; i < AMBIENT_COUNT; i++) particles.push(makeAmbientParticle());

function drawHeartShape(x, y, size, color, alpha){
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.scale(size / 20, size / 20);
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.bezierCurveTo(-10, -6, -20, 2, 0, 16);
  ctx.bezierCurveTo(20, 2, 10, -6, 0, 6);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawAmbient(){
  particles.forEach(p => {
    p.twinkle += 0.02;
    p.y -= p.speed;
    p.x += p.drift;
    if (p.y < -20) { p.y = ch + 20; p.x = Math.random() * cw; }
    if (p.x < -20) p.x = cw + 20;
    if (p.x > cw + 20) p.x = -20;

    const a = p.alpha * (0.6 + 0.4 * Math.sin(p.twinkle));

    if (p.type === "star") {
      ctx.beginPath();
      ctx.globalAlpha = a;
      ctx.fillStyle = "#fdf6ff";
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    } else if (p.type === "heart") {
      drawHeartShape(p.x, p.y, p.size, p.color, a * 0.8);
    } else {
      ctx.beginPath();
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      ctx.arc(p.x, p.y, p.size * .25, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  });
}

function spawnFinaleBurst(intensity = 1){
  const count = Math.floor(70 * intensity);
  const cx = cw / 2, cy = ch * 0.4;
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 4 + 1.5;
    burstParticles.push({
      x: cx, y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1,
      size: Math.random() * 6 + 3,
      color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
      life: 1,
      shape: Math.random() < 0.4 ? "heart" : "confetti",
      rotation: Math.random() * Math.PI
    });
  }
}

function animateHeartParticles(){
  // gentle burst used behind the Page 2 heart
  spawnFinaleBurst(0.6);
}

function drawBurst(){
  burstParticles.forEach(p => {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.05; // gravity
    p.life -= 0.012;
    p.rotation += 0.05;
  });
  burstParticles = burstParticles.filter(p => p.life > 0);

  burstParticles.forEach(p => {
    ctx.save();
    ctx.globalAlpha = Math.max(p.life, 0);
    if (p.shape === "heart") {
      drawHeartShape(p.x, p.y, p.size, p.color, 1);
    } else {
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.5);
    }
    ctx.restore();
  });
}

function loop(){
  if (!running) return;
  ctx.clearRect(0, 0, cw, ch);
  drawAmbient();
  drawBurst();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

document.addEventListener("visibilitychange", () => {
  running = document.visibilityState === "visible";
  if (running) requestAnimationFrame(loop);
});

/* ============================================================
   MUSIC TOGGLE
============================================================ */
const musicToggle = document.getElementById("music-toggle");
const crest = document.getElementById("crest");
const bgMusic = document.getElementById("bg-music");
let musicStarted = false;

function initMusic(){
  bgMusic.src = BIRTHDAY_MUSIC;
  musicToggle.hidden = false;
  crest.hidden = false;
  musicToggle.addEventListener("click", () => {
    if (bgMusic.paused) {
      bgMusic.play().then(() => {
        musicToggle.classList.add("playing");
        musicToggle.querySelector(".music-icon").textContent = "\uD83D\uDD0A";
      }).catch(() => {
        // File not added yet / autoplay blocked — fail silently and elegantly.
        musicToggle.classList.remove("playing");
      });
    } else {
      bgMusic.pause();
      musicToggle.classList.remove("playing");
      musicToggle.querySelector(".music-icon").textContent = "\uD83D\uDD07";
    }
  });
}

/* ============================================================
   INIT
============================================================ */
function init(){
  updateNav();
  navBar.hidden = true; // hidden during Page 0 countdown
  pages[0].classList.add("active");
  requestAnimationFrame(() => playEntrance(pages[0]));
  startCountdown();
  initMusic();
}

// Script tag sits at the end of <body>, so the DOM is already parsed by the
// time this file runs — DOMContentLoaded may already have fired. Guard both ways.
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
