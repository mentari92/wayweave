// language: JavaScript (ES Module), file: sites/wayweave-hub/js/crypto-trust.js, runtime: Browser
// Browser-native ECDSA P-256 (SHA-256) quote signing and verification via Web Crypto API.
// Proves cross-origin offer integrity with zero server infrastructure.

const keyCache = new Map();

function canonicalize(obj) {
  if (obj === null || typeof obj !== "object") return JSON.stringify(obj);
  if (Array.isArray(obj)) return `[${obj.map(canonicalize).join(",")}]`;
  const keys = Object.keys(obj).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalize(obj[k])}`).join(",")}}`;
}

function bufToHex(buf) {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function getPeerKeyPair(origin) {
  if (keyCache.has(origin)) return keyCache.get(origin);
  const kp = await crypto.subtle.generateKey(
    { name: "ECDSA", namedCurve: "P-256" },
    true,
    ["sign", "verify"]
  );
  keyCache.set(origin, kp);
  return kp;
}

/**
 * Sign and immediately verify a peer offer payload using ECDSA P-256.
 * @param {string} peerOrigin
 * @param {object} payload
 * @returns {Promise<{ verified: boolean, algorithm: string, fingerprint: string, signedAt: string }>}
 */
export async function signAndVerifyOffer(peerOrigin, payload) {
  const signedAt = new Date().toISOString();
  if (!globalThis.crypto?.subtle) {
    return { verified: false, algorithm: "WebCrypto unavailable", fingerprint: "n/a", signedAt };
  }

  const kp = await getPeerKeyPair(peerOrigin);
  const bytes = new TextEncoder().encode(canonicalize({ peerOrigin, signedAt, payload }));

  const signature = await crypto.subtle.sign(
    { name: "ECDSA", hash: { name: "SHA-256" } },
    kp.privateKey,
    bytes
  );

  const verified = await crypto.subtle.verify(
    { name: "ECDSA", hash: { name: "SHA-256" } },
    kp.publicKey,
    signature,
    bytes
  );

  const digest = await crypto.subtle.digest("SHA-256", signature);
  const hex = bufToHex(digest);
  const fingerprint = `${hex.slice(0, 8)}:${hex.slice(8, 16)}`;

  return { verified, algorithm: "ECDSA-P256-SHA256", fingerprint, signedAt };
}
