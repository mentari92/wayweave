// language: JavaScript (ES Module), file: scripts/sync-runtime.mjs, runtime: Node 18+
// Copies the official WWAW MVP 0.3 browser runtime, bespoke editorial photos,
// and reusable wayweave-validator module into all 4 self-contained static sites.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const runtimeSrc = path.join(root, "packages", "runtime");
const validatorSrc = path.join(root, "packages", "wayweave-validator", "index.js");
const imagesSrc = path.join(root, "assets", "images");

const sites = ["wayweave-hub", "visa-desk", "local-stay", "local-tours"];

for (const site of sites) {
  const dest = path.join(root, "sites", site, "runtime");
  fs.rmSync(dest, { recursive: true, force: true });
  fs.cpSync(runtimeSrc, dest, { recursive: true });
}

// Copy bespoke editorial photos into each site so every static bundle is 100% self-contained
const imgMap = {
  "wayweave-hub": ["kyoto-hero.jpg", "kyoto-ryokan.jpg", "kyoto-walk.jpg", "visa-desk-hero.jpg", "wayweave-logo.png"],
  "visa-desk": ["visa-desk-hero.jpg", "wayweave-logo.png"],
  "local-stay": ["kyoto-ryokan.jpg", "wayweave-logo.png"],
  "local-tours": ["kyoto-walk.jpg", "wayweave-logo.png"],
};

if (fs.existsSync(imagesSrc)) {
  for (const [site, files] of Object.entries(imgMap)) {
    const imgDir = path.join(root, "sites", site, "img");
    fs.mkdirSync(imgDir, { recursive: true });
    for (const f of files) {
      const srcFile = path.join(imagesSrc, f);
      if (fs.existsSync(srcFile)) {
        fs.copyFileSync(srcFile, path.join(imgDir, f));
      }
    }
  }
}

const hubValidatorDest = path.join(root, "sites", "wayweave-hub", "js", "validator.js");
fs.mkdirSync(path.dirname(hubValidatorDest), { recursive: true });
fs.copyFileSync(validatorSrc, hubValidatorDest);

const hubConfigDest = path.join(root, "sites", "wayweave-hub", "js", "config.js");
if (!fs.existsSync(hubConfigDest)) {
  fs.writeFileSync(
    hubConfigDest,
    `export const PEER_ORIGINS = {\n  visa: "http://localhost:8091/",\n  stay: "http://localhost:8092/",\n  tours: "http://localhost:8093/",\n};\n`
  );
}

console.log(`Synced official runtime/, editorial images, and wayweave-validator across ${sites.length} sites.`);
