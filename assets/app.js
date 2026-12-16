/* ==========================================================================
   Saima Shaikh — Mint & Ice Fluid Canvas, 3D Tilt Bento & Magnetic Motion
   ========================================================================== */

(function () {
  const data = window.PORTFOLIO_DATA;
  if (!data) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasFinePointer = window.matchMedia("(pointer: fine)").matches;

  /* ------------------------------------------------------------------------
     1. Live 60fps Mint & Ice Fluid Contour Canvas + Cursor Glow
     ------------------------------------------------------------------------ */
  const canvas = document.getElementById("mintCanvas");
  const cursorGlow = document.getElementById("cursorGlow");
  const studioCursor = document.getElementById("studioCursor");
  const studioCursorLabel = document.getElementById("studioCursorLabel");
  const pointer = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.35, active: false };
  const smooth = { x: pointer.x, y: pointer.y };

  if (hasFinePointer && !prefersReducedMotion) {
    window.addEventListener(
      "pointermove",
      (e) => {
        document.body.classList.add("has-pointer");
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.active = true;
      },
      { passive: true }
    );

    document.addEventListener("pointerover", (e) => {
      const card = e.target.closest(".project-card--featured");
      const link = e.target.closest("a, button, .skill-card, .bento-card");
      if (card) {
        document.body.classList.add("cursor-labeled");
        document.body.classList.remove("cursor-active");
        if (studioCursorLabel) studioCursorLabel.textContent = "VIEW";
      } else if (link) {
        document.body.classList.add("cursor-active");
        document.body.classList.remove("cursor-labeled");
      } else {
        document.body.classList.remove("cursor-active", "cursor-labeled");
      }
    });
  }

  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let dpr = 1;
    let t = 0;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener("resize", resize);

    function render() {
      t += 0.006;
      smooth.x += (pointer.x - smooth.x) * 0.12;
      smooth.y += (pointer.y - smooth.y) * 0.12;

      if (cursorGlow && pointer.active) {
        cursorGlow.style.transform = `translate3d(${smooth.x - 220}px, ${smooth.y - 220}px, 0)`;
      }
      if (studioCursor && pointer.active) {
        studioCursor.style.transform = `translate3d(${smooth.x}px, ${smooth.y}px, 0) translate(-50%, -50%)`;
      }

      ctx.clearRect(0, 0, width, height);

      // Smooth Mint & Sky silk contour waves reacting to cursor
      const waves = 8;
      for (let i = 0; i < waves; i++) {
        const baseY = height * (0.16 + (i / (waves - 1)) * 0.72);
        ctx.beginPath();

        for (let x = 0; x <= width; x += 22) {
          const drift =
            Math.sin(x * 0.0034 + t + i * 0.6) * 24 +
            Math.cos(x * 0.0018 - t * 0.75 + i) * 14;

          let ripple = 0;
          if (pointer.active) {
            const dx = x - smooth.x;
            const dy = baseY - smooth.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 250) {
              const force = Math.pow(1 - dist / 250, 2);
              ripple = (dy >= 0 ? 1 : -1) * force * 30;
            }
          }

          const y = baseY + drift + ripple;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        ctx.strokeStyle =
          i % 3 === 0
            ? "rgba(14, 14, 14, 0.085)"
            : i % 3 === 1
            ? "rgba(82, 78, 70, 0.06)"
            : "rgba(14, 14, 14, 0.035)";
        ctx.lineWidth = i % 3 === 0 ? 1.25 : 0.9;
        ctx.stroke();
      }

      requestAnimationFrame(render);
    }

    requestAnimationFrame(render);
  }

  /* ------------------------------------------------------------------------
     2. Magnetic Buttons, Portrait Parallax & 3D Tilt Bento Cards
     ------------------------------------------------------------------------ */
  if (hasFinePointer && !prefersReducedMotion) {
    document.querySelectorAll(".magnetic").forEach((el) => {
      const strength = Number(el.getAttribute("data-strength") || 0.2);
      el.addEventListener("pointermove", (e) => {
        const rect = el.getBoundingClientRect();
        const rx = e.clientX - (rect.left + rect.width / 2);
        const ry = e.clientY - (rect.top + rect.height / 2);
        el.style.transform = `translate3d(${rx * strength}px, ${ry * strength}px, 0)`;
      });
      el.addEventListener("pointerleave", () => {
        el.style.transform = "translate3d(0, 0, 0)";
      });
    });

    const portrait = document.getElementById("portraitParallax");
    if (portrait) {
      window.addEventListener(
        "pointermove",
        (e) => {
          const nx = (e.clientX / window.innerWidth - 0.5) * 12;
          const ny = (e.clientY / window.innerHeight - 0.5) * 12;
          portrait.style.transform = `translate3d(${nx}px, ${ny}px, 0)`;
        },
        { passive: true }
      );
    }

    document.addEventListener("pointermove", (e) => {
      const card = e.target.closest(".tilt-card");
      if (!card) return;
      const rect = card.getBoundingClientRect();
      const relX = e.clientX - rect.left;
      const relY = e.clientY - rect.top;
      card.style.setProperty("--mx", `${relX}px`);
      card.style.setProperty("--my", `${relY}px`);
      const px = relX / rect.width - 0.5;
      const py = relY / rect.height - 0.5;
      card.style.transform = `perspective(950px) rotateX(${(-py * 5).toFixed(2)}deg) rotateY(${(px * 5).toFixed(2)}deg) translateY(-3px)`;
    });

    document.addEventListener(
      "pointerleave",
      (e) => {
        if (e.target.classList && e.target.classList.contains("tilt-card")) {
          e.target.style.transform = "";
        }
      },
      true
    );
  }

  /* ------------------------------------------------------------------------
     3. Scroll Progress & Header
     ------------------------------------------------------------------------ */
  const progressBar = document.getElementById("scrollProgressBar");
  const siteHeader = document.getElementById("siteHeader");

  function onScroll() {
    const scrollTop = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const pct = maxScroll > 0 ? Math.min(100, Math.max(0, (scrollTop / maxScroll) * 100)) : 0;
    if (progressBar) progressBar.style.width = pct.toFixed(2) + "%";
    if (siteHeader) siteHeader.classList.toggle("is-scrolled", scrollTop > 10);

    // Scroll-spy active nav highlight
    const sections = ["overview", "work", "skills", "credentials"];
    let current = "";
    sections.forEach((id) => {
      const el = document.getElementById(id);
      if (el && scrollTop >= el.offsetTop - 160) current = id;
    });
    document.querySelectorAll(".nav__link").forEach((link) => {
      const href = link.getAttribute("href");
      link.classList.toggle("is-active", href === `#${current}`);
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ------------------------------------------------------------------------
     4. Mobile Drawer
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById("menuToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener("click", () => {
      const open = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!open));
      mobileDrawer.hidden = open;
    });
    mobileDrawer.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        menuToggle.setAttribute("aria-expanded", "false");
        mobileDrawer.hidden = true;
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. Kinetic Word Rotator
     ------------------------------------------------------------------------ */
  const rotator = document.getElementById("wordRotator");
  if (rotator && !prefersReducedMotion) {
    const words = Array.from(rotator.querySelectorAll(".word-rotator__item"));
    let i = 0;
    setInterval(() => {
      const prev = words[i];
      i = (i + 1) % words.length;
      const next = words[i];

      prev.classList.remove("is-active");
      prev.classList.add("is-leaving");
      next.classList.remove("is-leaving");
      next.classList.add("is-active");

      setTimeout(() => prev.classList.remove("is-leaving"), 520);
    }, 2600);
  }

  /* ------------------------------------------------------------------------
     6. Hero Inline Triggers
     ------------------------------------------------------------------------ */
  const insightBadge = document.getElementById("insightBadge");
  const insightText = document.getElementById("insightText");
  const modes = {
    dsa: {
      badge: "DSA & CORE LOGIC",
      text: "Clear foundational Data Structures concepts in C & C++, paired with a 100.00% IIT Bombay Spoken Tutorial score."
    },
    web: {
      badge: "WEB DEVELOPMENT",
      text: "Crafting clean, responsive browser interfaces with semantic HTML, modern CSS motion, and JavaScript."
    },
    ai: {
      badge: "ARTIFICIAL INTELLIGENCE",
      text: "Applying Python and AI workflows to practical ideas — starting with my flagship build, Yatri Mitra AI."
    }
  };

  document.querySelectorAll("[data-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-mode");
      const cfg = modes[key];
      document.querySelectorAll("[data-mode]").forEach((b) => b.classList.toggle("is-active", b === btn));
      if (cfg && insightBadge && insightText) {
        insightBadge.textContent = cfg.badge;
        insightText.textContent = cfg.text;
      }
    });
  });

  /* ------------------------------------------------------------------------
     7. Overview Analytical Lens
     ------------------------------------------------------------------------ */
  const lensData = {
    dsa: {
      title: "Clear DSA Foundations",
      desc: "Solid grasp of core Data Structures concepts in C and C++, backed by a 100.00% IIT Bombay Advanced C++ score.",
      line: "M12,60 C46,56 64,24 96,34 C128,44 146,14 178,18",
      area: "M12,60 C46,56 64,24 96,34 C128,44 146,14 178,18 L178,78 L12,78 Z",
      nodes: [[12, 60], [96, 34], [178, 18]]
    },
    web: {
      title: "Responsive Web Development",
      desc: "Crafting modern, interactive interfaces with HTML, CSS & JavaScript so web experiences feel effortless.",
      line: "M12,48 C46,20 64,58 96,26 C128,14 146,38 178,14",
      area: "M12,48 C46,20 64,58 96,26 C128,14 146,38 178,14 L178,78 L12,78 Z",
      nodes: [[12, 48], [96, 26], [178, 14]]
    },
    ai: {
      title: "Applied AI Exploration",
      desc: "Combining Python scripting with AI concepts to build helpful tools such as Yatri Mitra AI.",
      line: "M12,56 C46,42 64,46 96,22 C128,26 146,18 178,24",
      area: "M12,56 C46,42 64,46 96,22 C128,26 146,18 178,24 L178,78 L12,78 Z",
      nodes: [[12, 56], [96, 22], [178, 24]]
    }
  };

  const lensTitle = document.getElementById("lensTitle");
  const lensDesc = document.getElementById("lensDesc");
  const lensLine = document.getElementById("lensLine");
  const lensArea = document.getElementById("lensArea");
  const lensNodes = document.querySelectorAll("#lensSvg .lens-node");

  document.querySelectorAll("[data-lens]").forEach((pill) => {
    pill.addEventListener("click", () => {
      const key = pill.getAttribute("data-lens");
      const cfg = lensData[key];
      if (!cfg) return;
      document.querySelectorAll("[data-lens]").forEach((p) => p.classList.toggle("is-active", p === pill));
      if (lensTitle) lensTitle.textContent = cfg.title;
      if (lensDesc) lensDesc.textContent = cfg.desc;
      if (lensLine) lensLine.setAttribute("d", cfg.line);
      if (lensArea) lensArea.setAttribute("d", cfg.area);
      lensNodes.forEach((n, i) => {
        if (cfg.nodes[i]) {
          n.setAttribute("cx", String(cfg.nodes[i][0]));
          n.setAttribute("cy", String(cfg.nodes[i][1]));
        }
      });
    });
  });

  /* ------------------------------------------------------------------------
     8. Render Projects
     ------------------------------------------------------------------------ */
  function projectSvg() {
    return `
      <svg viewBox="0 0 320 190" width="100%" aria-label="Yatri Mitra AI flow diagram">
        <rect x="12" y="12" width="296" height="166" rx="14" fill="#121212" stroke="rgba(250,246,238,0.14)"/>
        <path class="yatri-route" d="M54 128 C104 62, 154 146, 212 70 S258 88, 272 52" fill="none" stroke="#faf6ee" stroke-width="2.4" stroke-dasharray="5 4"/>
        <circle cx="54" cy="128" r="9" fill="#0e0e0e" stroke="#faf6ee" stroke-width="2"/>
        <circle cx="152" cy="106" r="9" fill="#2a2824" stroke="#eae1d0" stroke-width="2"/>
        <circle cx="212" cy="70" r="9" fill="#0e0e0e" stroke="#faf6ee" stroke-width="2"/>
        <circle cx="272" cy="52" r="9" fill="#faf6ee"/>
        <rect x="34" y="26" width="116" height="24" rx="12" fill="rgba(250,246,238,0.12)"/>
        <text x="92" y="42" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" fill="#faf6ee">YATRI MITRA AI</text>
      </svg>
    `;
  }

  const projectsContainer = document.getElementById("projectsContainer");
  if (projectsContainer && Array.isArray(data.projects)) {
    projectsContainer.innerHTML = data.projects
      .map((proj) => {
        const tags = (proj.tags || []).map((t) => `<span class="tech-tag">${t}</span>`).join("");
        const action = `<a href="${proj.githubUrl}" target="_blank" rel="noopener noreferrer" class="btn-ice">View on GitHub ↗</a>`;

        return `
          <article class="project-card project-card--featured tilt-card" data-reveal="up">
            <div>
              <div class="project-card__meta">
                <span class="mono" style="opacity: 0.72;">${proj.category}</span>
                <span class="project-badge">${proj.highlightLabel}</span>
              </div>
              <h3 class="project-card__title">${proj.title}</h3>
              <p class="project-card__tagline">${proj.tagline}</p>
              <p class="project-card__summary">${proj.summary}</p>
              <div class="tag-row">${tags}</div>
              <div>${action}</div>
            </div>
            <div class="project-visual">${projectSvg()}</div>
          </article>
        `;
      })
      .join("");
  }

  /* ------------------------------------------------------------------------
     9. Render Skills + Sliding Filter Pill
     ------------------------------------------------------------------------ */
  const skillsGrid = document.getElementById("skillsGrid");
  if (skillsGrid && Array.isArray(data.skills)) {
    skillsGrid.innerHTML = data.skills
      .map((skill) => {
        const dots = Array.from({ length: 5 }, (_, i) => {
          return `<span class="skill-dot ${i < skill.dots ? "is-filled" : ""}"></span>`;
        }).join("");

        return `
          <article class="skill-card tilt-card" data-category="${skill.category}" data-reveal="up">
            <div class="skill-card__top">
              <span class="skill-code">${skill.code}</span>
              <div class="skill-dots" aria-label="Proficiency ${skill.dots} of 5">${dots}</div>
            </div>
            <h3 class="skill-card__name">${skill.name}</h3>
            <span class="skill-card__cat mono">${skill.categoryLabel}</span>
            <p class="skill-card__desc">${skill.summary}</p>
          </article>
        `;
      })
      .join("");
  }

  const filterBar = document.getElementById("skillFilterBar");
  const filterThumb = document.getElementById("filterThumb");
  const filterBtns = filterBar ? Array.from(filterBar.querySelectorAll(".filter-btn")) : [];

  function moveThumb(btn) {
    if (!filterThumb || !btn || !filterBar) return;
    const barRect = filterBar.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    filterThumb.style.width = `${btnRect.width}px`;
    filterThumb.style.transform = `translateX(${Math.max(0, btnRect.left - barRect.left - 4)}px)`;
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.getAttribute("data-filter");
      filterBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
      moveThumb(btn);

      if (skillsGrid) {
        skillsGrid.querySelectorAll(".skill-card").forEach((c) => {
          const show = filter === "all" || c.getAttribute("data-category") === filter;
          c.classList.toggle("is-hidden", !show);
        });
      }
    });
  });

  const initialBtn = filterBar ? filterBar.querySelector(".filter-btn.is-active") : null;
  if (initialBtn) {
    requestAnimationFrame(() => moveThumb(initialBtn));
    window.addEventListener("resize", () => {
      const cur = filterBar.querySelector(".filter-btn.is-active");
      if (cur) moveThumb(cur);
    });
  }

  /* ------------------------------------------------------------------------
     10. Render Original Certificates & Full-Resolution Lightbox Modal
     ------------------------------------------------------------------------ */
  const credentialsGrid = document.getElementById("credentialsGrid");
  const certModal = document.getElementById("certModal");
  const certModalType = document.getElementById("certModalType");
  const certModalTitle = document.getElementById("certModalTitle");
  const certModalBody = document.getElementById("certModalBody");
  const certModalClose = document.getElementById("certModalClose");

  if (credentialsGrid && Array.isArray(data.certifications)) {
    credentialsGrid.innerHTML = data.certifications
      .map((item, idx) => {
        return `
          <article class="credential-card tilt-card" data-reveal="up">
            <div class="credential-card__head">
              <span class="mono" style="color: var(--ink-3);">${item.type} · ${item.date}</span>
              <span class="credential-status">${item.badge}</span>
            </div>
            <h3>${item.title}</h3>
            <p class="credential-card__issuer">${item.issuer}</p>
            <p class="credential-card__desc">${item.description}</p>
            <div style="margin-top: auto; padding-top: 0.45rem;">
              <button type="button" class="btn-ice" data-cert-idx="${idx}">View Certificate ↗</button>
            </div>
          </article>
        `;
      })
      .join("");

    credentialsGrid.querySelectorAll("[data-cert-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = data.certifications[Number(btn.getAttribute("data-cert-idx"))];
        if (!item || !certModal) return;
        certModalType.textContent = `${item.type} · ${item.date}`;
        certModalTitle.textContent = item.title;
        certModalBody.innerHTML = `
          <img src="${item.file}" alt="${item.title} original certificate" style="width:100%;height:auto;border-radius:12px;border:1px solid rgba(14,14,14,0.1);" />
          <p style="margin:0.85rem 0 0;font-size:0.9rem;color:#3f3d38;">
            <strong>${item.issuer}</strong> — ${item.credits} (${item.credentialId})
          </p>
        `;
        certModal.hidden = false;
      });
    });
  }

  if (certModalClose && certModal) {
    certModalClose.addEventListener("click", () => (certModal.hidden = true));
    certModal.addEventListener("click", (e) => {
      if (e.target === certModal) certModal.hidden = true;
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !certModal.hidden) certModal.hidden = true;
    });
  }

  /* ------------------------------------------------------------------------
     11. Copy Email
     ------------------------------------------------------------------------ */
  const copyBtn = document.getElementById("copyEmailBtn");
  const copyLbl = document.getElementById("copyEmailLabel");
  if (copyBtn && copyLbl) {
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(copyBtn.getAttribute("data-email"));
        copyLbl.textContent = "Copied!";
        setTimeout(() => (copyLbl.textContent = "Copy Email"), 1800);
      } catch {
        copyLbl.textContent = "shaikhsaima4422@gmail.com";
      }
    });
  }

  /* ------------------------------------------------------------------------
     12. Scroll Reveal
     ------------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    revealEls.forEach((el) => obs.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }
})();
