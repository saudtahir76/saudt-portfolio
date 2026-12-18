import { createAdminController } from "./admin.js";
import { ICONS } from "./icons.js";
import { METHODOLOGY_DATA, SERVICES_DATA, TESTIMONIALS_DATA } from "./site-content.js";

const INITIAL_VISIBLE_COUNT = 12;

const state = {
  categories: [],
  caseStudies: [],
  activeCategory: "meta-ads",
  searchQuery: "",
  featuredOnly: false,
  showAllInView: false,
  isAdminRoute: false
};

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Crisp inline SVG fallback if any external live screenshot fails to load
export function buildFallbackPreviewDataUri(title, niche, platform) {
  const safeTitle = escapeHtml(String(title || "Web Experience").slice(0, 32));
  const rawMeta = `${niche || "Digital Build"}${platform ? ` · ${platform}` : ""}`
    .toUpperCase()
    .slice(0, 48);
  const safeMeta = escapeHtml(rawMeta);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" fill="none">
    <rect width="800" height="500" fill="#151311"/>
    <rect y="0" width="800" height="44" fill="#0E0D0C"/>
    <circle cx="24" cy="22" r="4.5" fill="#3A3530"/>
    <circle cx="40" cy="22" r="4.5" fill="#3A3530"/>
    <circle cx="56" cy="22" r="4.5" fill="#3A3530"/>
    <line x1="0" y1="44" x2="800" y2="44" stroke="#282420"/>
    <text x="56" y="156" font-family="monospace" font-size="13" letter-spacing="2" fill="#D8AE62">${safeMeta}</text>
    <text x="56" y="218" font-family="Georgia, serif" font-size="40" font-weight="700" fill="#F5F1E9">${safeTitle}</text>
    <rect x="56" y="264" width="148" height="38" rx="6" fill="#D8AE62"/>
    <text x="80" y="288" font-family="sans-serif" font-size="13" font-weight="700" fill="#151311">Live Platform ↗</text>
    <rect x="56" y="346" width="688" height="96" rx="10" fill="#1D1A17" stroke="#2C2824"/>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/* ==================== THEME ==================== */
function initTheme() {
  const saved = localStorage.getItem("saudt_theme");
  const initial = saved === "light" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", initial);
  updateThemeButtonIcon(initial);

  document.getElementById("theme-toggle-btn")?.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme") || "dark";
    const next = current === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("saudt_theme", next);
    updateThemeButtonIcon(next);
  });
}

function updateThemeButtonIcon(theme) {
  const btn = document.getElementById("theme-toggle-btn");
  if (btn) {
    btn.innerHTML = theme === "dark" ? ICONS.sun : ICONS.moon;
  }
}

/* ==================== STATIC SECTIONS ==================== */
function renderStaticIconsAndSections() {
  const menuBtn = document.getElementById("mobile-menu-btn");
  if (menuBtn) menuBtn.innerHTML = ICONS.menu;

  const searchIcon = document.getElementById("work-search-icon");
  if (searchIcon) searchIcon.innerHTML = ICONS.search;

  const drawerClose = document.getElementById("drawer-close-btn");
  if (drawerClose) drawerClose.innerHTML = ICONS.close;

  const prevBtn = document.getElementById("testimonial-prev-btn");
  const nextBtn = document.getElementById("testimonial-next-btn");
  if (prevBtn) prevBtn.innerHTML = ICONS.chevronLeft;
  if (nextBtn) nextBtn.innerHTML = ICONS.chevronRight;

  // Services
  const servicesGrid = document.getElementById("services-grid");
  if (servicesGrid) {
    servicesGrid.innerHTML = SERVICES_DATA.map(
      (s) => `
      <article class="service-item">
        <div class="service-top">
          <span class="service-num">${escapeHtml(s.number)}</span>
          <span class="service-icon" aria-hidden="true">${ICONS[s.icon] || ICONS.strategy}</span>
        </div>
        <h3 class="service-title">${escapeHtml(s.title)}</h3>
        <p class="service-desc">${escapeHtml(s.description)}</p>
        <div class="service-tags">
          ${s.tags.map((t) => `<span class="service-tag">${escapeHtml(t)}</span>`).join("")}
        </div>
      </article>
    `
    ).join("");
  }

  // Methodology
  const methodEl = document.getElementById("methodology-steps");
  if (methodEl) {
    methodEl.innerHTML = METHODOLOGY_DATA.map(
      (m) => `
      <div class="method-step">
        <span class="method-num">${escapeHtml(m.step)}</span>
        <div>
          <h4 class="method-title">${escapeHtml(m.title)}</h4>
          <p class="method-detail">${escapeHtml(m.detail)}</p>
        </div>
      </div>
    `
    ).join("");
  }

  // Testimonials
  const rail = document.getElementById("testimonials-rail");
  if (rail) {
    rail.innerHTML = TESTIMONIALS_DATA.map(
      (t) => `
      <blockquote class="testimonial-card">
        <p class="testimonial-quote">&ldquo;${escapeHtml(t.quote)}&rdquo;</p>
        <footer class="testimonial-author-block">
          <div class="testimonial-author">${escapeHtml(t.author)}</div>
          <div class="testimonial-company">${escapeHtml(t.company)} · ${escapeHtml(t.context)}</div>
        </footer>
      </blockquote>
    `
    ).join("");

    prevBtn?.addEventListener("click", () => {
      rail.scrollBy({ left: -380, behavior: "smooth" });
    });
    nextBtn?.addEventListener("click", () => {
      rail.scrollBy({ left: 380, behavior: "smooth" });
    });
  }
}

/* ==================== PORTFOLIO RENDERING ==================== */
function getCategoryMap() {
  return new Map(state.categories.map((c) => [c.id, c]));
}

function getFilteredCaseStudies() {
  const q = state.searchQuery.trim().toLowerCase();
  return state.caseStudies.filter((cs) => {
    if (state.activeCategory !== "all" && cs.category !== state.activeCategory) return false;
    if (state.featuredOnly && !cs.featured) return false;
    if (!q) return true;
    return (
      cs.title.toLowerCase().includes(q) ||
      cs.niche.toLowerCase().includes(q) ||
      (cs.platform || "").toLowerCase().includes(q) ||
      (cs.summary || "").toLowerCase().includes(q) ||
      (cs.badge || "").toLowerCase().includes(q)
    );
  });
}

function renderCategoryTabs() {
  const tabsEl = document.getElementById("category-tabs");
  if (!tabsEl) return;

  const heroCount = document.getElementById("hero-case-count");
  if (heroCount) heroCount.textContent = String(state.caseStudies.length);

  const buttonsHtml = [
    `<button
      type="button"
      role="tab"
      aria-selected="${state.activeCategory === "all"}"
      class="category-tab ${state.activeCategory === "all" ? "is-active" : ""}"
      data-cat-id="all"
      id="tab-cat-all"
    >
      All Work <span class="tab-count">${state.caseStudies.length}</span>
    </button>`,
    ...state.categories.map((cat) => {
      const count = state.caseStudies.filter((cs) => cs.category === cat.id).length;
      const isActive = state.activeCategory === cat.id;
      return `<button
        type="button"
        role="tab"
        aria-selected="${isActive}"
        class="category-tab ${isActive ? "is-active" : ""}"
        data-cat-id="${escapeHtml(cat.id)}"
        id="tab-cat-${escapeHtml(cat.id)}"
      >
        ${escapeHtml(cat.name)} <span class="tab-count">${count}</span>
      </button>`;
    })
  ].join("");

  tabsEl.innerHTML = buttonsHtml;

  tabsEl.querySelectorAll("[data-cat-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.activeCategory = btn.dataset.catId;
      state.showAllInView = false;
      renderCategoryTabs();
      renderCaseStudiesGrid();
    });
  });
}

function renderCaseCard(cs, categoryObj) {
  const template = categoryObj?.template || "ads";
  const showMedia = Boolean(cs.imageUrl) || template === "web";
  const imgSrc =
    cs.imageUrl || buildFallbackPreviewDataUri(cs.title, cs.niche, cs.platform);

  const metricsSlice = (cs.metrics || []).slice(0, 4);

  return `
    <article
      class="case-card"
      tabindex="0"
      role="button"
      aria-label="Inspect case study: ${escapeHtml(cs.title)}"
      data-case-id="${escapeHtml(cs.id)}"
    >
      ${
        showMedia
          ? `<div class="case-card-media">
              <img
                src="${escapeHtml(imgSrc)}"
                alt="${escapeHtml(cs.title)} preview"
                loading="lazy"
                data-fallback-title="${escapeHtml(cs.title)}"
                data-fallback-niche="${escapeHtml(cs.niche)}"
                data-fallback-platform="${escapeHtml(cs.platform)}"
              />
            </div>`
          : ""
      }
      <div class="case-card-body">
        <div class="case-card-meta-top">
          <span class="case-niche">${escapeHtml(cs.niche)}</span>
          ${cs.badge ? `<span class="case-badge">${escapeHtml(cs.badge)}</span>` : ""}
        </div>

        <h3 class="case-title">${escapeHtml(cs.title)}</h3>

        ${
          cs.platform || cs.duration
            ? `<div class="case-submeta">
                ${cs.platform ? `<span>${escapeHtml(cs.platform)}</span>` : ""}
                ${cs.platform && cs.duration ? `<span aria-hidden="true">·</span>` : ""}
                ${cs.duration ? `<span>${escapeHtml(cs.duration)}</span>` : ""}
              </div>`
            : ""
        }

        ${cs.summary ? `<p class="case-summary">${escapeHtml(cs.summary)}</p>` : ""}

        ${
          metricsSlice.length > 0 && template !== "web"
            ? `<div class="case-kpi-matrix">
                ${metricsSlice
                  .map(
                    (m) => `
                  <div class="kpi-cell">
                    <span class="kpi-label">${escapeHtml(m.label)}</span>
                    <span class="kpi-value">${escapeHtml(m.value)}</span>
                  </div>
                `
                  )
                  .join("")}
              </div>`
            : ""
        }

        <div class="case-card-footer ${metricsSlice.length > 0 && template !== "web" ? "case-card-MatrixFooter" : ""}">
          <span class="inspect-cue">Case Study Breakdown ${ICONS.arrowRight}</span>
          ${
            cs.liveUrl
              ? `<a
                  href="${escapeHtml(cs.liveUrl)}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="external-project-link"
                  data-stop-drawer="true"
                >Live ${ICONS.arrowUpRight}</a>`
              : ""
          }
        </div>
      </div>
    </article>
  `;
}

function renderCaseStudiesGrid() {
  const grid = document.getElementById("case-studies-grid");
  const descEl = document.getElementById("category-description-text");
  const counterEl = document.getElementById("results-counter-text");
  const paginationEl = document.getElementById("work-pagination");
  if (!grid) return;

  const catMap = getCategoryMap();
  const activeCatObj = catMap.get(state.activeCategory);

  if (descEl) {
    descEl.textContent =
      state.activeCategory === "all"
        ? "Showing verified engagements across paid acquisition, organic social growth, and conversion-focused web development."
        : activeCatObj?.description || "";
  }

  const filtered = getFilteredCaseStudies();
  const visible =
    state.showAllInView || filtered.length <= INITIAL_VISIBLE_COUNT
      ? filtered
      : filtered.slice(0, INITIAL_VISIBLE_COUNT);

  if (counterEl) {
    counterEl.textContent = `Showing ${visible.length} of ${filtered.length} ${
      filtered.length === 1 ? "engagement" : "engagements"
    }`;
  }

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="empty-cases-state">
        <p style="margin:0 0 12px;font-weight:600;color:var(--text-primary);">No matching case studies</p>
        <p style="margin:0 0 18px;font-size:0.9rem;">Try clearing your search filter or switching categories.</p>
        <button type="button" class="secondary-btn" id="reset-filters-btn">Reset Filters</button>
      </div>
    `;
    document.getElementById("reset-filters-btn")?.addEventListener("click", () => {
      state.searchQuery = "";
      state.featuredOnly = false;
      const inp = document.getElementById("case-search-input");
      if (inp) inp.value = "";
      document.getElementById("featured-only-toggle")?.setAttribute("aria-pressed", "false");
      renderCaseStudiesGrid();
    });
    if (paginationEl) paginationEl.innerHTML = "";
    return;
  }

  grid.innerHTML = visible.map((cs) => renderCaseCard(cs, catMap.get(cs.category))).join("");

  // Attach automatic SVG fallback on any external screenshot error
  grid.querySelectorAll("img[data-fallback-title]").forEach((img) => {
    img.addEventListener(
      "error",
      () => {
        img.src = buildFallbackPreviewDataUri(
          img.dataset.fallbackTitle,
          img.dataset.fallbackNiche,
          img.dataset.fallbackPlatform
        );
      },
      { once: true }
    );
  });

  // Prevent external link clicks from opening drawer
  grid.querySelectorAll("[data-stop-drawer]").forEach((link) => {
    link.addEventListener("click", (e) => e.stopPropagation());
  });

  // Open deep-dive drawer on card click / Enter
  grid.querySelectorAll(".case-card").forEach((card) => {
    const open = () => openCaseDrawer(card.dataset.caseId);
    card.addEventListener("click", open);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        open();
      }
    });
  });

  if (paginationEl) {
    if (filtered.length > INITIAL_VISIBLE_COUNT && !state.showAllInView) {
      paginationEl.innerHTML = `
        <button type="button" class="secondary-btn" id="show-all-cases-btn">
          View All ${filtered.length} Engagements in This View
        </button>
      `;
      document.getElementById("show-all-cases-btn")?.addEventListener("click", () => {
        state.showAllInView = true;
        renderCaseStudiesGrid();
      });
    } else {
      paginationEl.innerHTML = "";
    }
  }
}

/* ==================== CASE STUDY DEEP-DIVE DRAWER ==================== */
function openCaseDrawer(caseId) {
  const cs = state.caseStudies.find((item) => item.id === caseId);
  if (!cs) return;

  const catObj = getCategoryMap().get(cs.category);
  const backdrop = document.getElementById("case-drawer-backdrop");
  const tagEl = document.getElementById("drawer-category-tag");
  const bodyEl = document.getElementById("drawer-body");

  tagEl.textContent = `${catObj?.name || cs.category} · ${cs.niche}`;

  bodyEl.innerHTML = `
    ${
      cs.imageUrl
        ? `<div class="drawer-preview">
            <img src="${escapeHtml(cs.imageUrl)}" alt="${escapeHtml(cs.title)} screenshot" id="drawer-preview-img" />
          </div>`
        : ""
    }

    <div class="drawer-title-row">
      <h3 class="drawer-title" id="drawer-case-title">${escapeHtml(cs.title)}</h3>
      ${cs.badge ? `<span class="case-badge">${escapeHtml(cs.badge)}</span>` : ""}
    </div>

    <div class="drawer-meta-pills">
      ${cs.platform ? `<span>Platform: <strong>${escapeHtml(cs.platform)}</strong></span>` : ""}
      ${cs.duration ? `<span>Duration: <strong>${escapeHtml(cs.duration)}</strong></span>` : ""}
    </div>

    ${cs.summary ? `<p class="drawer-summary">${escapeHtml(cs.summary)}</p>` : ""}

    ${
      cs.metrics?.length > 0
        ? `<div class="drawer-kpis">
            ${cs.metrics
              .map(
                (m) => `
              <div class="drawer-kpi-item">
                <span>${escapeHtml(m.label)}</span>
                <strong>${escapeHtml(m.value)}</strong>
              </div>
            `
              )
              .join("")}
          </div>`
        : ""
    }

    ${
      cs.challenge
        ? `<div class="drawer-narrative-section">
            <h4>01 / The Challenge</h4>
            <p>${escapeHtml(cs.challenge)}</p>
          </div>`
        : ""
    }

    ${
      cs.strategy
        ? `<div class="drawer-narrative-section">
            <h4>02 / Strategy &amp; Execution</h4>
            <p>${escapeHtml(cs.strategy)}</p>
          </div>`
        : ""
    }

    ${
      cs.outcome
        ? `<div class="drawer-narrative-section">
            <h4>03 / Measurable Outcome</h4>
            <p>${escapeHtml(cs.outcome)}</p>
          </div>`
        : ""
    }

    <div class="drawer-actions">
      <button type="button" class="primary-btn" id="drawer-inquire-btn">
        Discuss Similar Results ${ICONS.arrowRight}
      </button>
      ${
        cs.liveUrl
          ? `<a
              href="${escapeHtml(cs.liveUrl)}"
              target="_blank"
              rel="noopener noreferrer"
              class="secondary-btn"
            >Visit Live Project ${ICONS.arrowUpRight}</a>`
          : ""
      }
    </div>
  `;

  const previewImg = document.getElementById("drawer-preview-img");
  if (previewImg) {
    previewImg.addEventListener(
      "error",
      () => {
        previewImg.src = buildFallbackPreviewDataUri(cs.title, cs.niche, cs.platform);
      },
      { once: true }
    );
  }

  document.getElementById("drawer-inquire-btn")?.addEventListener("click", () => {
    closeCaseDrawer();
    const msgInput = document.getElementById("inquiry-message");
    if (msgInput && !msgInput.value.trim()) {
      msgInput.value = `Hi Saud, I reviewed your ${cs.title} (${catObj?.name || cs.niche}) case study and would love to discuss achieving similar results for our brand.`;
    }
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
    setTimeout(() => document.getElementById("inquiry-name")?.focus(), 450);
  });

  backdrop.hidden = false;
  document.body.style.overflow = "hidden";
}

function closeCaseDrawer() {
  const backdrop = document.getElementById("case-drawer-backdrop");
  if (backdrop) backdrop.hidden = true;
  document.body.style.overflow = "";
}

/* ==================== DATA LOADING & ROUTING ==================== */
async function loadPortfolioData() {
  const res = await fetch("/api/portfolio");
  if (!res.ok) throw new Error("Failed to fetch portfolio data");
  const data = await res.json();
  state.categories = data.categories || [];
  state.caseStudies = data.caseStudies || [];
  if (
    state.activeCategory !== "all" &&
    !state.categories.some((c) => c.id === state.activeCategory)
  ) {
    state.activeCategory = state.categories[0]?.id || "all";
  }
  renderCategoryTabs();
  renderCaseStudiesGrid();
}

const adminController = createAdminController({
  getState: () => state,
  onPortfolioChanged: async () => {
    await loadPortfolioData();
    adminController.refreshIfVisible();
  },
  onExitAdmin: () => {
    navigateToPublic();
  }
});

function navigateToAdmin() {
  state.isAdminRoute = true;
  if (window.location.pathname !== "/admin") {
    window.history.pushState({}, "", "/admin");
  }
  document.getElementById("portfolio-view").hidden = true;
  document.getElementById("admin-view").hidden = false;
  window.scrollTo({ top: 0, behavior: "instant" });
  adminController.open();
}

function navigateToPublic(targetHash = "") {
  state.isAdminRoute = false;
  if (window.location.pathname.startsWith("/admin")) {
    window.history.pushState({}, "", "/" + (targetHash || ""));
  }
  document.getElementById("admin-view").hidden = true;
  document.getElementById("portfolio-view").hidden = false;
  if (targetHash) {
    const el = document.querySelector(targetHash);
    el?.scrollIntoView({ behavior: "smooth" });
  }
}

/* ==================== WIRE INTERACTIONS ==================== */
function wireGlobalInteractions() {
  // Mobile nav
  const mobileBtn = document.getElementById("mobile-menu-btn");
  const primaryNav = document.getElementById("primary-nav");
  mobileBtn?.addEventListener("click", () => {
    const isOpen = primaryNav.classList.toggle("is-open");
    mobileBtn.setAttribute("aria-expanded", String(isOpen));
    mobileBtn.innerHTML = isOpen ? ICONS.close : ICONS.menu;
  });

  primaryNav?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", (e) => {
      primaryNav.classList.remove("is-open");
      mobileBtn?.setAttribute("aria-expanded", "false");
      if (mobileBtn) mobileBtn.innerHTML = ICONS.menu;
      if (state.isAdminRoute) {
        e.preventDefault();
        navigateToPublic(link.getAttribute("href"));
      }
    });
  });

  document.getElementById("nav-brand-link")?.addEventListener("click", (e) => {
    if (state.isAdminRoute) {
      e.preventDefault();
      navigateToPublic("#home");
    }
  });

  // Admin route triggers
  document.getElementById("header-admin-btn")?.addEventListener("click", () => {
    if (state.isAdminRoute) navigateToPublic();
    else navigateToAdmin();
  });
  document.getElementById("footer-admin-btn")?.addEventListener("click", () => navigateToAdmin());

  window.addEventListener("popstate", () => {
    if (window.location.pathname.startsWith("/admin") || window.location.hash === "#admin") {
      navigateToAdmin();
    } else {
      navigateToPublic();
    }
  });

  // Footer discipline jump links
  document.querySelectorAll("[data-jump-category]").forEach((link) => {
    link.addEventListener("click", (e) => {
      const catId = link.dataset.jumpCategory;
      if (state.isAdminRoute) {
        e.preventDefault();
        navigateToPublic("#work");
      }
      if (state.categories.some((c) => c.id === catId)) {
        state.activeCategory = catId;
        state.showAllInView = false;
        renderCategoryTabs();
        renderCaseStudiesGrid();
      }
    });
  });

  // Search & Featured filter
  document.getElementById("case-search-input")?.addEventListener("input", (e) => {
    state.searchQuery = e.target.value;
    state.showAllInView = false;
    renderCaseStudiesGrid();
  });

  const featuredBtn = document.getElementById("featured-only-toggle");
  featuredBtn?.addEventListener("click", () => {
    state.featuredOnly = !state.featuredOnly;
    state.showAllInView = false;
    featuredBtn.setAttribute("aria-pressed", String(state.featuredOnly));
    renderCaseStudiesGrid();
  });

  // Drawer close
  document.getElementById("drawer-close-btn")?.addEventListener("click", closeCaseDrawer);
  document.getElementById("case-drawer-backdrop")?.addEventListener("click", (e) => {
    if (e.target.id === "case-drawer-backdrop") closeCaseDrawer();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeCaseDrawer();
  });

  // Inquiry Form submission
  const inquiryForm = document.getElementById("inquiry-form");
  inquiryForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const submitBtn = document.getElementById("inquiry-submit-btn");
    const statusEl = document.getElementById("inquiry-form-status");
    submitBtn.disabled = true;
    statusEl.className = "form-status";
    statusEl.textContent = "Sending project brief...";

    const payload = {
      name: document.getElementById("inquiry-name").value.trim(),
      email: document.getElementById("inquiry-email").value.trim(),
      company: document.getElementById("inquiry-company").value.trim(),
      service: document.getElementById("inquiry-service").value,
      budget: document.getElementById("inquiry-budget").value,
      message: document.getElementById("inquiry-message").value.trim(),
      website_hp: document.getElementById("inquiry-hp").value
    };

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Unable to submit brief.");

      inquiryForm.reset();
      statusEl.className = "form-status is-success";
      statusEl.textContent = "Brief received — Saud will reply within 24 hours.";
    } catch (err) {
      statusEl.className = "form-status is-error";
      statusEl.textContent = err.message;
    } finally {
      submitBtn.disabled = false;
    }
  });
}

/* ==================== BOOTSTRAP ==================== */
async function init() {
  initTheme();
  renderStaticIconsAndSections();
  wireGlobalInteractions();

  try {
    await loadPortfolioData();
  } catch (err) {
    console.error("Failed to load portfolio data:", err);
  }

  if (window.location.pathname.startsWith("/admin") || window.location.hash === "#admin") {
    navigateToAdmin();
  }
}

init();
