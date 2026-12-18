import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";

const tmpDataDir = await fs.mkdtemp(path.join(os.tmpdir(), "saudt-cms-test-"));
process.env.PORTFOLIO_DATA_DIR = tmpDataDir;

const { handleApiRequest } = await import("../server/api-handler.mjs");

async function callApi(urlPath, { method = "GET", body, token } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const res = await handleApiRequest(
    new Request(`http://localhost:5173${urlPath}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined
    })
  );
  const contentType = res.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await res.json()
    : Buffer.from(await res.arrayBuffer());
  return { status: res.status, data, headers: res.headers };
}

test("Portfolio CMS API full lifecycle across all categories", async () => {
  // 1. Initial seed state has 5 categories and 58 case studies
  const initial = await callApi("/api/portfolio");
  assert.equal(initial.status, 200);
  assert.equal(initial.data.categories.length, 5);
  assert.equal(initial.data.caseStudies.length, 58);

  // 2. Unauthorized mutations are rejected
  const unauthCreate = await callApi("/api/case-studies", {
    method: "POST",
    body: { category: "meta-ads", title: "Blocked" }
  });
  assert.equal(unauthCreate.status, 401);

  // 3. Admin login succeeds and issues valid session token
  const login = await callApi("/api/auth/login", {
    method: "POST",
    body: { password: "saudt-admin-2026" }
  });
  assert.equal(login.status, 200);
  assert.ok(login.data.token);
  const token = login.data.token;

  // 4. Add & remove case studies across ALL 5 default categories
  const categoryIds = ["meta-ads", "google-ads", "tiktok-ads", "social-media", "web-development"];
  const createdIds = [];

  for (const catId of categoryIds) {
    const res = await callApi("/api/case-studies", {
      method: "POST",
      token,
      body: {
        category: catId,
        title: `Brand Test (${catId})`,
        niche: "Test Vertical",
        platform: "Test Stack",
        duration: "6 Months",
        badge: "ROAS: 7.5x",
        featured: true,
        summary: "Automated CRUD verification.",
        metrics: [
          { label: "Ad Spend", value: "$10,000" },
          { label: "Conversions", value: "620" }
        ]
      }
    });
    assert.equal(res.status, 201);
    createdIds.push(res.data.caseStudy.id);
  }

  const afterAdds = await callApi("/api/portfolio");
  assert.equal(afterAdds.data.caseStudies.length, 63);

  // 5. Update a case study
  const editRes = await callApi(`/api/case-studies/${createdIds[0]}`, {
    method: "PUT",
    token,
    body: { badge: "ROAS: 9.1x", title: "Updated Meta Brand" }
  });
  assert.equal(editRes.status, 200);
  assert.equal(editRes.data.caseStudy.badge, "ROAS: 9.1x");
  assert.equal(editRes.data.caseStudy.title, "Updated Meta Brand");

  // 6. Remove all 5 test case studies
  for (const id of createdIds) {
    const del = await callApi(`/api/case-studies/${id}`, { method: "DELETE", token });
    assert.equal(del.status, 200);
  }

  const afterDeletes = await callApi("/api/portfolio");
  assert.equal(afterDeletes.data.caseStudies.length, 58);

  // 7. Create & delete a custom category
  const newCat = await callApi("/api/categories", {
    method: "POST",
    token,
    body: { name: "LinkedIn Ads", template: "ads", description: "B2B ABM demand generation" }
  });
  assert.equal(newCat.status, 201);
  assert.equal(newCat.data.category.id, "linkedin-ads");

  const delCat = await callApi("/api/categories/linkedin-ads", { method: "DELETE", token });
  assert.equal(delCat.status, 200);

  // 8. Image upload & media serving
  const tinyPngBase64 =
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";
  const upload = await callApi("/api/upload", {
    method: "POST",
    token,
    body: { filename: "proof.png", contentType: "image/png", dataBase64: tinyPngBase64 }
  });
  assert.equal(upload.status, 201);
  assert.ok(upload.data.url.startsWith("/api/media/"));

  const mediaRes = await callApi(upload.data.url);
  assert.equal(mediaRes.status, 200);
  assert.equal(mediaRes.headers.get("content-type"), "image/png");

  // 9. Public inquiry submission & admin inbox reading
  const inq = await callApi("/api/inquiries", {
    method: "POST",
    body: {
      name: "Test Founder",
      email: "founder@brand.com",
      company: "https://brand.com",
      service: "Meta Ads Scaling",
      budget: "$10,000+",
      message: "Looking to scale Meta & Google campaigns."
    }
  });
  assert.equal(inq.status, 201);

  const inbox = await callApi("/api/inquiries", { token });
  assert.equal(inbox.status, 200);
  assert.equal(inbox.data.inquiries.length, 1);

  await fs.rm(tmpDataDir, { recursive: true, force: true });
});
