// Serves the piece card (scripts/piece-card/index.html) together with the app's own files (public/), so the card can use the real
// themes: their manifests, their code and their CSS. Not part of the app: nothing here is shipped.
//   npm run piece-card      then open http://localhost:3120/piece-card/?theme=<id>
import http from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";

const PORT = Number(process.env.PORT) || 3120;
const PUBLIC = new URL("../../public/", import.meta.url).pathname;
const CARD = new URL("./", import.meta.url).pathname;
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".gif": "image/gif", ".webp": "image/webp", ".jpg": "image/jpeg", ".woff2": "font/woff2" };

http.createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    if (path === "/") { res.writeHead(302, { location: "/piece-card/" }); return res.end(); }
    const [root, rel] = path.startsWith("/piece-card/") ? [CARD, path.slice("/piece-card/".length) || "index.html"] : [PUBLIC, path.slice(1)];
    const file = join(root, normalize(rel.endsWith("/") ? rel + "index.html" : rel));
    if (!file.startsWith(root)) { res.writeHead(403); return res.end("no"); }
    const body = await readFile(file);
    res.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream", "cache-control": "no-store" });
    res.end(body);
  } catch {
    res.writeHead(404); res.end("not found");
  }
}).listen(PORT, () => console.log(`piece card: http://localhost:${PORT}/piece-card/   (add ?theme=<id> to open on one theme)`));
