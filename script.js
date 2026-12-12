/* DANA WEB STUDIO - script.js

   ADD YOUR WHATSAPP NUMBER BELOW, between the quote marks.
   Country code + number, digits only, no + or spaces.
   Kuwait example format: 965XXXXXXXX
   While it is empty, the WhatsApp buttons stay switched off. */
const WHATSAPP_NUMBER = "96569601044";   // e.g. "965XXXXXXXX"

/* ---------- Footer year ---------- */
document.getElementById("year").textContent = new Date().getFullYear();

/* ---------- Mobile menu ---------- */
const menuBtn = document.querySelector(".menu-btn");
const menu = document.getElementById("menu");
function setMenu(open) {
  menu.classList.toggle("open", open);
  menuBtn.setAttribute("aria-expanded", String(open));
  menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}
menuBtn.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
menu.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
document.addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });

/* ---------- Scale website previews to fit their frames ---------- */
function fitPreviews() {
  document.querySelectorAll(".viewport").forEach(box => {
    const frame = box.querySelector("iframe");
    if (!frame) return;
    const w = Number(box.dataset.w);
    const scale = box.clientWidth / w;
    frame.style.width = (w + 24) + "px"; /* extra width pushes the scrollbar out of view */
    frame.style.height = box.clientHeight / scale + "px";
    frame.style.transform = "scale(" + scale + ")";
  });
}
fitPreviews();
window.addEventListener("resize", fitPreviews);
window.addEventListener("load", fitPreviews);

/* ---------- WhatsApp buttons ---------- */
const hasWA = /^96569601044$/.test(WHATSAPP_NUMBER);
const waLink = text => "https://wa.me/" + WHATSAPP_NUMBER + (text ? "?text=" + encodeURIComponent(text) : "");

document.querySelectorAll("[data-contact='whatsapp']").forEach(a => {
  if (hasWA) {
    a.href = waLink("Hello, I'd like to talk about a website for my business.");
    a.target = "_blank";
    a.rel = "noopener noreferrer";
  } else {
    a.setAttribute("aria-disabled", "true");
    a.addEventListener("click", e => e.preventDefault());
  }
});
if (!hasWA) document.getElementById("contact-note").hidden = false;

/* ---------- Enquiry form (no backend: opens WhatsApp with your message) ---------- */
const form = document.getElementById("enquiry");
const formStatus = document.getElementById("form-status");

form.addEventListener("submit", e => {
  e.preventDefault();
  formStatus.className = "form-status";
  let firstBad = null;
  ["name", "biz", "msg"].forEach(k => {
    const field = form.elements[k];
    const bad = !field.value.trim();
    field.setAttribute("aria-invalid", String(bad));
    if (bad && !firstBad) firstBad = field;
  });
  if (firstBad) { formStatus.textContent = "Please fill in every field."; firstBad.focus(); return; }
  if (!hasWA) { formStatus.textContent = "WhatsApp is not set up yet. Please try again soon."; return; }

  const n = form.elements.name.value.trim(), b = form.elements.biz.value.trim(), m = form.elements.msg.value.trim();
  window.open(waLink("Hello, my name is " + n + ". My business: " + b + ".\n\n" + m), "_blank", "noopener");
  formStatus.classList.add("ok");
  formStatus.textContent = "Opening WhatsApp. Press send to finish.";
});

/* =====================================================
   MOTION
   All motion below switches off for visitors who have
   "reduce motion" turned on in their device settings.
   ===================================================== */
/* Preview tip: add ?motion=on to the page address to see the animations even if your
   device has "reduce motion" switched on. Visitors never need this. */
const forceMotion = /[?&]motion=on\b/.test(location.search);
if (forceMotion) document.documentElement.classList.add("motion-on");
const reduceMotion = !forceMotion && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Hero preview cycler ---------- */
(function () {
  const stage = document.getElementById("stage");
  const cycler = document.querySelector(".cycler");
  const tabs = [...document.querySelectorAll(".tab")];
  const caption = document.getElementById("cycler-caption");
  const playBtn = document.getElementById("c-play");
  const heroVisual = document.querySelector(".hero-visual");
  const captions = [
    "Dana Al Hilal Laundry, a live business website.",
    "Safroon Restaurant, a restaurant website concept.",
    "The same websites on a phone screen."
  ];
  const DELAY = 6000;                    // time on each preview (milliseconds)
  cycler.style.setProperty("--dur", DELAY + "ms");

  let index = 0, timer = null;
  let auto = !reduceMotion;              // user can switch this off with the pause button
  let hovering = false, offscreen = false;

  const running = () => auto && !hovering && !offscreen && !document.hidden;

  function schedule() {
    clearTimeout(timer);
    cycler.classList.remove("run");
    void cycler.offsetWidth;             // restart the progress bar animation
    if (running()) {
      cycler.classList.add("run");
      timer = setTimeout(() => show(index + 1), DELAY);
    }
  }

  function show(n, byUser) {
    index = (n + tabs.length) % tabs.length;
    stage.dataset.slide = index;
    tabs.forEach((t, k) => {
      t.classList.toggle("active", k === index);
      t.setAttribute("aria-current", k === index ? "true" : "false");
    });
    caption.textContent = captions[index];
    if (byUser) caption.setAttribute("aria-live", "polite");
    schedule();
  }

  tabs.forEach(t => t.addEventListener("click", () => show(Number(t.dataset.i), true)));
  document.getElementById("c-prev").addEventListener("click", () => show(index - 1, true));
  document.getElementById("c-next").addEventListener("click", () => show(index + 1, true));

  function syncPlayButton() {
    playBtn.classList.toggle("paused", !auto);
    playBtn.setAttribute("aria-label", auto ? "Pause automatic previews" : "Play automatic previews");
  }
  playBtn.addEventListener("click", () => { auto = !auto; syncPlayButton(); schedule(); });
  syncPlayButton();

  heroVisual.addEventListener("mouseenter", () => { hovering = true; schedule(); });
  heroVisual.addEventListener("mouseleave", () => { hovering = false; schedule(); });
  document.addEventListener("visibilitychange", schedule);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(entries => { offscreen = !entries[0].isIntersecting; schedule(); }, { threshold: 0.2 }).observe(heroVisual);
  }
  schedule();
})();

/* ---------- Scroll-lit text in About ---------- */
(function () {
  const box = document.querySelector(".about-text");
  if (!box || reduceMotion) return;      // reduced motion: text just stays fully visible
  const words = [];
  box.querySelectorAll("p").forEach(p => {
    const parts = p.textContent.trim().split(/\s+/);
    p.textContent = "";
    parts.forEach((w, k) => {
      const span = document.createElement("span");
      span.className = "w";
      span.textContent = w;
      p.appendChild(span);
      if (k < parts.length - 1) p.appendChild(document.createTextNode(" "));
      words.push(span);
    });
  });
  box.classList.add("lit-ready");

  let lit = -1, ticking = false;
  function update() {
    ticking = false;
    const r = box.getBoundingClientRect(), vh = window.innerHeight;
    const start = vh * 0.8, end = vh * 0.45;
    const p = Math.min(1, Math.max(0, (start - r.top) / (r.height + start - end)));
    const n = Math.round(p * words.length);
    if (n === lit) return;
    lit = n;
    words.forEach((w, k) => w.classList.toggle("on", k < n));
  }
  const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", request);
  update();
})();

/* ---------- Cursor ring (mouse devices only) ---------- */
(function () {
  const mouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (!mouse || reduceMotion) return;
  const ring = document.createElement("div");
  ring.className = "ring";
  ring.setAttribute("aria-hidden", "true");
  document.body.appendChild(ring);
  let tx = 0, ty = 0, x = 0, y = 0, started = false;

  document.addEventListener("mousemove", e => {
    tx = e.clientX; ty = e.clientY;
    if (!started) { x = tx; y = ty; started = true; ring.classList.add("show"); loop(); }
    ring.classList.toggle("big", !!e.target.closest("a, button, input, textarea, label"));
  });
  document.addEventListener("mouseleave", () => ring.classList.remove("show"));
  document.addEventListener("mouseenter", () => { if (started) ring.classList.add("show"); });

  function loop() {
    x += (tx - x) * 0.18;
    y += (ty - y) * 0.18;
    ring.style.transform = "translate(" + x + "px," + y + "px)";
    requestAnimationFrame(loop);
  }
})();

/* ---------- Project screenshots: slow scroll preview ---------- */
/* Mouse: the screenshot scrolls when you hover a card (see style.css).
   Touch screens have no hover, so it scrolls once when the card comes into view. */
(function () {
  if (reduceMotion || !window.matchMedia("(hover: none)").matches || !("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => e.target.classList.toggle("in-view", e.isIntersecting));
  }, { threshold: 0.6 });
  document.querySelectorAll(".project").forEach(p => io.observe(p));
})();
