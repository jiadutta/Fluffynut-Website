const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
const port = Number(process.env.PORT || 3000);
const cmsInternalUrl = (process.env.CMS_INTERNAL_URL || process.env.WORDPRESS_URL || "http://localhost/fluffynut").replace(/\/$/, "");
const publicWordPressUrl = (process.env.PUBLIC_WORDPRESS_URL || process.env.WORDPRESS_URL || "http://localhost/fluffynut").replace(/\/$/, "");

app.use(cors({ origin: process.env.FRONTEND_ORIGIN || true }));
app.use(express.json({ limit: "1mb" }));
app.get("/config.js", (_req, res) => {
  const encodedUrl = JSON.stringify(publicWordPressUrl).replace(/</g, "\\u003c");
  res.type("application/javascript").send(`window.FLUFFYNUT_WORDPRESS_URL = ${encodedUrl};`);
});
app.use(express.static(path.join(__dirname, "../frontend")));

app.get("/api/health", async (_req, res) => {
  try {
    const response = await fetch(`${cmsInternalUrl}/wp-json/`);
    res.status(response.ok ? 200 : 503).json({
      ok: response.ok,
      cms: response.ok ? "wordpress" : "unavailable",
      wordpressUrl: cmsInternalUrl,
    });
  } catch {
    res.status(503).json({ ok: false, cms: "unavailable", wordpressUrl: cmsInternalUrl });
  }
});

app.get("/api/*", (req, res) => {
  res.status(410).json({
    error: "Content and form submissions are managed by WordPress.",
    cms: `${publicWordPressUrl}/wp-admin/`,
  });
});

app.get("/", (_req, res) => res.sendFile(path.join(__dirname, "../frontend/index.html")));

app.listen(port, () => {
  console.log(`FluffyNut website server listening on http://localhost:${port}`);
  console.log(`WordPress CRM: ${publicWordPressUrl}/wp-admin/`);
});
