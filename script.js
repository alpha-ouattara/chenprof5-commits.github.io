const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = matchMedia("(pointer: fine)").matches;
const progress = document.querySelector(".scroll-progress");
const preloader = document.querySelector("#preloader");

// 1. Cinematic Preloader & Hero Trigger
const finishPreloader = () => {
  if (preloader) preloader.classList.add("is-done");
  document.body.classList.add("is-ready");
  startCounters();
};

if (reduced || !preloader) {
  finishPreloader();
} else {
  setTimeout(finishPreloader, 640);
}

// 2. Scroll progress bar + Hero Parallax
const hero = document.querySelector(".hero");
const updateScrollEffects = () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  if (progress) {
    progress.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
  }
  if (!reduced && hero) {
    const h = hero.offsetHeight || 1;
    const ratio = Math.min(1.2, Math.max(0, scrollY / h));
    hero.style.setProperty("--hero-word-y", `${ratio * 95}px`);
    hero.style.setProperty("--hero-word-scale", `${1 + ratio * 0.08}`);
    hero.style.setProperty("--hero-portrait-y", `${ratio * 42}px`);
  }
};
updateScrollEffects();
addEventListener("scroll", updateScrollEffects, { passive: true });
addEventListener("resize", updateScrollEffects, { passive: true });

// 3. Smooth ambient cursor glow + card spotlight + 3D tilt (desktop fine pointer)
if (!reduced && finePointer) {
  const cursorGlow = document.querySelector(".cursor-glow");
  let gx = innerWidth / 2, gy = innerHeight / 2, tx = gx, ty = gy;

  if (cursorGlow) {
    addEventListener("pointermove", (e) => {
      tx = e.clientX;
      ty = e.clientY;
      cursorGlow.classList.add("is-visible");
    }, { passive: true });
    addEventListener("pointerleave", () => cursorGlow.classList.remove("is-visible"));

    const tickGlow = () => {
      gx += (tx - gx) * 0.12;
      gy += (ty - gy) * 0.12;
      cursorGlow.style.transform = `translate3d(${gx}px, ${gy}px, 0) translate(-50%, -50%)`;
      requestAnimationFrame(tickGlow);
    };
    requestAnimationFrame(tickGlow);
  }

  document.querySelectorAll(".work-card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
      card.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
    });
  });

  document.querySelectorAll(".tilt-card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 7).toFixed(2)}deg) translateY(-3px)`;
    });
    card.addEventListener("pointerleave", () => {
      card.style.transform = "";
    });
  });
}

// 4. Mobile navigation drawer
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

// 5. Active nav link on scroll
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

// 6. Animated Project Category Filters
const filterBtns = [...document.querySelectorAll(".filter-btn")];
const workCards = [...document.querySelectorAll(".work-card")];
let filterTimer = null;

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const filter = btn.dataset.filter;
    filterBtns.forEach((b) => {
      const active = b === btn;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-selected", String(active));
    });

    if (reduced) {
      workCards.forEach((card) => {
        const match = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("is-hidden", !match);
      });
      return;
    }

    clearTimeout(filterTimer);
    workCards.forEach((card) => card.classList.add("is-filtering-out"));
    filterTimer = setTimeout(() => {
      let idx = 0;
      workCards.forEach((card) => {
        const match = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("is-hidden", !match);
        if (match) {
          card.style.transitionDelay = `${idx * 45}ms`;
          idx += 1;
          requestAnimationFrame(() => card.classList.remove("is-filtering-out"));
          setTimeout(() => { card.style.transitionDelay = ""; }, 450);
        }
      });
    }, 170);
  });
});

// 7. Staggered Scroll Reveals (Sections, Cards, Recognition rows, Experience rows)
if (!reduced && "IntersectionObserver" in window) {
  document.documentElement.classList.add("motion-ready");

  const staggerGroups = [".work-grid .work-card", ".profile-grid > *", ".recognition-list .rec-row", ".exp-list .exp-row"];
  staggerGroups.forEach((selector) => {
    document.querySelectorAll(selector).forEach((el, i) => {
      el.classList.add("reveal");
      el.style.setProperty("--delay", `${Math.min(i * 75, 420)}ms`);
    });
  });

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

// 8. Hero KPI Counters
let countersStarted = false;
function startCounters() {
  if (countersStarted || reduced) return;
  countersStarted = true;
  document.querySelectorAll(".stat-num[data-count]").forEach((el) => {
    const target = Number(el.dataset.count) || 0;
    const suffix = el.dataset.suffix || "";
    const duration = 1000;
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
