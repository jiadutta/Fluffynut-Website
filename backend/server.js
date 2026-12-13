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
app.use("/wp-json", async (req, res) => {
  try {
    const requestUrl = new URL(req.originalUrl, "http://localhost");
    const route = requestUrl.pathname.slice("/wp-json".length) || "/";
    const wordpressApiUrl = new URL(cmsInternalUrl);
    wordpressApiUrl.searchParams.set("rest_route", route);
    requestUrl.searchParams.forEach((value, key) => wordpressApiUrl.searchParams.append(key, value));

    const headers = {};
    if (req.headers["content-type"]) headers["content-type"] = req.headers["content-type"];
    if (req.headers.accept) headers.accept = req.headers.accept;
    const hasBody = !["GET", "HEAD"].includes(req.method);
    const upstream = await fetch(wordpressApiUrl, {
      method: req.method,
      headers,
      body: hasBody && req.body !== undefined ? JSON.stringify(req.body) : undefined,
    });

    for (const name of ["content-type", "cache-control", "link", "allow", "x-wp-total", "x-wp-totalpages"]) {
      const value = upstream.headers.get(name);
      if (value) res.set(name, value);
    }
    res.status(upstream.status).send(Buffer.from(await upstream.arrayBuffer()));
  } catch (error) {
    console.error("WordPress REST proxy failed:", error.message);
    res.status(502).json({ message: "WordPress is not available. Please try again shortly." });
  }
});
app.use(express.static(path.join(__dirname, "../frontend")));

app.get("/api/health", async (_req, res) => {
  try {
    const response = await fetch(`${cmsInternalUrl}/?rest_route=/`);
    const available = response.ok && (response.headers.get("content-type") || "").includes("application/json");
    res.status(available ? 200 : 503).json({
      ok: available,
      cms: available ? "wordpress" : "unavailable",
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
