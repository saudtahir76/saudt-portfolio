import crypto from "node:crypto";
import {
  getStorageMode,
  loadState,
  readMediaAsset,
  resetToSeedState,
  saveMediaAsset,
  saveState
} from "./storage.mjs";

const DEFAULT_SETUP_PASSWORD = "saudt-admin-2026";
const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...extraHeaders
    }
  });
}

function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

function hashPassword(password, saltHex) {
  const salt = saltHex || crypto.randomBytes(16).toString("hex");
  const hash = crypto.pbkdf2Sync(String(password), salt, 120000, 32, "sha256").toString("hex");
  return { salt, hash };
}

function safeEqualStrings(a, b) {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function getSigningSecret(state) {
  return process.env.ADMIN_TOKEN_SECRET || state.auth?.tokenSecret || "saudt-fallback-secret";
}

function signToken(state) {
  const payload = Buffer.from(
    JSON.stringify({
      role: "admin",
      iat: Date.now(),
      exp: Date.now() + TOKEN_TTL_MS
    })
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSigningSecret(state))
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

function verifyToken(req, state) {
  const authHeader = req.headers.get("authorization") || "";
  if (!authHeader.startsWith("Bearer ")) return false;
  const token = authHeader.slice(7).trim();
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payloadB64, sig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", getSigningSecret(state))
    .update(payloadB64)
    .digest("base64url");
  if (!safeEqualStrings(sig, expectedSig)) return false;
  try {
    const payload = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8"));
    return payload.role === "admin" && Number(payload.exp) > Date.now();
  } catch {
    return false;
  }
}

function verifyAdminPassword(inputPassword, state) {
  const candidate = String(inputPassword || "");
  if (!candidate) return false;

  const envPass = process.env.ADMIN_PASSWORD;
  if (envPass && safeEqualStrings(candidate, envPass)) {
    return true;
  }

  if (state.auth?.passwordHash && state.auth?.passwordSalt) {
    const { hash } = hashPassword(candidate, state.auth.passwordSalt);
    return safeEqualStrings(hash, state.auth.passwordHash);
  }

  if (!envPass) {
    return safeEqualStrings(candidate, DEFAULT_SETUP_PASSWORD);
  }

  return false;
}

function sanitizeMetrics(metrics) {
  if (!Array.isArray(metrics)) return [];
  return metrics
    .map((m) => ({
      label: String(m?.label || "").trim().slice(0, 60),
      value: String(m?.value || "").trim().slice(0, 60)
    }))
    .filter((m) => m.label && m.value)
    .slice(0, 8);
}

function sanitizeCaseStudyInput(body, categories, existing = null) {
  const title = String(body?.title || "").trim().slice(0, 120);
  const category = String(body?.category || "").trim();
  if (!title) {
    return { error: "Case study title / client name is required." };
  }
  if (!categories.some((c) => c.id === category)) {
    return { error: "Please select a valid category." };
  }

  const now = new Date().toISOString();
  return {
    value: {
      id: existing?.id || `${slugify(category)}-${slugify(title)}-${crypto.randomBytes(2).toString("hex")}`,
      category,
      title,
      niche: String(body?.niche || "Digital Growth").trim().slice(0, 100),
      platform: String(body?.platform || "").trim().slice(0, 100),
      duration: String(body?.duration || "").trim().slice(0, 80),
      badge: String(body?.badge || "").trim().slice(0, 60),
      featured: Boolean(body?.featured),
      summary: String(body?.summary || "").trim().slice(0, 600),
      challenge: String(body?.challenge || "").trim().slice(0, 1200),
      strategy: String(body?.strategy || "").trim().slice(0, 1200),
      outcome: String(body?.outcome || "").trim().slice(0, 1200),
      liveUrl: String(body?.liveUrl || "").trim().slice(0, 500),
      imageUrl: String(body?.imageUrl || "").trim().slice(0, 1000),
      metrics: sanitizeMetrics(body?.metrics),
      order:
        typeof body?.order === "number" && Number.isFinite(body.order)
          ? body.order
          : existing?.order ?? 0,
      createdAt: existing?.createdAt || now,
      updatedAt: now
    }
  };
}

function normalizeApiPath(urlString) {
  const url = new URL(urlString);
  let pathname = url.pathname;
  if (pathname.startsWith("/.netlify/functions/api")) {
    pathname = "/api" + pathname.slice("/.netlify/functions/api".length);
  }
  if (pathname.length > 1 && pathname.endsWith("/")) {
    pathname = pathname.slice(0, -1);
  }
  return { pathname, searchParams: url.searchParams };
}

export async function handleApiRequest(req) {
  const { pathname, searchParams } = normalizeApiPath(req.url);
  const method = req.method.toUpperCase();

  if (method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization"
      }
    });
  }

  try {
    // Serve uploaded media assets
    if (method === "GET" && pathname.startsWith("/api/media/")) {
      const key = decodeURIComponent(pathname.slice("/api/media/".length));
      const asset = await readMediaAsset(key);
      if (!asset) {
        return jsonResponse({ error: "Media not found" }, 404);
      }
      return new Response(asset.buffer, {
        status: 200,
        headers: {
          "Content-Type": asset.contentType,
          "Cache-Control": "public, max-age=31536000, immutable"
        }
      });
    }

    const state = await loadState();

    // Health & storage check
    if (method === "GET" && pathname === "/api/health") {
      const storage = await getStorageMode();
      return jsonResponse({
        ok: true,
        storage,
        counts: {
          categories: state.categories.length,
          caseStudies: state.caseStudies.length,
          inquiries: state.inquiries.length
        },
        updatedAt: state.updatedAt
      });
    }

    // Public portfolio payload
    if (method === "GET" && pathname === "/api/portfolio") {
      const categories = [...state.categories].sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
      const caseStudies = [...state.caseStudies].sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
      return jsonResponse({
        categories,
        caseStudies,
        updatedAt: state.updatedAt
      });
    }

    // Public inquiry submission
    if (method === "POST" && pathname === "/api/inquiries") {
      const body = await req.json().catch(() => ({}));
      if (body?.website_hp) {
        // Honeypot tripped silently
        return jsonResponse({ ok: true });
      }
      const name = String(body?.name || "").trim().slice(0, 120);
      const email = String(body?.email || "").trim().slice(0, 160);
      const message = String(body?.message || "").trim().slice(0, 2500);
      if (!name || !email || !email.includes("@") || !message) {
        return jsonResponse({ error: "Please provide your name, valid email, and project details." }, 400);
      }
      const inquiry = {
        id: `inq-${Date.now()}-${crypto.randomBytes(2).toString("hex")}`,
        name,
        email,
        company: String(body?.company || "").trim().slice(0, 120),
        service: String(body?.service || "Paid Advertising").trim().slice(0, 100),
        budget: String(body?.budget || "").trim().slice(0, 80),
        message,
        status: "new",
        createdAt: new Date().toISOString()
      };
      state.inquiries.unshift(inquiry);
      state.inquiries = state.inquiries.slice(0, 250);
      await saveState(state);
      return jsonResponse({ ok: true, inquiryId: inquiry.id }, 201);
    }

    // Admin login
    if (method === "POST" && pathname === "/api/auth/login") {
      const body = await req.json().catch(() => ({}));
      if (!verifyAdminPassword(body?.password, state)) {
        return jsonResponse({ error: "Invalid admin password." }, 401);
      }
      const token = signToken(state);
      const usingDefaultPassword =
        !process.env.ADMIN_PASSWORD && !state.auth?.passwordHash;
      return jsonResponse({
        ok: true,
        token,
        usingDefaultPassword
      });
    }

    // Admin session check
    if (method === "GET" && pathname === "/api/auth/session") {
      const authenticated = verifyToken(req, state);
      if (!authenticated) {
        return jsonResponse({ authenticated: false }, 401);
      }
      const storage = await getStorageMode();
      return jsonResponse({
        authenticated: true,
        storage,
        usingEnvPassword: Boolean(process.env.ADMIN_PASSWORD),
        hasCustomPassword: Boolean(state.auth?.passwordHash),
        usingDefaultPassword: !process.env.ADMIN_PASSWORD && !state.auth?.passwordHash
      });
    }

    // All endpoints below require admin authentication
    if (!verifyToken(req, state)) {
      return jsonResponse({ error: "Unauthorized. Please sign in to the Admin Studio." }, 401);
    }

    // Change admin password
    if (method === "POST" && pathname === "/api/auth/password") {
      const body = await req.json().catch(() => ({}));
      const newPassword = String(body?.newPassword || "");
      if (newPassword.length < 8) {
        return jsonResponse({ error: "New password must be at least 8 characters." }, 400);
      }
      const { salt, hash } = hashPassword(newPassword);
      state.auth.passwordSalt = salt;
      state.auth.passwordHash = hash;
      await saveState(state);
      return jsonResponse({ ok: true });
    }

    // Create case study
    if (method === "POST" && pathname === "/api/case-studies") {
      const body = await req.json().catch(() => ({}));
      const parsed = sanitizeCaseStudyInput(body, state.categories);
      if (parsed.error) return jsonResponse({ error: parsed.error }, 400);

      // Put newly added case studies at the top of their category by default unless explicit order passed
      if (typeof body?.order !== "number") {
        const minOrder = state.caseStudies.reduce((min, cs) => Math.min(min, cs.order ?? 0), 1);
        parsed.value.order = minOrder - 1;
      }

      state.caseStudies.unshift(parsed.value);
      await saveState(state);
      return jsonResponse({ ok: true, caseStudy: parsed.value }, 201);
    }

    // Update or delete single case study
    if (pathname.startsWith("/api/case-studies/")) {
      const id = decodeURIComponent(pathname.slice("/api/case-studies/".length));
      const idx = state.caseStudies.findIndex((cs) => cs.id === id);
      if (idx === -1) {
        return jsonResponse({ error: "Case study not found." }, 404);
      }

      if (method === "PUT" || method === "PATCH") {
        const body = await req.json().catch(() => ({}));
        const merged = { ...state.caseStudies[idx], ...body };
        const parsed = sanitizeCaseStudyInput(merged, state.categories, state.caseStudies[idx]);
        if (parsed.error) return jsonResponse({ error: parsed.error }, 400);
        state.caseStudies[idx] = parsed.value;
        await saveState(state);
        return jsonResponse({ ok: true, caseStudy: parsed.value });
      }

      if (method === "DELETE") {
        const [removed] = state.caseStudies.splice(idx, 1);
        await saveState(state);
        return jsonResponse({ ok: true, deletedId: removed.id });
      }
    }

    // Create category
    if (method === "POST" && pathname === "/api/categories") {
      const body = await req.json().catch(() => ({}));
      const name = String(body?.name || "").trim().slice(0, 60);
      if (!name) return jsonResponse({ error: "Category name is required." }, 400);
      const id = slugify(body?.id || name);
      if (!id) return jsonResponse({ error: "Invalid category identifier." }, 400);
      if (state.categories.some((c) => c.id === id)) {
        return jsonResponse({ error: `Category "${id}" already exists.` }, 409);
      }
      const validTemplates = ["ads", "social", "web"];
      const template = validTemplates.includes(body?.template) ? body.template : "ads";
      const maxOrder = state.categories.reduce((max, c) => Math.max(max, c.order ?? 0), 0);
      const category = {
        id,
        name,
        template,
        description: String(body?.description || "").trim().slice(0, 300),
        order: maxOrder + 1
      };
      state.categories.push(category);
      await saveState(state);
      return jsonResponse({ ok: true, category }, 201);
    }

    // Update or delete category
    if (pathname.startsWith("/api/categories/")) {
      const id = decodeURIComponent(pathname.slice("/api/categories/".length));
      const idx = state.categories.findIndex((c) => c.id === id);
      if (idx === -1) return jsonResponse({ error: "Category not found." }, 404);

      if (method === "PUT" || method === "PATCH") {
        const body = await req.json().catch(() => ({}));
        const current = state.categories[idx];
        const validTemplates = ["ads", "social", "web"];
        state.categories[idx] = {
          ...current,
          name: String(body?.name ?? current.name).trim().slice(0, 60) || current.name,
          template: validTemplates.includes(body?.template) ? body.template : current.template,
          description: String(body?.description ?? current.description).trim().slice(0, 300),
          order:
            typeof body?.order === "number" && Number.isFinite(body.order)
              ? body.order
              : current.order
        };
        await saveState(state);
        return jsonResponse({ ok: true, category: state.categories[idx] });
      }

      if (method === "DELETE") {
        const attachedCount = state.caseStudies.filter((cs) => cs.category === id).length;
        const force = searchParams.get("force") === "true";
        if (attachedCount > 0 && !force) {
          return jsonResponse(
            {
              error: `Cannot delete category with ${attachedCount} case studies. Remove or move them first, or confirm cascade delete.`
            },
            409
          );
        }
        state.categories.splice(idx, 1);
        if (force && attachedCount > 0) {
          state.caseStudies = state.caseStudies.filter((cs) => cs.category !== id);
        }
        await saveState(state);
        return jsonResponse({ ok: true, deletedId: id, removedCaseStudies: force ? attachedCount : 0 });
      }
    }

    // Upload image asset (stored in Netlify Blobs or local disk)
    if (method === "POST" && pathname === "/api/upload") {
      const body = await req.json().catch(() => ({}));
      const rawBase64 = String(body?.dataBase64 || "");
      const contentType = String(body?.contentType || "image/jpeg");
      if (!rawBase64) {
        return jsonResponse({ error: "Missing image payload." }, 400);
      }
      const cleaned = rawBase64.replace(/^data:[^;]+;base64,/, "");
      const buffer = Buffer.from(cleaned, "base64");
      if (buffer.byteLength > 4.5 * 1024 * 1024) {
        return jsonResponse({ error: "Image must be 4.5 MB or smaller." }, 413);
      }
      const extMap = {
        "image/png": "png",
        "image/webp": "webp",
        "image/svg+xml": "svg",
        "image/gif": "gif",
        "image/jpeg": "jpg"
      };
      const ext = extMap[contentType] || "jpg";
      const safeBase = slugify(body?.filename?.replace(/\.[^.]+$/, "") || "case-study") || "asset";
      const key = `${safeBase}-${Date.now()}-${crypto.randomBytes(3).toString("hex")}.${ext}`;
      const url = await saveMediaAsset({ key, buffer, contentType });
      return jsonResponse({ ok: true, url, key }, 201);
    }

    // Admin inquiries list & deletion
    if (method === "GET" && pathname === "/api/inquiries") {
      return jsonResponse({ inquiries: state.inquiries });
    }

    if (method === "DELETE" && pathname.startsWith("/api/inquiries/")) {
      const id = decodeURIComponent(pathname.slice("/api/inquiries/".length));
      state.inquiries = state.inquiries.filter((inq) => inq.id !== id);
      await saveState(state);
      return jsonResponse({ ok: true, deletedId: id });
    }

    // Backup export / restore / reset seed
    if (method === "GET" && pathname === "/api/backup") {
      return jsonResponse({
        exportedAt: new Date().toISOString(),
        categories: state.categories,
        caseStudies: state.caseStudies,
        inquiries: state.inquiries
      });
    }

    if (method === "POST" && pathname === "/api/backup/restore") {
      const body = await req.json().catch(() => ({}));
      if (!Array.isArray(body?.categories) || !Array.isArray(body?.caseStudies)) {
        return jsonResponse({ error: "Invalid backup JSON: expected categories and caseStudies arrays." }, 400);
      }
      state.categories = body.categories;
      state.caseStudies = body.caseStudies;
      if (Array.isArray(body.inquiries)) {
        state.inquiries = body.inquiries;
      }
      await saveState(state);
      return jsonResponse({
        ok: true,
        counts: {
          categories: state.categories.length,
          caseStudies: state.caseStudies.length
        }
      });
    }

    if (method === "POST" && pathname === "/api/backup/reset-seed") {
      const next = await resetToSeedState(true);
      return jsonResponse({
        ok: true,
        counts: {
          categories: next.categories.length,
          caseStudies: next.caseStudies.length
        }
      });
    }

    return jsonResponse({ error: `Endpoint not found: ${method} ${pathname}` }, 404);
  } catch (err) {
    console.error("[Portfolio API Error]", err);
    return jsonResponse({ error: "Internal server error", detail: err?.message || String(err) }, 500);
  }
}
