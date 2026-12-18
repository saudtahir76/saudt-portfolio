import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { handleApiRequest } from "./api-handler.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, "..", "dist");
const PORT = Number(process.env.PORT || 4173);

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon"
};

const server = http.createServer(async (req, res) => {
  const urlStr = req.url || "/";
  const host = req.headers.host || `localhost:${PORT}`;

  if (urlStr.startsWith("/api/") || urlStr === "/api") {
    const method = (req.method || "GET").toUpperCase();
    let bodyBuffer = undefined;
    if (!["GET", "HEAD"].includes(method)) {
      const chunks = [];
      for await (const chunk of req) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      }
      bodyBuffer = Buffer.concat(chunks);
    }

    const headers = new Headers();
    for (const [k, v] of Object.entries(req.headers)) {
      if (Array.isArray(v)) v.forEach((item) => headers.append(k, item));
      else if (typeof v === "string") headers.set(k, v);
    }

    const webReq = new Request(`http://${host}${urlStr}`, {
      method,
      headers,
      body: bodyBuffer && bodyBuffer.length ? bodyBuffer : undefined
    });
    const webRes = await handleApiRequest(webReq);
    res.statusCode = webRes.status;
    webRes.headers.forEach((val, key) => res.setHeader(key, val));
    const buf = Buffer.from(await webRes.arrayBuffer());
    console.log(`[API] ${method} ${urlStr} -> ${webRes.status}`);
    res.end(buf);
    return;
  }

  // Static SPA serving from dist/
  const cleanPath = decodeURIComponent(urlStr.split("?")[0]);
  let candidate = path.join(DIST_DIR, cleanPath === "/" ? "index.html" : cleanPath);
  if (!candidate.startsWith(DIST_DIR)) {
    res.writeHead(403).end("Forbidden");
    return;
  }

  try {
    const stat = await fs.stat(candidate);
    if (stat.isDirectory()) {
      candidate = path.join(candidate, "index.html");
    }
    const content = await fs.readFile(candidate);
    const ext = path.extname(candidate).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
    res.end(content);
  } catch {
    try {
      const indexHtml = await fs.readFile(path.join(DIST_DIR, "index.html"));
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(indexHtml);
    } catch {
      res.writeHead(404).end("Build dist/ first with npm run build");
    }
  }
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Saud T. Portfolio server listening on http://localhost:${PORT}`);
});
