// language: JavaScript (ES Module), file: scripts/dev-server.mjs, runtime: Node 18+
// Zero-dependency multi-origin static server for WayWeave's 4 independent Open Agentic Websites.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export const SITE_PORTS = [
  { name: "wayweave-hub", dir: path.join(root, "sites", "wayweave-hub"), port: 8090 },
  { name: "visa-desk", dir: path.join(root, "sites", "visa-desk"), port: 8091 },
  { name: "local-stay", dir: path.join(root, "sites", "local-stay"), port: 8092 },
  { name: "local-tours", dir: path.join(root, "sites", "local-tours"), port: 8093 },
];

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".txt": "text/plain; charset=utf-8",
  ".woff2": "font/woff2",
};

export function createStaticServer(baseDir) {
  return http.createServer((req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");

    if (req.method === "OPTIONS") {
      res.writeHead(204);
      res.end();
      return;
    }

    const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
    const safeRel = path.normalize(urlPath).replace(/^(\.\.[/\\])+/, "");
    let filePath = path.join(baseDir, safeRel === "/" ? "index.html" : safeRel);

    if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
      filePath = path.join(filePath, "index.html");
    }

    if (!fs.existsSync(filePath) || !filePath.startsWith(baseDir)) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not found");
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
    fs.createReadStream(filePath).pipe(res);
  });
}

export async function startAllServers() {
  const servers = [];
  for (const cfg of SITE_PORTS) {
    const srv = createStaticServer(cfg.dir);
    await new Promise((resolve) => srv.listen(cfg.port, "127.0.0.1", resolve));
    servers.push({ ...cfg, server: srv });
  }
  return servers;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const running = await startAllServers();
  console.log("WayWeave 4-Origin Open Agentic Web dev servers running:");
  for (const s of running) {
    console.log(`  - ${s.name.padEnd(14)} -> http://localhost:${s.port}/`);
  }
  console.log("\nOpen http://localhost:8090/ in your browser.");
}
