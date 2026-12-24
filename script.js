const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const progress = document.querySelector(".scroll-progress");

// Scroll progress bar
if (progress) {
  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
  };
  updateProgress();
  addEventListener("scroll", updateProgress, { passive: true });
  addEventListener("resize", updateProgress, { passive: true });
}

// Mobile navigation drawer
const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector("#primary-nav");
if (menuToggle && nav) {
  const closeMenu = () => {
    nav.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
  };
  menuToggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", String(open));
  });
  nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
  addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });
}

// Active nav link on scroll
const navLinks = [...document.querySelectorAll(".nav a[href^='#']")];
const sections = navLinks.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
if ("IntersectionObserver" in window && sections.length) {
  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((a) => {
        if (a.getAttribute("href") === `#${entry.target.id}`) {
          a.setAttribute("aria-current", "location");
        } else {
          a.removeAttribute("aria-current");
        }
      });
    });
  }, { rootMargin: "-38% 0px -52% 0px" });
  sections.forEach((s) => navObserver.observe(s));
}

// Project category filters
const filterBtns = [...document.querySelectorAll(".filter-btn")];
const workCards = [...document.querySelectorAll(".work-card")];
filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const filter = btn.dataset.filter;
    filterBtns.forEach((b) => {
      const active = b === btn;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-selected", String(active));
    });
    workCards.forEach((card) => {
      const match = filter === "all" || card.dataset.category === filter;
      card.classList.toggle("is-hidden", !match);
    });
  });
});

// Reveal on scroll
if (!reduced && "IntersectionObserver" in window) {
  document.documentElement.classList.add("motion-ready");
  const reveals = [...document.querySelectorAll(".reveal")];
  reveals.forEach((el) => {
    if (el.getBoundingClientRect().top > innerHeight * 0.94) el.classList.add("will-reveal");
  });
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.remove("will-reveal");
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: 0.08, rootMargin: "0px 0px -4% 0px" });
  reveals.forEach((el) => revealObserver.observe(el));
}

// Subtle counter animation for hero KPIs
if (!reduced) {
  document.querySelectorAll(".stat-num[data-count]").forEach((el) => {
    const target = Number(el.dataset.count) || 0;
    const suffix = el.dataset.suffix || "";
    const duration = 900;
    const start = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const val = Math.round(target * (1 - Math.pow(1 - p, 3)));
      el.textContent = `${val}${suffix}`;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}
