
document.addEventListener("DOMContentLoaded", () => {
  const navToggle = document.getElementById("navToggle");
  const mainNav = document.getElementById("mainNav");
  const themeToggle = document.getElementById("themeToggle");
  const themeIcon = document.getElementById("themeIcon");

  // Mobile nav
  if (navToggle && mainNav) {
    navToggle.addEventListener("click", () => {
      mainNav.classList.toggle("open");
    });

    mainNav.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        mainNav.classList.remove("open");
      });
    });
  }

  // Smooth scrolling
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener("click", function (e) {
      const targetId = this.getAttribute("href");
      if (!targetId || targetId === "#") return;
      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        targetEl.scrollIntoView({ behavior: "smooth" });
      }
    });
  });

  // Theme toggle (dark / light)
  const storedTheme = window.localStorage.getItem("fadimer-theme");
  if (storedTheme === "light") {
    document.body.classList.add("light-theme");
    if (themeIcon) themeIcon.textContent = "◎";
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const isLight = document.body.classList.toggle("light-theme");
      window.localStorage.setItem("fadimer-theme", isLight ? "light" : "dark");
      if (themeIcon) themeIcon.textContent = isLight ? "◎" : "●";
    });
  }

// Scroll reveal with IntersectionObserver
  const animatedElements = document.querySelectorAll(
    ".card, .timeline-item, .map-graphic, .stat-card, .hero-text, .hero-poster"
  );

  if ("IntersectionObserver" in window) {
    animatedElements.forEach((el, index) => {
      el.classList.add("animate-on-scroll");
      el.style.transitionDelay = `${Math.min(index * 0.04, 0.35)}s`;
    });

    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.18
      }
    );

    animatedElements.forEach(el => observer.observe(el));
  }

// Interactive map behaviour
  const mapCards = document.querySelectorAll("#map .map-legend .card");
  const regionConfig = [
    { selector: ".map-mainland", targetIndex: 0 },
    { selector: ".island-north", targetIndex: 1 },
    { selector: ".island-east", targetIndex: 1 },
    { selector: ".island-south", targetIndex: 1 },
    { selector: ".island-west", targetIndex: 1 },
    { selector: ".map-underwater", targetIndex: 2 }
  ];

  const mapRegions = [];

  regionConfig.forEach(cfg => {
    const el = document.querySelector(cfg.selector);
    if (!el) return;
    mapRegions.push(el);

    const activateRegion = () => {
      mapRegions.forEach(r => r.classList.remove("active-region", "hover-region"));
      mapCards.forEach(c => c.classList.remove("active"));
      el.classList.add("active-region");
      const card = mapCards[cfg.targetIndex];
      if (card) {
        card.classList.add("active");
        card.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    };

    el.addEventListener("click", activateRegion);
    el.addEventListener("mouseenter", () => el.classList.add("hover-region"));
    el.addEventListener("mouseleave", () => el.classList.remove("hover-region"));
  });

// StateEye terminal typing simulation
  const terminalEl = document.getElementById("stateeyeTerminal");
  if (terminalEl) {
    const lines = [
      '<span class="prompt">[BOOT]</span> <span class="accent">STATEEYE_NATIONAL_GRID v5.3</span> initializing...',
      "<span class=\"accent\">[OK]</span> Loading island nodes: MAINLAND · NORTH_CLUSTER · CORAL_BELT · SUNRISE_ISLES",
      "<span class=\"accent\">[OK]</span> Secure fiber links established · latency &lt; 3.2 ms",
      "<span class=\"accent\">[OK]</span> Environmental sensors online · 4,392 active streams",
      "<span class=\"accent\">[OK]</span> Ocean beacons synchronized with HydroScan Nexus",
      "<span class=\"warning\">[NOTICE]</span> Thunderstorm cell detected near Coral Belt · routing alerts to civil defence",
      "<span class=\"ok\">[SAFE]</span> No critical threats · national status remains <span class=\"accent\">STABLE</span>",
      '<span class="prompt">fadimer@stateeye</span>:<span class="path">/core/grid</span>$ monitor --live --window 30s'
    ];

    let lineIndex = 0;

    const typeLine = () => {
      if (lineIndex >= lines.length) return;
      const line = document.createElement("div");
      line.className = "terminal-line";
      terminalEl.appendChild(line);

      const content = lines[lineIndex];
      let charIndex = 0;

      const typeInterval = setInterval(() => {
        const slice = content.slice(0, charIndex);
        line.innerHTML = slice + '<span class="terminal-cursor"></span>';
        charIndex++;
        if (charIndex > content.length) {
          clearInterval(typeInterval);
          line.innerHTML = content;
          lineIndex++;
          setTimeout(typeLine, 320);
        }
        // keep scroll pinned to bottom
        terminalEl.scrollTop = terminalEl.scrollHeight;
      }, 18);
    };

    typeLine();
  }



// StateEye dashboard pulse animation (non-breaking)
  const pulseCells = document.querySelectorAll(".stateeye-cell.pulse-on-update");
  if (pulseCells.length > 0) {
    let idx = 0;
    setInterval(() => {
      pulseCells.forEach(c => c.classList.remove("active"));
      const cell = pulseCells[idx % pulseCells.length];
      cell.classList.add("active");
      idx++;
    }, 1600);
  }



// Intro overlay logic
  const introOverlay = document.getElementById("introOverlay");
  const introEnterBtn = document.getElementById("introEnterBtn");
  try {
    const hasSeenIntro = window.sessionStorage.getItem("fadimer-intro-seen");
    if (introOverlay && introEnterBtn) {
      if (hasSeenIntro === "yes") {
        introOverlay.classList.add("hidden");
      }
      introEnterBtn.addEventListener("click", () => {
        introOverlay.classList.add("hidden");
        window.sessionStorage.setItem("fadimer-intro-seen", "yes");
      });
    }
  } catch (e) {
    // sessionStorage might be blocked; fail silently
  }

  // Scroll progress bar
  const scrollBar = document.getElementById("scrollBar");
  if (scrollBar) {
    const updateScrollBar = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      scrollBar.style.width = progress + "%";
    };
    updateScrollBar();
    window.addEventListener("scroll", updateScrollBar);
    window.addEventListener("resize", updateScrollBar);
  }

  // Animated stat counters
  const statValues = document.querySelectorAll(".stat-value[data-target]");
  if (statValues.length > 0 && "IntersectionObserver" in window) {
    const animateCounters = entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseFloat(el.getAttribute("data-target") || "0");
        const isPercent = el.textContent.trim().includes("%");
        const isApprox = el.textContent.trim().startsWith("≈");
        const hasComma = el.textContent.indexOf(",") !== -1;

        let start = 0;
        const duration = 1600;
        const startTime = performance.now();

        const formatNumber = value => {
          if (isPercent) {
            return (isApprox ? "≈ " : "") + Math.round(value) + "%";
          }
          if (hasComma) {
            return Math.round(value).toLocaleString("en-US");
          }
          return Math.round(value).toString();
        };

        const step = now => {
          const progress = Math.min((now - startTime) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
          const current = start + (target - start) * eased;
          el.textContent = formatNumber(current);
          if (progress < 1) {
            requestAnimationFrame(step);
          }
        };

        requestAnimationFrame(step);
        observer.unobserve(el);
      });
    };

    const observer = new IntersectionObserver(animateCounters, {
      threshold: 0.4
    });

    statValues.forEach(el => observer.observe(el));
  }



// Poster modal logic
  const posterBtn = document.getElementById("posterPreviewBtn");
  const posterModal = document.getElementById("posterModal");
  const posterClose = document.getElementById("posterModalClose");

  if (posterBtn && posterModal) {
    const closeModal = () => {
      posterModal.classList.remove("open");
    };

    posterBtn.addEventListener("click", () => {
      posterModal.classList.add("open");
    });

    if (posterClose) {
      posterClose.addEventListener("click", closeModal);
    }

    posterModal.addEventListener("click", (e) => {
      if (e.target === posterModal || e.target === posterModal.querySelector(".poster-modal-backdrop")) {
        closeModal();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && posterModal.classList.contains("open")) {
        closeModal();
      }
    });
  }

});
