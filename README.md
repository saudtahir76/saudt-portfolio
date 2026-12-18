# saudt. — Performance Marketing & Conversion Architecture Portfolio

Redesigned full-stack portfolio and Case Study CMS built specifically for **Netlify** (`Vite` + `Vanilla CSS` + `Netlify Functions v2` + `Netlify Blobs`).

## Key Capabilities

- **Editorial Performance Design**: Warm carbon & brushed champagne dark theme + editorial alabaster light theme, tabular KPI typography, zero external CSS framework bloat, and responsive layouts across desktop, tablet, and mobile.
- **All 58 Seeded Case Studies Across 5 Categories**:
  - **Meta Ads** (12 engagements)
  - **Google Ads** (10 engagements)
  - **TikTok Ads** (15 engagements)
  - **Social Media** (3 engagements)
  - **Web Development** (18 engagements — with curated local visual previews replacing broken `mshots` thumbnails and automatic vector fallback protection)
- **Interactive Case Study Deep-Dive Drawer**: Click any card across any category to inspect the full executive breakdown (**The Challenge**, **Strategy & Execution**, **Measurable Outcome**, tabular KPIs, and live links).
- **Persistent Case Study CMS Backend (`/admin`)**:
  - Powered natively on Netlify by **`@netlify/blobs`** (strong consistency, zero external database account or setup required) and locally by `data/store.json`.
  - Add, edit, feature, or remove case studies in **any** category.
  - Create or manage custom categories (`Paid Ads / KPI Matrix`, `Social Growth`, or `Visual Web Showcase` card templates).
  - Upload project screenshots directly to Netlify Blobs (`POST /api/upload` -> `/api/media/:key`) or auto-generate live preview URLs.
  - Built-in **Client Inquiries Inbox** receiving leads from the public Contact Form (`POST /api/inquiries`) + direct WhatsApp, Email, and Phone actions.
  - 1-click **JSON Backup Export & Restore** and PBKDF2-SHA256 hashed password management.

---

## Publishing on Netlify

This repository includes [`netlify.toml`](./netlify.toml) pre-configured for zero-friction deployment:

1. In **Netlify**, click **Add new site → Import an existing project → GitHub** and select **`saudt-portfolio`**.
2. Netlify will automatically read `netlify.toml`:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
   - **Functions directory**: `netlify/functions`
3. Under **Site configuration → Environment variables**, add:
   - `ADMIN_PASSWORD` = *(your chosen strong password for `/admin`)*
   - *(Optional)* `ADMIN_TOKEN_SECRET` = *(any random 32+ character secret string)*
4. Click **Deploy site**. Netlify automatically provisions **Netlify Blobs** for your site and seeds all 58 case studies on first request.
5. Visit `https://<your-site>.netlify.app/admin` (or click **Studio** in the header) to sign in and add, edit, or remove case studies anytime.

> **Note if `ADMIN_PASSWORD` is not yet set in Netlify:** The initial first-run setup password is `saudt-admin-2026`, and you can immediately change and hash a new custom password inside **Studio → Security & Backup**.

---

## Local Development

```bash
npm install
npm run dev
```

- Public Portfolio: `http://localhost:5173`
- Admin CMS Studio: `http://localhost:5173/admin`
- Production build & standalone preview server:

```bash
npm run build
npm start
```

---

## Project Structure

```text
saudt-portfolio/
├── index.html                  # Semantic single-page entry + SEO metadata + JSON-LD
├── netlify.toml                # Netlify build, Functions v2, /admin SPA routing & headers
├── package.json                # Scripts & dependencies (@netlify/blobs, vite)
├── vite.config.mjs             # Vite config with local /api/* dev middleware
├── netlify/
│   └── functions/
│       └── api.mjs             # Netlify Functions v2 entry routing /api/*
├── public/
│   ├── favicon.svg             # Brand favicon
│   └── images/projects/        # Curated web project UI previews
├── server/
│   ├── api-handler.mjs         # Unified REST API (portfolio, CRUD, uploads, auth, inquiries, backups)
│   ├── local-server.mjs        # Standalone Node production preview server
│   ├── seed-data.mjs           # Initial 5 categories & 58 verbatim case studies with narratives
│   └── storage.mjs             # Netlify Blobs (production) + local JSON/media (dev) storage engine
└── src/
    ├── admin.js                # Admin CMS Studio UI & CRUD workflows
    ├── icons.js                # Crisp inline vector SVG icon library
    ├── main.js                 # Public portfolio controller, filters, drawer & inquiry form
    ├── site-content.js         # Capabilities, methodology & verified testimonials
    └── styles.css              # Complete Vanilla CSS design system (dark & light themes)
```
