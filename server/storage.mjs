import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { INITIAL_CATEGORIES, INITIAL_CASE_STUDIES } from "./seed-data.mjs";

const STORE_KEY = "cms-state-v1";
const BLOB_STORE_NAME = "saudt-portfolio-cms";
const MEDIA_STORE_NAME = "saudt-portfolio-media";

function createInitialState() {
  return {
    version: 1,
    categories: structuredClone(INITIAL_CATEGORIES),
    caseStudies: structuredClone(INITIAL_CASE_STUDIES),
    inquiries: [],
    auth: {
      passwordHash: null,
      passwordSalt: null,
      tokenSecret: crypto.randomBytes(32).toString("hex")
    },
    updatedAt: new Date().toISOString()
  };
}

function hasNetlifyBlobsEnv() {
  return Boolean(
    process.env.NETLIFY_BLOBS_CONTEXT ||
      globalThis.netlifyBlobsContext ||
      (process.env.NETLIFY_SITE_ID && process.env.NETLIFY_AUTH_TOKEN)
  );
}

async function getNetlifyBlobStore(name) {
  if (!hasNetlifyBlobsEnv()) return null;
  try {
    const { getStore } = await import("@netlify/blobs");
    if (
      !process.env.NETLIFY_BLOBS_CONTEXT &&
      !globalThis.netlifyBlobsContext &&
      process.env.NETLIFY_SITE_ID &&
      process.env.NETLIFY_AUTH_TOKEN
    ) {
      return getStore({
        name,
        siteID: process.env.NETLIFY_SITE_ID,
        token: process.env.NETLIFY_AUTH_TOKEN,
        consistency: "strong"
      });
    }
    return getStore({ name, consistency: "strong" });
  } catch {
    return null;
  }
}

function resolveLocalPaths() {
  const baseDir = process.env.PORTFOLIO_DATA_DIR || path.resolve(process.cwd(), "data");
  return {
    baseDir,
    storeFile: path.join(baseDir, "store.json"),
    mediaDir: path.join(baseDir, "media")
  };
}

async function ensureLocalDir(dirPath) {
  try {
    await fs.mkdir(dirPath, { recursive: true });
    return dirPath;
  } catch {
    const fallback = path.join("/tmp", "saudt-portfolio-data");
    await fs.mkdir(fallback, { recursive: true });
    return fallback;
  }
}

export async function getStorageMode() {
  const store = await getNetlifyBlobStore(BLOB_STORE_NAME);
  return store ? "netlify-blobs" : "local-json";
}

export async function loadState() {
  const blobStore = await getNetlifyBlobStore(BLOB_STORE_NAME);
  if (blobStore) {
    const existing = await blobStore.get(STORE_KEY, { type: "json" });
    if (existing && Array.isArray(existing.categories) && Array.isArray(existing.caseStudies)) {
      if (!existing.auth?.tokenSecret) {
        existing.auth = {
          passwordHash: existing.auth?.passwordHash || null,
          passwordSalt: existing.auth?.passwordSalt || null,
          tokenSecret: crypto.randomBytes(32).toString("hex")
        };
      }
      if (!Array.isArray(existing.inquiries)) existing.inquiries = [];
      return existing;
    }
    const seeded = createInitialState();
    await blobStore.setJSON(STORE_KEY, seeded);
    return seeded;
  }

  const { baseDir, storeFile } = resolveLocalPaths();
  const actualDir = await ensureLocalDir(baseDir);
  const actualFile = actualDir === baseDir ? storeFile : path.join(actualDir, "store.json");

  try {
    const raw = await fs.readFile(actualFile, "utf8");
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.categories) && Array.isArray(parsed.caseStudies)) {
      if (!parsed.auth?.tokenSecret) {
        parsed.auth = {
          passwordHash: parsed.auth?.passwordHash || null,
          passwordSalt: parsed.auth?.passwordSalt || null,
          tokenSecret: crypto.randomBytes(32).toString("hex")
        };
      }
      if (!Array.isArray(parsed.inquiries)) parsed.inquiries = [];
      return parsed;
    }
  } catch {
    // Initialize fresh seed file below
  }

  const seeded = createInitialState();
  await fs.writeFile(actualFile, JSON.stringify(seeded, null, 2), "utf8");
  return seeded;
}

export async function saveState(state) {
  state.updatedAt = new Date().toISOString();
  const blobStore = await getNetlifyBlobStore(BLOB_STORE_NAME);
  if (blobStore) {
    await blobStore.setJSON(STORE_KEY, state);
    return state;
  }

  const { baseDir, storeFile } = resolveLocalPaths();
  const actualDir = await ensureLocalDir(baseDir);
  const actualFile = actualDir === baseDir ? storeFile : path.join(actualDir, "store.json");
  await fs.writeFile(actualFile, JSON.stringify(state, null, 2), "utf8");
  return state;
}

export async function resetToSeedState(preserveAuth = true) {
  const current = await loadState();
  const next = createInitialState();
  if (preserveAuth && current?.auth) {
    next.auth = current.auth;
    next.inquiries = current.inquiries || [];
  }
  await saveState(next);
  return next;
}

export async function saveMediaAsset({ key, buffer, contentType }) {
  const mediaStore = await getNetlifyBlobStore(MEDIA_STORE_NAME);
  if (mediaStore) {
    const arrayBuffer = buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength);
    await mediaStore.set(key, arrayBuffer, {
      metadata: { contentType: contentType || "image/jpeg" }
    });
    return `/api/media/${encodeURIComponent(key)}`;
  }

  const { mediaDir } = resolveLocalPaths();
  const actualMediaDir = await ensureLocalDir(mediaDir);
  await fs.writeFile(path.join(actualMediaDir, key), buffer);
  await fs.writeFile(
    path.join(actualMediaDir, `${key}.meta.json`),
    JSON.stringify({ contentType: contentType || "image/jpeg" }),
    "utf8"
  );
  return `/api/media/${encodeURIComponent(key)}`;
}

export async function readMediaAsset(key) {
  const safeKey = path.basename(key);
  const mediaStore = await getNetlifyBlobStore(MEDIA_STORE_NAME);
  if (mediaStore) {
    const entry = await mediaStore.getWithMetadata(safeKey, { type: "arrayBuffer" });
    if (!entry || !entry.data) return null;
    return {
      buffer: Buffer.from(entry.data),
      contentType: entry.metadata?.contentType || "image/jpeg"
    };
  }

  const { mediaDir } = resolveLocalPaths();
  const actualMediaDir = await ensureLocalDir(mediaDir);
  try {
    const buffer = await fs.readFile(path.join(actualMediaDir, safeKey));
    let contentType = "image/jpeg";
    try {
      const metaRaw = await fs.readFile(path.join(actualMediaDir, `${safeKey}.meta.json`), "utf8");
      contentType = JSON.parse(metaRaw).contentType || contentType;
    } catch {
      if (safeKey.endsWith(".png")) contentType = "image/png";
      else if (safeKey.endsWith(".webp")) contentType = "image/webp";
      else if (safeKey.endsWith(".svg")) contentType = "image/svg+xml";
    }
    return { buffer, contentType };
  } catch {
    return null;
  }
}
