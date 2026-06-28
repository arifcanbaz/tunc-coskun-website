/* ============================================================
   INKED UP TATTOO ART GALLERY — Tunç Coşkun
   script.js
   ============================================================ */

"use strict";

/* ── Loader ──────────────────────────────────────────────── */
const loader = document.getElementById("loader");
document.body.style.overflow = "hidden";

window.addEventListener("load", () => {
  setTimeout(() => {
    loader?.classList.add("gone");
    document.body.style.overflow = "";
    // Trigger hero reveals after loader
    document
      .querySelectorAll(".hero .reveal-fade, .hero .reveal-up")
      .forEach((el, i) => {
        setTimeout(() => el.classList.add("in"), i * 120 + 100);
      });
  }, 1500);
});

/* ── Navigation scroll state ─────────────────────────────── */
const navHeader = document.getElementById("nav-header");

function syncNav() {
  navHeader?.classList.toggle("scrolled", window.scrollY > 40);
}
window.addEventListener("scroll", syncNav, { passive: true });
syncNav();

/* ── Mobile menu ─────────────────────────────────────────── */
const navToggle = document.getElementById("nav-toggle");
const navMenu = document.getElementById("nav-menu");
let menuOpen = false;

function openMenu() {
  menuOpen = true;
  navMenu?.classList.add("open");
  navToggle?.classList.add("open");
  navToggle?.setAttribute("aria-expanded", "true");
  document.body.style.overflow = "hidden";
}
function closeMenu() {
  menuOpen = false;
  navMenu?.classList.remove("open");
  navToggle?.classList.remove("open");
  navToggle?.setAttribute("aria-expanded", "false");
  document.body.style.overflow = "";
}

navToggle?.addEventListener("click", () =>
  menuOpen ? closeMenu() : openMenu(),
);

navMenu?.querySelectorAll(".nav-link").forEach((link) => {
  link.addEventListener("click", closeMenu);
});

document.addEventListener("click", (e) => {
  if (menuOpen && !navHeader?.contains(e.target)) closeMenu();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menuOpen) closeMenu();
});

/* ── Scroll reveal (Intersection Observer) ───────────────── */
const revealEls = document.querySelectorAll(
  ".reveal-up, .reveal-left, .reveal-right, .reveal-scale, .reveal-fade",
);

const revealObs = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        revealObs.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.1, rootMargin: "0px 0px -60px 0px" },
);

// Skip hero elements (handled separately after loader)
revealEls.forEach((el) => {
  if (!el.closest(".hero")) revealObs.observe(el);
});

/* ── Hero parallax ───────────────────────────────────────── */
const heroContent = document.querySelector(".hero-content");

function parallax() {
  if (!heroContent) return;
  const y = window.scrollY;
  if (y < window.innerHeight) {
    heroContent.style.transform = `translateY(${y * 0.28}px)`;
    heroContent.style.opacity = String(1 - y / (window.innerHeight * 0.75));
  }
}
window.addEventListener("scroll", parallax, { passive: true });

/* ── Active nav link on scroll ───────────────────────────── */
const sections = document.querySelectorAll("section[id]");
const navLinks = document.querySelectorAll(".nav-link");

function syncActiveLink() {
  const mid = window.scrollY + window.innerHeight / 3;
  sections.forEach((sec) => {
    const top = sec.offsetTop;
    const bot = top + sec.offsetHeight;
    if (mid >= top && mid < bot) {
      const id = sec.getAttribute("id");
      navLinks.forEach((l) => {
        l.classList.toggle("active", l.getAttribute("href") === `#${id}`);
      });
    }
  });
}
window.addEventListener("scroll", syncActiveLink, { passive: true });

/* ── Counter animation ───────────────────────────────────── */
function animateNum(el, target, format, suffix) {
  const start = performance.now();
  const duration = 1600;

  function tick(now) {
    const p = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    const val = Math.round(target * eased);

    if (format === "k") {
      el.textContent =
        val >= 1000 ? (val / 1000).toFixed(1) + "K" + suffix : val + suffix;
    } else {
      el.textContent = val + suffix;
    }

    if (p < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

const statsSection = document.querySelector(".stats-row");
let statsRun = false;

if (statsSection) {
  const statsObs = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting && !statsRun) {
        statsRun = true;
        statsSection.querySelectorAll(".stat-num").forEach((el) => {
          const count = parseInt(el.dataset.count, 10);
          const format = el.dataset.format || "";
          const suffix = el.dataset.suffix || "";
          animateNum(el, count, format, suffix);
        });
      }
    },
    { threshold: 0.5 },
  );
  statsObs.observe(statsSection);
}

/* ── Smooth anchor scroll (respects sticky nav height) ───── */
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", function (e) {
    const id = this.getAttribute("href");
    if (!id || id === "#") return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    const offset = (navHeader?.offsetHeight || 72) + 12;
    window.scrollTo({ top: target.offsetTop - offset, behavior: "smooth" });
  });
});

/* ── Gallery item: subtle mouse-follow glow ──────────────── */
document.querySelectorAll(".gallery-item").forEach((item) => {
  item.addEventListener("mousemove", (e) => {
    const rect = item.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    item.querySelector(".gal-img").style.backgroundPosition = `${x}% ${y}%`;
  });
  item.addEventListener("mouseleave", () => {
    item.querySelector(".gal-img").style.backgroundPosition = "";
  });
});

/* ── i18n — Language switcher ────────────────────────────── */
let currentLang = localStorage.getItem("inkedup-lang") || "tr";

function applyLang(lang) {
  const t = TRANSLATIONS[lang];
  if (!t) return;

  currentLang = lang;
  localStorage.setItem("inkedup-lang", lang);
  document.documentElement.lang = lang;

  // Plain text nodes
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    if (t[key] !== undefined) el.innerHTML = t[key];
  });

  // HTML nodes (paragraphs with <strong> etc.)
  document.querySelectorAll("[data-i18n-html]").forEach((el) => {
    const key = el.dataset.i18nHtml;
    if (t[key] !== undefined) el.innerHTML = t[key];
  });

  // Update active lang button
  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.lang === lang);
  });
}

// Wire up lang buttons
document.querySelectorAll(".lang-btn").forEach((btn) => {
  btn.addEventListener("click", () => applyLang(btn.dataset.lang));
});

// Apply on load
applyLang(currentLang);
