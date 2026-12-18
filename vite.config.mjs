import { defineConfig } from "vite";
import { handleApiRequest } from "./server/api-handler.mjs";

function nodeToWebMiddleware() {
  return {
    name: "portfolio-cms-api",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const urlStr = req.url || "/";
        if (!urlStr.startsWith("/api/") && urlStr !== "/api") {
          return next();
        }

        try {
          const host = req.headers.host || "localhost:5173";
          const fullUrl = `http://${host}${urlStr}`;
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
          for (const [key, val] of Object.entries(req.headers)) {
            if (Array.isArray(val)) {
              for (const v of val) headers.append(key, v);
            } else if (typeof val === "string") {
              headers.set(key, val);
            }
          }

          const webReq = new Request(fullUrl, {
            method,
            headers,
            body: bodyBuffer && bodyBuffer.length > 0 ? bodyBuffer : undefined
          });

          const webRes = await handleApiRequest(webReq);
          res.statusCode = webRes.status;
          webRes.headers.forEach((value, key) => {
            res.setHeader(key, value);
          });
          const arrayBuffer = await webRes.arrayBuffer();
          res.end(Buffer.from(arrayBuffer));
        } catch (err) {
          console.error("[Vite API Middleware Error]", err);
          res.statusCode = 500;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ error: "API middleware error", detail: err?.message }));
        }
      });
    }
  };
}

export default defineConfig({
  plugins: [nodeToWebMiddleware()],
  server: {
    host: "0.0.0.0",
    port: 5173,
    allowedHosts: true,
    cors: true,
    fs: {
      strict: false
    }
  },
  preview: {
    host: "0.0.0.0",
    port: 4173,
    allowedHosts: true,
    cors: true
  },
  build: {
    outDir: "dist",
    emptyOutDir: true
  }
});
