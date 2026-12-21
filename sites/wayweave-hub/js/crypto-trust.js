// language: JavaScript (ES Module), file: sites/wayweave-hub/js/crypto-trust.js, runtime: Browser / Node 20+
// Browser-native Web Crypto SHA-256 payload digests, receipt chain roots, and ECDSA P-256 Origin Attestation verifier.

function toHex(buffer) {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function base64UrlToBytes(str) {
  const pad = "=".repeat((4 - (str.length % 4)) % 4);
  const b64 = (str + pad).replaceAll("-", "+").replaceAll("_", "/");
  const raw = atob(b64);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

export async function sha256Hex(text) {
  if (!globalThis.crypto?.subtle) return "";
  const bytes = new TextEncoder().encode(String(text ?? ""));
  const hashBuf = await crypto.subtle.digest("SHA-256", bytes);
  return toHex(hashBuf);
}

/**
 * Compute a deterministic SHA-256 digest of the exact raw JSON string received over a peer bridge.
 * Proves integrity of what the hub received and printed, independently verifiable in verify.html.
 */
export async function computeOfferDigest(peerOrigin, action, payload) {
  const rawJson = JSON.stringify(payload);
  if (!globalThis.crypto?.subtle) {
    return { ok: false, algorithm: "SHA-256 (unavailable)", peerOrigin, action, rawJson, fullHex: "", fingerprint: "unavailable" };
  }
  const fullHex = await sha256Hex(rawJson);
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

/**
 * Compute a tamper-evident SHA-256 chain root binding consent metadata, all peer payload hashes,
 * and all ECDSA P-256 attestation signatures into one canonical commitment hash.
 */
export async function computeReceiptChainRoot({ consent = {}, receipts = [], attestations = [] } = {}) {
  const canonical = JSON.stringify({
    approvedAt: consent?.approvedAt || "",
    approvedOrigins: Array.isArray(consent?.approvedOrigins) ? consent.approvedOrigins : [],
    receipts: (Array.isArray(receipts) ? receipts : []).map((r) => ({
      peerOrigin: r.peerOrigin || "",
      action: r.action || "",
      sha256: String(r.sha256 || "").toLowerCase(),
    })),
    attestations: (Array.isArray(attestations) ? attestations : []).map((a) => ({
      peerOrigin: a.peerOrigin || "",
      keyId: a.keyId || "",
      signatureBase64Url: a.attestation?.signatureBase64Url || "",
    })),
  });
  return sha256Hex(canonical);
}

/**
 * Cryptographically verify a build-time ECDSA P-256 origin attestation envelope using Web Crypto.
 * Works identically in browsers and Node 20+ with zero external libraries.
 */
export async function verifyAttestationEnvelope(jwk, attestation, expectedOrigin = null) {
  if (!globalThis.crypto?.subtle) {
    return { ok: false, reason: "Web Crypto unavailable" };
  }
  if (!jwk || !attestation?.payloadJson || !attestation?.signatureBase64Url) {
    return { ok: false, reason: "Missing JWK or attestation envelope fields" };
  }
  let payload;
  try {
    payload = JSON.parse(attestation.payloadJson);
  } catch {
    return { ok: false, reason: "Invalid attestation payloadJson" };
  }
  if (expectedOrigin) {
    const exp = new URL(expectedOrigin);
    const got = new URL(payload.origin);
    const isLocalDev = exp.hostname === "localhost" || exp.hostname === "127.0.0.1";
    if (!isLocalDev && exp.origin !== got.origin) {
      return { ok: false, reason: `Origin mismatch: expected ${exp.origin}, signed for ${got.origin}` };
    }
  }
  try {
    const key = await crypto.subtle.importKey(
      "jwk",
      jwk,
      { name: "ECDSA", namedCurve: "P-256" },
      false,
      ["verify"],
    );
    const sigBytes = base64UrlToBytes(attestation.signatureBase64Url);
    const dataBytes = new TextEncoder().encode(attestation.payloadJson);
    const valid = await crypto.subtle.verify(
      { name: "ECDSA", hash: "SHA-256" },
      key,
      sigBytes,
      dataBytes,
    );
    return {
      ok: Boolean(valid),
      reason: valid ? "ECDSA P-256 signature valid" : "ECDSA P-256 signature mismatch (payload tampered)",
      keyId: attestation.keyId || jwk.kid || "unknown",
      algorithm: attestation.algorithm || "ECDSA-P256-SHA256",
      origin: payload.origin,
      signedAt: payload.signedAt,
      artifacts: payload.artifacts || {},
    };
  } catch (err) {
    return { ok: false, reason: `ECDSA verification error: ${err.message}` };
  }
}

/**
 * Fetch and cryptographically verify a peer origin's published public JWK and attestation.
 */
export async function fetchAndVerifyOriginAttestation(peerOrigin) {
  const base = peerOrigin.endsWith("/") ? peerOrigin : `${peerOrigin}/`;
  try {
    const [jwkRes, attRes] = await Promise.all([
      fetch(`${base}.well-known/wayweave-jwk.json`, { cache: "no-store" }),
      fetch(`${base}.well-known/wayweave-attestation.json`, { cache: "no-store" }),
    ]);
    if (!jwkRes.ok || !attRes.ok) {
      return { ok: false, available: false, peerOrigin: base, reason: "Origin does not publish ECDSA attestation" };
    }
    const [jwk, attestation] = await Promise.all([jwkRes.json(), attRes.json()]);
    const check = await verifyAttestationEnvelope(jwk, attestation, base);
    return { ...check, available: true, peerOrigin: base, jwk, attestation };
  } catch (err) {
    return { ok: false, available: false, peerOrigin: base, reason: err.message };
  }
}
