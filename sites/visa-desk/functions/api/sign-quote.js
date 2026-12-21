// language: JavaScript (ES Module), file: sites/visa-desk/functions/api/sign-quote.js, runtime: Cloudflare Pages Function
// Zero-cost edge per-response ECDSA P-256 signer for VisaDesk quotes.
// Generates an ephemeral session keypair (or uses env.VISADESK_P256_PRIVATE_JWK when configured)
// so callers can cryptographically verify individual live quote responses in addition to build-time attestations.

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
};

function bytesToBase64Url(bytes) {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function onRequestPost(context) {
  try {
    const body = await context.request.json();
    const passportCode = String(body?.passportCode || "").toUpperCase();
    const destinationCode = String(body?.destinationCode || "").toUpperCase();
    const payloadSha256 = String(body?.payloadSha256 || "").toLowerCase();
    if (!/^[A-Z]{2}$/.test(passportCode) || !/^[A-Z]{2}$/.test(destinationCode) || !/^[0-9a-f]{64}$/.test(payloadSha256)) {
      return new Response(JSON.stringify({ ok: false, error: "Expected ISO-2 passportCode, destinationCode, and 64-hex payloadSha256." }), {
        status: 400,
        headers: CORS_HEADERS,
      });
    }

    let privateKey;
    let publicJwk;
    let keyMode = "ephemeral-edge-p256";
    if (context.env?.VISADESK_P256_PRIVATE_JWK) {
      const parsedPriv = JSON.parse(context.env.VISADESK_P256_PRIVATE_JWK);
      privateKey = await crypto.subtle.importKey("jwk", parsedPriv, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
      const { d, ...pub } = parsedPriv;
      publicJwk = { ...pub, key_ops: ["verify"], ext: true };
      keyMode = "persistent-edge-p256";
    } else {
      const kp = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
      privateKey = kp.privateKey;
      publicJwk = { ...(await crypto.subtle.exportKey("jwk", kp.publicKey)), alg: "ES256", use: "sig", key_ops: ["verify"], ext: true };
    }

    const signedPayload = {
      schema: "visadesk-live-quote-signature-v1",
      origin: new URL(context.request.url).origin + "/",
      passportCode,
      destinationCode,
      payloadSha256,
      issuedAt: new Date().toISOString(),
      keyMode,
    };
    const payloadJson = JSON.stringify(signedPayload);
    const sigBuf = await crypto.subtle.sign(
      { name: "ECDSA", hash: "SHA-256" },
      privateKey,
      new TextEncoder().encode(payloadJson),
    );

    return new Response(JSON.stringify({
      ok: true,
      algorithm: "ECDSA-P256-SHA256",
      keyMode,
      publicJwk,
      payloadJson,
      signatureBase64Url: bytesToBase64Url(new Uint8Array(sigBuf)),
    }), { status: 200, headers: CORS_HEADERS });
  } catch (err) {
    return new Response(JSON.stringify({ ok: false, error: err.message || "Signing failed" }), {
      status: 500,
      headers: CORS_HEADERS,
    });
  }
}
