#!/usr/bin/env node
// Static server for the built site, close to Cloudflare Pages: dir → dir/ (308), _redirects, 404.html with status 404.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const [port, distArg] = process.argv.slice(2);
if (!port || !distArg) {
  console.error("usage: node serve.mjs <port> <dist dir>");
  process.exit(2);
}
const dist = path.resolve(distArg);
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".json": "application/json", ".xml": "application/xml", ".txt": "text/plain", ".gif": "image/gif", ".jpg": "image/jpeg", ".ico": "image/x-icon", ".woff2": "font/woff2", ".pf_meta": "application/octet-stream" };
const redirects = new Map(
  fs.readFileSync(path.join(dist, "_redirects"), "utf8").split("\n")
    .filter((l) => l.trim() && !l.startsWith("#"))
    .map((l) => l.trim().split(/\s+/))
    .map(([from, to, code]) => [from, { to, code: +(code || 302) }])
);

const server = http.createServer((req, res) => {
  let u;
  try {
    u = decodeURIComponent(new URL(req.url, "http://x").pathname).normalize("NFC");
  } catch {
    return res.writeHead(400).end();
  }
  const r = redirects.get(u);
  if (r) return res.writeHead(r.code, { location: encodeURI(r.to) }).end();
  let file = path.join(dist, u);
  if (file !== dist && !file.startsWith(dist + path.sep)) return res.writeHead(403).end();
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
    if (!u.endsWith("/")) return res.writeHead(308, { location: encodeURI(u) + "/" }).end();
    file = path.join(file, "index.html");
  }
  let status = 200;
  if (!fs.existsSync(file)) {
    status = 404;
    file = path.join(dist, "404.html");
  }
  res.writeHead(status, { "content-type": TYPES[path.extname(file)] || "application/octet-stream", "cache-control": "no-store", "x-verify-dist": encodeURI(dist) });
  fs.createReadStream(file).pipe(res);
});
server.on("error", (e) => {
  console.error(`serve: ${e.message}`);
  process.exit(1);
});
server.listen(+port, "127.0.0.1", () => console.log(`serving ${dist} on http://127.0.0.1:${port} pid ${process.pid}`));
