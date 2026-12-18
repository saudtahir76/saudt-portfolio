import { ICONS } from "./icons.js";

const TOKEN_STORAGE_KEY = "saudt_admin_token";

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const TEMPLATE_METRIC_PRESETS = {
  ads: [
    { label: "Ad Spend", value: "" },
    { label: "Impressions", value: "" },
    { label: "Conversions", value: "" },
    { label: "Cost / Conv.", value: "" }
  ],
  social: [
    { label: "Audience Growth", value: "" },
    { label: "Monthly Reach", value: "" },
    { label: "Engagement Rate", value: "" },
    { label: "Lead Inquiries", value: "" }
  ],
  web: [
    { label: "Platform", value: "" },
    { label: "Primary Focus", value: "" }
  ]
};

export function createAdminController({ getState, onPortfolioChanged, onExitAdmin }) {
  const mount = document.getElementById("admin-mount");
  const modalBackdrop = document.getElementById("admin-modal-backdrop");
  const modalContent = document.getElementById("admin-modal-content");

  let token = localStorage.getItem(TOKEN_STORAGE_KEY) || "";
  let sessionInfo = null;
  let activeSubTab = "cases"; // cases | categories | inquiries | settings
  let filterCat = "all";
  let searchQuery = "";
  let inquiries = [];
  let flashMessage = "";

  async function apiFetch(path, options = {}) {
    const headers = {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {})
    };
    const res = await fetch(path, { ...options, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      if (res.status === 401) {
        token = "";
        sessionInfo = null;
        localStorage.removeItem(TOKEN_STORAGE_KEY);
      }
      throw new Error(data.error || `Request failed (${res.status})`);
    }
    return data;
  }

  async function checkSession() {
    if (!token) {
      sessionInfo = null;
      return false;
    }
    try {
      sessionInfo = await apiFetch("/api/auth/session");
      return Boolean(sessionInfo?.authenticated);
    } catch {
      sessionInfo = null;
      return false;
    }
  }

  function closeModal() {
    modalBackdrop.hidden = true;
    modalContent.innerHTML = "";
  }

  modalBackdrop.addEventListener("click", (e) => {
    if (e.target === modalBackdrop) closeModal();
  });

  function setFlash(msg) {
    flashMessage = msg;
    renderDashboard();
    if (msg) {
      setTimeout(() => {
        if (flashMessage === msg) {
          flashMessage = "";
          const el = document.getElementById("admin-flash-banner");
          if (el) el.remove();
        }
      }, 4200);
    }
  }

  function renderLogin(errorMsg = "") {
    mount.innerHTML = `
      <div class="admin-login-box">
        <div class="eyebrow-line">
          <span class="eyebrow-rule"></span>
          <span>PORTFOLIO CMS BACKEND</span>
        </div>
        <h1>Sign in to Admin Studio</h1>
        <p>Add, edit, feature, or remove case studies across all categories and review incoming project inquiries.</p>
        <form id="admin-login-form" class="inquiry-form">
          <div class="field-group">
            <label for="admin-password-input">Admin Password</label>
            <input
              type="password"
              id="admin-password-input"
              required
              autocomplete="current-password"
              placeholder="Enter admin password"
            />
          </div>
          ${
            errorMsg
              ? `<p class="form-status is-error" id="admin-login-error">${escapeHtml(errorMsg)}</p>`
              : ""
          }
          <div class="form-footer">
            <button type="submit" class="primary-btn" id="admin-login-submit">
              ${ICONS.lock}<span>Unlock Studio</span>
            </button>
            <button type="button" class="ghost-btn" id="admin-back-public-btn">
              ← Back to Portfolio
            </button>
          </div>
        </form>
      </div>
    `;

    document.getElementById("admin-back-public-btn")?.addEventListener("click", () => {
      onExitAdmin();
    });

    document.getElementById("admin-login-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const input = document.getElementById("admin-password-input");
      const btn = document.getElementById("admin-login-submit");
      btn.disabled = true;
      try {
        const res = await apiFetch("/api/auth/login", {
          method: "POST",
          body: JSON.stringify({ password: input.value })
        });
        token = res.token;
        localStorage.setItem(TOKEN_STORAGE_KEY, token);
        await checkSession();
        await loadInquiriesQuietly();
        renderDashboard();
      } catch (err) {
        renderLogin(err.message);
      }
    });
  }

  async function loadInquiriesQuietly() {
    try {
      const res = await apiFetch("/api/inquiries");
      inquiries = res.inquiries || [];
    } catch {
      inquiries = [];
    }
  }

  function openCaseStudyModal(existing = null) {
    const { categories } = getState();
    const defaultCatId =
      existing?.category || (filterCat !== "all" ? filterCat : categories[0]?.id || "meta-ads");
    const selectedCat = categories.find((c) => c.id === defaultCatId) || categories[0];
    const initialMetrics =
      existing?.metrics?.length > 0
        ? existing.metrics.map((m) => ({ ...m }))
        : (TEMPLATE_METRIC_PRESETS[selectedCat?.template || "ads"] || TEMPLATE_METRIC_PRESETS.ads).map(
            (m) => ({ ...m })
          );

    modalBackdrop.hidden = false;
    modalContent.innerHTML = `
      <div class="modal-header">
        <h2 id="admin-modal-title">${existing ? `Edit Case Study — ${escapeHtml(existing.title)}` : "Add New Case Study"}</h2>
        <button type="button" class="icon-btn" id="admin-modal-close" aria-label="Close modal">${ICONS.close}</button>
      </div>

      <form id="case-editor-form" class="inquiry-form">
        <div class="form-row-2">
          <div class="field-group">
            <label for="cs-category">Category *</label>
            <select id="cs-category" name="category" required>
              ${categories
                .map(
                  (cat) =>
                    `<option value="${escapeHtml(cat.id)}" ${
                      cat.id === defaultCatId ? "selected" : ""
                    }>${escapeHtml(cat.name)}</option>`
                )
                .join("")}
            </select>
          </div>
          <div class="field-group">
            <label for="cs-title">Client / Project Name *</label>
            <input type="text" id="cs-title" required value="${escapeHtml(existing?.title || "")}" placeholder="e.g. Lumina Beauty" />
          </div>
        </div>

        <div class="form-row-2">
          <div class="field-group">
            <label for="cs-niche">Industry / Niche *</label>
            <input type="text" id="cs-niche" required value="${escapeHtml(existing?.niche || "")}" placeholder="e.g. Cosmetics & DTC, Clothing Store, SaaS" />
          </div>
          <div class="field-group">
            <label for="cs-badge">Headline Badge / Outcome</label>
            <input type="text" id="cs-badge" value="${escapeHtml(existing?.badge || "")}" placeholder="e.g. ROAS: 8.4x, Lead Gen, Shopify, +350% Growth" />
          </div>
        </div>

        <div class="form-row-2">
          <div class="field-group">
            <label for="cs-platform">Platform / Stack</label>
            <input type="text" id="cs-platform" value="${escapeHtml(existing?.platform || "")}" placeholder="e.g. Meta & Google Ads, Shopify, WordPress, GHL" />
          </div>
          <div class="field-group">
            <label for="cs-duration">Duration / Scope</label>
            <input type="text" id="cs-duration" value="${escapeHtml(existing?.duration || "")}" placeholder="e.g. 12 Months, Ongoing Retainer, Storefront Build" />
          </div>
        </div>

        <div class="field-group">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
            <label>Key Performance Metrics (up to 6)</label>
            <button type="button" class="ghost-btn" id="add-metric-row-btn" style="padding:5px 10px;font-size:0.78rem;">
              ${ICONS.plus}<span>Add Metric</span>
            </button>
          </div>
          <div class="metrics-editor-list" id="metrics-editor-list"></div>
        </div>

        <div class="form-row-2">
          <div class="field-group">
            <label for="cs-live-url">Live Website / Profile URL (Optional)</label>
            <input type="url" id="cs-live-url" value="${escapeHtml(existing?.liveUrl || "")}" placeholder="https://clientdomain.com" />
          </div>
          <div class="field-group">
            <label for="cs-image-url">Visual Thumbnail / Screenshot URL (Optional)</label>
            <input type="text" id="cs-image-url" value="${escapeHtml(existing?.imageUrl || "")}" placeholder="/images/... or https://..." />
          </div>
        </div>

        <div class="upload-row">
          <label class="file-upload-label" for="cs-image-file">
            ${ICONS.upload}<span>Upload Screenshot Image</span>
          </label>
          <input type="file" id="cs-image-file" accept="image/*" class="sr-only" />
          <button type="button" class="ghost-btn" id="cs-auto-mshot-btn" style="padding:8px 12px;font-size:0.8rem;">
            Generate Preview URL from Live Site
          </button>
          <span id="cs-upload-status" class="results-counter"></span>
        </div>

        <div class="field-group">
          <label for="cs-summary">Executive Summary</label>
          <textarea id="cs-summary" rows="2" placeholder="1–2 sentence overview displayed on the card and detail drawer...">${escapeHtml(
            existing?.summary || ""
          )}</textarea>
        </div>

        <div class="field-group">
          <label for="cs-challenge">01 / The Challenge</label>
          <textarea id="cs-challenge" rows="2" placeholder="What growth bottleneck or problem did the client face?">${escapeHtml(
            existing?.challenge || ""
          )}</textarea>
        </div>

        <div class="field-group">
          <label for="cs-strategy">02 / Strategy &amp; Execution</label>
          <textarea id="cs-strategy" rows="2" placeholder="Campaign structure, creative testing, CAPI tracking, or UX/CRO build details...">${escapeHtml(
            existing?.strategy || ""
          )}</textarea>
        </div>

        <div class="field-group">
          <label for="cs-outcome">03 / Measurable Outcome</label>
          <textarea id="cs-outcome" rows="2" placeholder="Commercial results achieved...">${escapeHtml(
            existing?.outcome || ""
          )}</textarea>
        </div>

        <label style="display:inline-flex;align-items:center;gap:9px;font-size:0.88rem;cursor:pointer;">
          <input type="checkbox" id="cs-featured" ${existing?.featured ? "checked" : ""} />
          <span>Mark as <strong>Featured Case Study</strong></span>
        </label>

        <div class="form-footer">
          <button type="submit" class="primary-btn" id="cs-save-btn">
            ${existing ? "Save Changes" : "Publish Case Study"}
          </button>
          <span class="form-status" id="cs-editor-error"></span>
        </div>
      </form>
    `;

    const metricsListEl = document.getElementById("metrics-editor-list");
    let metricRows = initialMetrics;

    function renderMetricInputs() {
      metricsListEl.innerHTML = metricRows
        .map(
          (row, idx) => `
          <div class="metric-edit-row" data-idx="${idx}">
            <input type="text" class="metric-label-input" data-idx="${idx}" placeholder="Metric Label (e.g. Ad Spend)" value="${escapeHtml(
              row.label
            )}" />
            <input type="text" class="metric-value-input" data-idx="${idx}" placeholder="Value (e.g. $34,500)" value="${escapeHtml(
              row.value
            )}" />
            <button type="button" class="icon-btn remove-metric-btn" data-idx="${idx}" aria-label="Remove metric">${
              ICONS.trash
            }</button>
          </div>
        `
        )
        .join("");

      metricsListEl.querySelectorAll(".metric-label-input").forEach((inp) => {
        inp.addEventListener("input", (e) => {
          metricRows[Number(e.target.dataset.idx)].label = e.target.value;
        });
      });
      metricsListEl.querySelectorAll(".metric-value-input").forEach((inp) => {
        inp.addEventListener("input", (e) => {
          metricRows[Number(e.target.dataset.idx)].value = e.target.value;
        });
      });
      metricsListEl.querySelectorAll(".remove-metric-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          metricRows.splice(Number(btn.dataset.idx), 1);
          renderMetricInputs();
        });
      });
    }

    renderMetricInputs();

    // If creating a new case study and user switches category before typing metrics, load preset labels
    document.getElementById("cs-category")?.addEventListener("change", (e) => {
      if (existing) return;
      const allEmpty = metricRows.every((m) => !m.value.trim());
      if (allEmpty) {
        const cat = categories.find((c) => c.id === e.target.value);
        metricRows = (
          TEMPLATE_METRIC_PRESETS[cat?.template || "ads"] || TEMPLATE_METRIC_PRESETS.ads
        ).map((m) => ({ ...m }));
        renderMetricInputs();
      }
    });

    document.getElementById("add-metric-row-btn")?.addEventListener("click", () => {
      if (metricRows.length >= 6) return;
      metricRows.push({ label: "", value: "" });
      renderMetricInputs();
    });

    document.getElementById("admin-modal-close")?.addEventListener("click", closeModal);

    // Auto generate WordPress mshots URL from live site URL
    document.getElementById("cs-auto-mshot-btn")?.addEventListener("click", () => {
      const liveVal = document.getElementById("cs-live-url").value.trim();
      if (!liveVal) {
        document.getElementById("cs-upload-status").textContent = "Enter a Live Website URL first.";
        return;
      }
      document.getElementById("cs-image-url").value = `https://s.wordpress.com/mshots/v1/${encodeURIComponent(
        liveVal
      )}?w=800&h=600`;
      document.getElementById("cs-upload-status").textContent = "Live preview URL populated.";
    });

    // Direct image upload to Netlify Blobs / local backend
    document.getElementById("cs-image-file")?.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const statusEl = document.getElementById("cs-upload-status");
      statusEl.textContent = "Uploading image...";
      try {
        const dataBase64 = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () => reject(new Error("Failed to read file"));
          reader.readAsDataURL(file);
        });
        const uploaded = await apiFetch("/api/upload", {
          method: "POST",
          body: JSON.stringify({
            filename: file.name,
            contentType: file.type || "image/jpeg",
            dataBase64
          })
        });
        document.getElementById("cs-image-url").value = uploaded.url;
        statusEl.textContent = "Uploaded ✓";
      } catch (err) {
        statusEl.textContent = `Upload failed: ${err.message}`;
      }
    });

    document.getElementById("case-editor-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const saveBtn = document.getElementById("cs-save-btn");
      const errEl = document.getElementById("cs-editor-error");
      saveBtn.disabled = true;
      errEl.textContent = "";

      const payload = {
        category: document.getElementById("cs-category").value,
        title: document.getElementById("cs-title").value.trim(),
        niche: document.getElementById("cs-niche").value.trim(),
        badge: document.getElementById("cs-badge").value.trim(),
        platform: document.getElementById("cs-platform").value.trim(),
        duration: document.getElementById("cs-duration").value.trim(),
        liveUrl: document.getElementById("cs-live-url").value.trim(),
        imageUrl: document.getElementById("cs-image-url").value.trim(),
        summary: document.getElementById("cs-summary").value.trim(),
        challenge: document.getElementById("cs-challenge").value.trim(),
        strategy: document.getElementById("cs-strategy").value.trim(),
        outcome: document.getElementById("cs-outcome").value.trim(),
        featured: document.getElementById("cs-featured").checked,
        metrics: metricRows.filter((m) => m.label.trim() && m.value.trim())
      };

      try {
        if (existing) {
          await apiFetch(`/api/case-studies/${encodeURIComponent(existing.id)}`, {
            method: "PUT",
            body: JSON.stringify(payload)
          });
        } else {
          await apiFetch("/api/case-studies", {
            method: "POST",
            body: JSON.stringify(payload)
          });
        }
        closeModal();
        await onPortfolioChanged();
        setFlash(
          existing
            ? `Updated "${payload.title}"`
            : `Added "${payload.title}" to portfolio`
        );
      } catch (err) {
        errEl.className = "form-status is-error";
        errEl.textContent = err.message;
        saveBtn.disabled = false;
      }
    });
  }

  function openCategoryModal(existing = null) {
    modalBackdrop.hidden = false;
    modalContent.innerHTML = `
      <div class="modal-header">
        <h2 id="admin-modal-title">${existing ? `Edit Category — ${escapeHtml(existing.name)}` : "Create New Category"}</h2>
        <button type="button" class="icon-btn" id="admin-modal-close" aria-label="Close modal">${ICONS.close}</button>
      </div>
      <form id="category-editor-form" class="inquiry-form">
        <div class="form-row-2">
          <div class="field-group">
            <label for="cat-name">Category Name *</label>
            <input type="text" id="cat-name" required value="${escapeHtml(existing?.name || "")}" placeholder="e.g. LinkedIn Ads, SEO & Content" />
          </div>
          <div class="field-group">
            <label for="cat-template">Card Layout Style *</label>
            <select id="cat-template">
              <option value="ads" ${existing?.template === "ads" ? "selected" : ""}>Paid Ads / KPI Matrix</option>
              <option value="social" ${existing?.template === "social" ? "selected" : ""}>Social Growth &amp; Profile Link</option>
              <option value="web" ${existing?.template === "web" ? "selected" : ""}>Visual Preview / Web Showcase</option>
            </select>
          </div>
        </div>
        <div class="field-group">
          <label for="cat-desc">Category Subtitle / Description</label>
          <textarea id="cat-desc" rows="3" placeholder="Displayed beneath the category tabs when visitors select this category...">${escapeHtml(
            existing?.description || ""
          )}</textarea>
        </div>
        <div class="form-footer">
          <button type="submit" class="primary-btn" id="cat-save-btn">
            ${existing ? "Update Category" : "Create Category"}
          </button>
          <span class="form-status" id="cat-editor-error"></span>
        </div>
      </form>
    `;

    document.getElementById("admin-modal-close")?.addEventListener("click", closeModal);
    document.getElementById("category-editor-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const errEl = document.getElementById("cat-editor-error");
      const payload = {
        name: document.getElementById("cat-name").value.trim(),
        template: document.getElementById("cat-template").value,
        description: document.getElementById("cat-desc").value.trim()
      };
      try {
        if (existing) {
          await apiFetch(`/api/categories/${encodeURIComponent(existing.id)}`, {
            method: "PUT",
            body: JSON.stringify(payload)
          });
        } else {
          await apiFetch("/api/categories", {
            method: "POST",
            body: JSON.stringify(payload)
          });
        }
        closeModal();
        await onPortfolioChanged();
        setFlash(existing ? `Updated category "${payload.name}"` : `Created category "${payload.name}"`);
      } catch (err) {
        errEl.className = "form-status is-error";
        errEl.textContent = err.message;
      }
    });
  }

  function renderCasesTab() {
    const { categories, caseStudies } = getState();
    const catMap = new Map(categories.map((c) => [c.id, c]));
    const q = searchQuery.trim().toLowerCase();

    const filtered = caseStudies.filter((cs) => {
      if (filterCat !== "all" && cs.category !== filterCat) return false;
      if (!q) return true;
      return (
        cs.title.toLowerCase().includes(q) ||
        cs.niche.toLowerCase().includes(q) ||
        (cs.platform || "").toLowerCase().includes(q) ||
        (cs.badge || "").toLowerCase().includes(q)
      );
    });

    return `
      <div class="admin-toolbar">
        <div class="category-tabs">
          <button type="button" class="category-tab ${filterCat === "all" ? "is-active" : ""}" data-admin-cat="all">
            All <span class="tab-count">${caseStudies.length}</span>
          </button>
          ${categories
            .map((cat) => {
              const count = caseStudies.filter((c) => c.category === cat.id).length;
              return `<button type="button" class="category-tab ${
                filterCat === cat.id ? "is-active" : ""
              }" data-admin-cat="${escapeHtml(cat.id)}">
                ${escapeHtml(cat.name)} <span class="tab-count">${count}</span>
              </button>`;
            })
            .join("")}
        </div>

        <div class="work-filters">
          <div class="search-field-wrap">
            <span class="search-icon">${ICONS.search}</span>
            <input type="search" id="admin-search-input" class="search-input" placeholder="Filter case studies..." value="${escapeHtml(
              searchQuery
            )}" />
          </div>
          <button type="button" class="primary-btn" id="admin-new-case-btn">
            ${ICONS.plus}<span>Add Case Study</span>
          </button>
        </div>
      </div>

      <div class="admin-table-wrap">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Client / Project</th>
              <th>Category</th>
              <th>Niche &amp; Stack</th>
              <th>Badge / Key KPI</th>
              <th>Featured</th>
              <th style="text-align:right;">Actions</th>
            </tr>
          </thead>
          <tbody>
            ${
              filtered.length === 0
                ? `<tr><td colspan="6" style="text-align:center;padding:34px;color:var(--text-secondary);">No matching case studies found.</td></tr>`
                : filtered
                    .map((cs) => {
                      const cat = catMap.get(cs.category);
                      return `
                      <tr>
                        <td><strong>${escapeHtml(cs.title)}</strong></td>
                        <td><span class="admin-meta-pill">${escapeHtml(cat?.name || cs.category)}</span></td>
                        <td style="color:var(--text-secondary);">${escapeHtml(cs.niche)}${
                        cs.platform ? ` · ${escapeHtml(cs.platform)}` : ""
                      }</td>
                        <td>${cs.badge ? `<span class="case-badge">${escapeHtml(cs.badge)}</span>` : "—"}</td>
                        <td>
                          <button type="button" class="icon-btn star-btn ${
                            cs.featured ? "is-featured" : ""
                          }" data-toggle-featured="${escapeHtml(cs.id)}" title="Toggle featured status">
                            ${ICONS.star}
                          </button>
                        </td>
                        <td style="text-align:right;">
                          <div class="admin-row-actions">
                            <button type="button" class="ghost-btn" data-edit-case="${escapeHtml(cs.id)}">
                              ${ICONS.edit}<span>Edit</span>
                            </button>
                            <button type="button" class="danger-btn" data-delete-case="${escapeHtml(
                              cs.id
                            )}" data-delete-title="${escapeHtml(cs.title)}">
                              ${ICONS.trash}<span>Remove</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    `;
                    })
                    .join("")
            }
          </tbody>
        </table>
      </div>
    `;
  }

  function renderCategoriesTab() {
    const { categories, caseStudies } = getState();
    return `
      <div class="admin-toolbar">
        <p style="margin:0;color:var(--text-secondary);font-size:0.9rem;">
          Manage existing portfolio categories or create new disciplines (e.g. SEO, LinkedIn Ads, Email &amp; Retention).
        </p>
        <button type="button" class="primary-btn" id="admin-new-cat-btn">
          ${ICONS.plus}<span>New Category</span>
        </button>
      </div>
      <div class="admin-table-wrap">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Category Name</th>
              <th>Slug ID</th>
              <th>Card Layout</th>
              <th>Case Studies</th>
              <th style="text-align:right;">Actions</th>
            </tr>
          </thead>
          <tbody>
            ${categories
              .map((cat) => {
                const count = caseStudies.filter((c) => c.category === cat.id).length;
                return `
                <tr>
                  <td>
                    <strong>${escapeHtml(cat.name)}</strong>
                    <div style="font-size:0.8rem;color:var(--text-muted);max-width:46ch;">${escapeHtml(
                      cat.description || ""
                    )}</div>
                  </td>
                  <td><code>${escapeHtml(cat.id)}</code></td>
                  <td><span class="admin-meta-pill">${escapeHtml(cat.template)}</span></td>
                  <td>${count}</td>
                  <td style="text-align:right;">
                    <div class="admin-row-actions">
                      <button type="button" class="ghost-btn" data-edit-cat="${escapeHtml(cat.id)}">
                        ${ICONS.edit}<span>Edit</span>
                      </button>
                      <button type="button" class="danger-btn" data-delete-cat="${escapeHtml(
                        cat.id
                      )}" data-cat-count="${count}" data-cat-name="${escapeHtml(cat.name)}">
                        ${ICONS.trash}<span>Delete</span>
                      </button>
                    </div>
                  </td>
                </tr>
              `;
              })
              .join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderInquiriesTab() {
    return `
      <div class="admin-table-wrap">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Submitted</th>
              <th>Contact</th>
              <th>Focus &amp; Budget</th>
              <th>Project Brief</th>
              <th style="text-align:right;">Action</th>
            </tr>
          </thead>
          <tbody>
            ${
              inquiries.length === 0
                ? `<tr><td colspan="5" style="text-align:center;padding:38px;color:var(--text-secondary);">No project inquiries submitted yet. Leads from the Contact Form appear here automatically.</td></tr>`
                : inquiries
                    .map(
                      (inq) => `
                  <tr>
                    <td style="white-space:nowrap;color:var(--text-muted);font-family:'JetBrains Mono',monospace;font-size:0.78rem;">
                      ${new Date(inq.createdAt).toLocaleDateString()}
                    </td>
                    <td>
                      <strong>${escapeHtml(inq.name)}</strong><br/>
                      <a href="mailto:${escapeHtml(inq.email)}" style="color:var(--accent);font-size:0.82rem;">${escapeHtml(
                        inq.email
                      )}</a>
                      ${
                        inq.company
                          ? `<div style="font-size:0.79rem;color:var(--text-muted);">${escapeHtml(inq.company)}</div>`
                          : ""
                      }
                    </td>
                    <td>
                      <span class="admin-meta-pill">${escapeHtml(inq.service)}</span>
                      <div style="font-size:0.79rem;color:var(--text-secondary);margin-top:4px;">${escapeHtml(
                        inq.budget
                      )}</div>
                    </td>
                    <td style="max-width:380px;color:var(--text-secondary);">${escapeHtml(inq.message)}</td>
                    <td style="text-align:right;">
                      <button type="button" class="danger-btn" data-delete-inquiry="${escapeHtml(inq.id)}">
                        ${ICONS.trash}<span>Archive</span>
                      </button>
                    </td>
                  </tr>
                `
                    )
                    .join("")
            }
          </tbody>
        </table>
      </div>
    `;
  }

  function renderSettingsTab() {
    return `
      <div class="admin-cards-grid">
        <div class="admin-panel-card">
          <h3>Update Admin Password</h3>
          <p>
            Save a custom PBKDF2-SHA256 hashed admin password directly in persistent storage. You can also set
            <code>ADMIN_PASSWORD</code> in Netlify Environment Variables as a master password.
          </p>
          <form id="change-password-form" class="inquiry-form">
            <div class="field-group">
              <label for="new-admin-pass">New Password (min. 8 characters)</label>
              <input type="password" id="new-admin-pass" minlength="8" required placeholder="Enter strong password" />
            </div>
            <button type="submit" class="primary-btn">Save New Password</button>
            <p class="form-status" id="pass-change-status"></p>
          </form>
        </div>

        <div class="admin-panel-card">
          <h3>JSON Backup &amp; Restore</h3>
          <p>
            Export a full JSON snapshot of all categories, case studies, and inquiries, or restore from a saved
            backup file anytime.
          </p>
          <div style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:16px;">
            <button type="button" class="secondary-btn" id="export-backup-btn">
              Download JSON Backup
            </button>
            <label class="file-upload-label" for="import-backup-file">
              ${ICONS.upload}<span>Restore from JSON</span>
            </label>
            <input type="file" id="import-backup-file" accept="application/json,.json" class="sr-only" />
          </div>
          <hr style="border:0;border-top:1px solid var(--border-hairline);margin:18px 0;" />
          <p style="margin-bottom:12px;">Reset categories and case studies back to the initial 58 portfolio items:</p>
          <button type="button" class="danger-btn" id="reset-seed-btn">
            Reset to Original 58 Case Studies
          </button>
        </div>
      </div>
    `;
  }

  function renderDashboard() {
    const { categories, caseStudies } = getState();
    mount.innerHTML = `
      <div class="admin-header-bar">
        <div>
          <div class="eyebrow-line" style="margin-bottom:6px;">
            <span class="eyebrow-rule"></span>
            <span>SAUDT. PORTFOLIO BACKEND</span>
          </div>
          <h1>Case Study CMS Studio</h1>
        </div>
        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;">
          <span class="admin-meta-pill">Storage: ${escapeHtml(sessionInfo?.storage || "connected")}</span>
          <button type="button" class="secondary-btn" id="admin-view-site-btn">
            ← View Live Portfolio
          </button>
          <button type="button" class="ghost-btn" id="admin-logout-btn">
            Sign Out
          </button>
        </div>
      </div>

      ${
        sessionInfo?.usingDefaultPassword
          ? `<div class="admin-banner">
              <span><strong>Security Notice:</strong> You are currently using the initial setup password. Set <code>ADMIN_PASSWORD</code> in Netlify Environment Variables or set a custom password in the <strong>Security &amp; Backup</strong> tab.</span>
              <button type="button" class="ghost-btn" id="jump-security-tab-btn">Configure Password →</button>
            </div>`
          : ""
      }

      ${
        flashMessage
          ? `<div class="admin-banner" id="admin-flash-banner" style="border-color:var(--accent);">
              <span>${escapeHtml(flashMessage)}</span>
            </div>`
          : ""
      }

      <div class="admin-nav-tabs">
        <button type="button" class="category-tab ${
          activeSubTab === "cases" ? "is-active" : ""
        }" data-subtab="cases">
          Case Studies <span class="tab-count">${caseStudies.length}</span>
        </button>
        <button type="button" class="category-tab ${
          activeSubTab === "categories" ? "is-active" : ""
        }" data-subtab="categories">
          Categories <span class="tab-count">${categories.length}</span>
        </button>
        <button type="button" class="category-tab ${
          activeSubTab === "inquiries" ? "is-active" : ""
        }" data-subtab="inquiries">
          Client Inquiries <span class="tab-count">${inquiries.length}</span>
        </button>
        <button type="button" class="category-tab ${
          activeSubTab === "settings" ? "is-active" : ""
        }" data-subtab="settings">
          Security &amp; Backup
        </button>
      </div>

      <div id="admin-subtab-body">
        ${
          activeSubTab === "cases"
            ? renderCasesTab()
            : activeSubTab === "categories"
            ? renderCategoriesTab()
            : activeSubTab === "inquiries"
            ? renderInquiriesTab()
            : renderSettingsTab()
        }
      </div>
    `;

    wireDashboardEvents();
  }

  function wireDashboardEvents() {
    const { categories, caseStudies } = getState();

    document.getElementById("admin-view-site-btn")?.addEventListener("click", () => onExitAdmin());
    document.getElementById("admin-logout-btn")?.addEventListener("click", () => {
      token = "";
      sessionInfo = null;
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      renderLogin();
    });
    document.getElementById("jump-security-tab-btn")?.addEventListener("click", () => {
      activeSubTab = "settings";
      renderDashboard();
    });

    mount.querySelectorAll("[data-subtab]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        activeSubTab = btn.dataset.subtab;
        if (activeSubTab === "inquiries") await loadInquiriesQuietly();
        renderDashboard();
      });
    });

    // Cases tab events
    mount.querySelectorAll("[data-admin-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        filterCat = btn.dataset.adminCat;
        renderDashboard();
      });
    });

    const searchEl = document.getElementById("admin-search-input");
    if (searchEl) {
      searchEl.addEventListener("input", (e) => {
        searchQuery = e.target.value;
        const pos = e.target.selectionStart;
        renderDashboard();
        const nextInput = document.getElementById("admin-search-input");
        if (nextInput) {
          nextInput.focus();
          nextInput.setSelectionRange(pos, pos);
        }
      });
    }

    document.getElementById("admin-new-case-btn")?.addEventListener("click", () => openCaseStudyModal(null));

    mount.querySelectorAll("[data-edit-case]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const found = caseStudies.find((c) => c.id === btn.dataset.editCase);
        if (found) openCaseStudyModal(found);
      });
    });

    mount.querySelectorAll("[data-toggle-featured]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const found = caseStudies.find((c) => c.id === btn.dataset.toggleFeatured);
        if (!found) return;
        try {
          await apiFetch(`/api/case-studies/${encodeURIComponent(found.id)}`, {
            method: "PUT",
            body: JSON.stringify({ ...found, featured: !found.featured })
          });
          await onPortfolioChanged();
          renderDashboard();
        } catch (err) {
          setFlash(err.message);
        }
      });
    });

    mount.querySelectorAll("[data-delete-case]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.dataset.deleteCase;
        const title = btn.dataset.deleteTitle;
        if (!window.confirm(`Remove "${title}" permanently from your portfolio?`)) return;
        try {
          await apiFetch(`/api/case-studies/${encodeURIComponent(id)}`, { method: "DELETE" });
          await onPortfolioChanged();
          setFlash(`Removed "${title}"`);
        } catch (err) {
          setFlash(err.message);
        }
      });
    });

    // Categories tab events
    document.getElementById("admin-new-cat-btn")?.addEventListener("click", () => openCategoryModal(null));

    mount.querySelectorAll("[data-edit-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const found = categories.find((c) => c.id === btn.dataset.editCat);
        if (found) openCategoryModal(found);
      });
    });

    mount.querySelectorAll("[data-delete-cat]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.dataset.deleteCat;
        const name = btn.dataset.catName;
        const count = Number(btn.dataset.catCount || 0);
        const msg =
          count > 0
            ? `Delete category "${name}" AND its ${count} case studies?`
            : `Delete empty category "${name}"?`;
        if (!window.confirm(msg)) return;
        try {
          await apiFetch(
            `/api/categories/${encodeURIComponent(id)}${count > 0 ? "?force=true" : ""}`,
            { method: "DELETE" }
          );
          if (filterCat === id) filterCat = "all";
          await onPortfolioChanged();
          setFlash(`Deleted category "${name}"`);
        } catch (err) {
          setFlash(err.message);
        }
      });
    });

    // Inquiries tab events
    mount.querySelectorAll("[data-delete-inquiry]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.dataset.deleteInquiry;
        try {
          await apiFetch(`/api/inquiries/${encodeURIComponent(id)}`, { method: "DELETE" });
          await loadInquiriesQuietly();
          renderDashboard();
        } catch (err) {
          setFlash(err.message);
        }
      });
    });

    // Settings tab events
    document.getElementById("change-password-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const input = document.getElementById("new-admin-pass");
      const statusEl = document.getElementById("pass-change-status");
      try {
        await apiFetch("/api/auth/password", {
          method: "POST",
          body: JSON.stringify({ newPassword: input.value })
        });
        input.value = "";
        await checkSession();
        statusEl.className = "form-status is-success";
        statusEl.textContent = "Admin password updated and hashed.";
      } catch (err) {
        statusEl.className = "form-status is-error";
        statusEl.textContent = err.message;
      }
    });

    document.getElementById("export-backup-btn")?.addEventListener("click", async () => {
      try {
        const backup = await apiFetch("/api/backup");
        const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `saudt-portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
      } catch (err) {
        setFlash(err.message);
      }
    });

    document.getElementById("import-backup-file")?.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const raw = await file.text();
        const parsed = JSON.parse(raw);
        await apiFetch("/api/backup/restore", {
          method: "POST",
          body: JSON.stringify(parsed)
        });
        await onPortfolioChanged();
        setFlash("Backup restored successfully.");
      } catch (err) {
        setFlash(`Restore failed: ${err.message}`);
      }
    });

    document.getElementById("reset-seed-btn")?.addEventListener("click", async () => {
      if (
        !window.confirm(
          "Reset portfolio back to the initial 5 categories and 58 case studies? Custom edits will be overwritten."
        )
      ) {
        return;
      }
      try {
        await apiFetch("/api/backup/reset-seed", { method: "POST" });
        await onPortfolioChanged();
        setFlash("Portfolio reset to original 58 case studies.");
      } catch (err) {
        setFlash(err.message);
      }
    });
  }

  return {
    async open() {
      const ok = await checkSession();
      if (ok) {
        await loadInquiriesQuietly();
        renderDashboard();
      } else {
        renderLogin();
      }
    },
    refreshIfVisible() {
      if (!document.getElementById("admin-view").hidden && sessionInfo?.authenticated) {
        renderDashboard();
      }
    }
  };
}
