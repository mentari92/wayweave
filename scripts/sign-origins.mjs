// language: JavaScript (ES Module), file: scripts/sign-origins.mjs, runtime: Node 20+
// Build-time offline ECDSA P-256 signing for WayWeave static peer origins.
// Private keys stay in .keys/ (gitignored) and are NEVER shipped to any browser.
// Only public JWKs (.well-known/wayweave-jwk.json) and signed attestations
// (.well-known/wayweave-attestation.json) are written into sites/.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const keysDir = path.join(root, ".keys");
fs.mkdirSync(keysDir, { recursive: true });

const TARGETS = [
  {
    site: "visa-desk",
    origin: "https://visadesk.mentarich.com/",
    keyId: "visadesk-p256-2026-12",
    artifacts: ["js/visa-data.js", "site-actions.js", "agent-manifest.json"],
  },
  {
    site: "local-stay",
    origin: "https://localstay.mentarich.com/",
    keyId: "localstay-p256-2026-12",
    artifacts: ["js/stay-data.js", "site-actions.js", "agent-manifest.json"],
  },
  {
    site: "local-tours",
    origin: "https://localtours.mentarich.com/",
    keyId: "localtours-p256-2026-12",
    artifacts: ["js/tours-data.js", "site-actions.js", "agent-manifest.json"],
  },
];

function sha256File(filePath) {
  const buf = fs.readFileSync(filePath);
  return crypto.createHash("sha256").update(buf).digest("hex");
}

function loadOrCreateKeyPair(site) {
  const privPath = path.join(keysDir, `${site}-ecdsa-p256.pem`);
  if (fs.existsSync(privPath)) {
    const privateKey = crypto.createPrivateKey(fs.readFileSync(privPath, "utf8"));
    const publicKey = crypto.createPublicKey(privateKey);
    return { privateKey, publicKey };
  }
  const { privateKey, publicKey } = crypto.generateKeyPairSync("ec", { namedCurve: "P-256" });
  fs.writeFileSync(privPath, privateKey.export({ type: "pkcs8", format: "pem" }), { mode: 0o600 });
  return { privateKey, publicKey };
}

for (const target of TARGETS) {
  const siteDir = path.join(root, "sites", target.site);
  const wellKnownDir = path.join(siteDir, ".well-known");
  fs.mkdirSync(wellKnownDir, { recursive: true });

  const { privateKey, publicKey } = loadOrCreateKeyPair(target.site);
  const publicJwk = {
    ...publicKey.export({ format: "jwk" }),
    kid: target.keyId,
    alg: "ES256",
    use: "sig",
    key_ops: ["verify"],
    ext: true,
  };

  const artifacts = {};
  for (const rel of target.artifacts) {
    const abs = path.join(siteDir, rel);
    if (!fs.existsSync(abs)) {
      throw new Error(`Missing artifact for signing: ${abs}`);
    }
    artifacts[rel] = sha256File(abs);
  }

  const payload = {
    schema: "wayweave-origin-attestation-v1",
    origin: target.origin,
    algorithm: "ECDSA-P256-SHA256",
    keyId: target.keyId,
    signedAt: new Date().toISOString(),
    artifacts,
  };
  const payloadJson = JSON.stringify(payload);
  const signature = crypto.sign("sha256", Buffer.from(payloadJson, "utf8"), {
    key: privateKey,
    dsaEncoding: "ieee-p1363",
  });

  const attestation = {
    schema: "wayweave-origin-attestation-envelope-v1",
    keyId: target.keyId,
    algorithm: "ECDSA-P256-SHA256",
    jwkUrl: "./wayweave-jwk.json",
    payloadJson,
    signatureBase64Url: signature.toString("base64url"),
  };

  fs.writeFileSync(path.join(wellKnownDir, "wayweave-jwk.json"), JSON.stringify(publicJwk, null, 2) + "\n");
  fs.writeFileSync(path.join(wellKnownDir, "wayweave-attestation.json"), JSON.stringify(attestation, null, 2) + "\n");
  console.log(`Signed ${target.site} (${target.keyId}): ${Object.keys(artifacts).length} artifacts attested.`);
}
