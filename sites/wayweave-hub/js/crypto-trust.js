// language: JavaScript (ES Module), file: sites/wayweave-hub/js/crypto-trust.js, runtime: Browser
// Browser-native Web Crypto SHA-256 offer payload digest for deterministic quote receipts.

function stableStringify(value) {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  const keys = Object.keys(value).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${stableStringify(value[k])}`).join(",")}}`;
}

function toHex(buffer) {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * Compute a deterministic SHA-256 digest of a peer response exactly as received over its bridge.
 * Callers hash before any hub-side display enrichment. Unsigned: proves integrity of what the hub
 * received and printed, not who produced it.
 * @param {string} peerOrigin
 * @param {object} payload
 */
export async function computeOfferDigest(peerOrigin, payload) {
  const canonical = stableStringify({ peerOrigin, payload });
  if (!globalThis.crypto?.subtle) {
    return { ok: false, algorithm: "SHA-256 (unavailable)", fingerprint: "unavailable" };
  }
  const bytes = new TextEncoder().encode(canonical);
  const hashBuf = await crypto.subtle.digest("SHA-256", bytes);
  const fullHex = toHex(hashBuf);
  return {
    ok: true,
    algorithm: "SHA-256",
    fullHex,
    fingerprint: `${fullHex.slice(0, 8)}:${fullHex.slice(-8)}`,
  };
}
