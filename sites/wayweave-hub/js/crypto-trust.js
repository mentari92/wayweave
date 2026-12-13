// language: JavaScript (ES Module), file: sites/wayweave-hub/js/crypto-trust.js, runtime: Browser
// Browser-native Web Crypto SHA-256 digest over the exact raw JSON string received from a peer bridge.

function toHex(buffer) {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * Compute a deterministic SHA-256 digest of the exact raw JSON string received over a peer bridge.
 * Unsigned: proves integrity of what the hub received and printed, verifiable in verify.html.
 * @param {string} peerOrigin
 * @param {string} action
 * @param {object} payload
 */
export async function computeOfferDigest(peerOrigin, action, payload) {
  const rawJson = JSON.stringify(payload);
  if (!globalThis.crypto?.subtle) {
    return { ok: false, algorithm: "SHA-256 (unavailable)", peerOrigin, action, rawJson, fullHex: "", fingerprint: "unavailable" };
  }
  const bytes = new TextEncoder().encode(rawJson);
  const hashBuf = await crypto.subtle.digest("SHA-256", bytes);
  const fullHex = toHex(hashBuf);
  return {
    ok: true,
    algorithm: "SHA-256",
    peerOrigin,
    action,
    rawJson,
    fullHex,
    fingerprint: `${fullHex.slice(0, 8)}:${fullHex.slice(-8)}`,
  };
}
