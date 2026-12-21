// language: JavaScript (ES Module), file: sites/wayweave-hub/js/verify.js, runtime: Browser
import { verifyAttestationEnvelope } from "./crypto-trust.js?v=20261221b";

function esc(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

async function sha256Hex(text) {
  const bytes = new TextEncoder().encode(text);
  const buf = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function verifyReceiptJson() {
  const input = document.getElementById("receipt-input");
  const summary = document.getElementById("verify-summary");
  const out = document.getElementById("verify-results");
  out.innerHTML = "";

  let data;
  try {
    data = JSON.parse(input.value.trim());
  } catch (err) {
    summary.textContent = `Invalid JSON: ${err.message}`;
    summary.style.color = "#be123c";
    return;
  }

  const list = Array.isArray(data?.receipts) ? data.receipts : [];
  if (list.length === 0) {
    summary.textContent = "No receipts array found in JSON.";
    summary.style.color = "#be123c";
    return;
  }

  let matched = 0;
  const rows = [];
  for (const item of list) {
    const computed = await sha256Hex(String(item.rawJson || ""));
    const ok = computed === String(item.sha256 || "").toLowerCase();
    if (ok) matched++;
    rows.push(`
      <div style="border-top:1px solid var(--rule);padding:16px 0;">
        <div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:center;">
          <strong>${esc(item.peerOrigin)} · ${esc(item.action)}</strong>
          <span class="stamp-inline" style="color:${ok ? "#3f6212" : "#be123c"};border-color:${ok ? "#3f6212" : "#be123c"};">${ok ? "SHA-256 MATCH" : "MISMATCH"}</span>
        </div>
        <div style="font-family:var(--mono);font-size:11px;color:var(--muted);margin-top:8px;word-break:break-all;">
          <div>Recorded: ${esc(item.sha256)}</div>
          <div>Computed: ${esc(computed)}</div>
        </div>
      </div>
    `);
  }

  // Verify embedded build-time ECDSA P-256 Origin Attestations via Web Crypto
  const attList = Array.isArray(data?.attestations) ? data.attestations : [];
  let attVerified = 0;
  const attRows = [];
  for (const entry of attList) {
    const check = await verifyAttestationEnvelope(entry.jwk, entry.attestation, entry.peerOrigin);
    if (check.ok) attVerified++;
    const artifactsCount = check.artifacts ? Object.keys(check.artifacts).length : 0;
    attRows.push(`
      <div style="border-top:1px solid var(--rule);padding:16px 0;">
        <div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:center;">
          <strong>${esc(entry.peerOrigin)} · Key ${esc(entry.keyId || check.keyId)}</strong>
          <span class="stamp-inline" style="color:${check.ok ? "#3f6212" : "#be123c"};border-color:${check.ok ? "#3f6212" : "#be123c"};">${check.ok ? "ECDSA P-256 VALID" : "INVALID SIG"}</span>
        </div>
        <div style="font-family:var(--mono);font-size:11px;color:var(--muted);margin-top:8px;word-break:break-all;">
          <div>Algorithm: ${esc(entry.algorithm || "ECDSA-P256-SHA256")} · Signed: ${esc(check.signedAt || "unknown")} · ${artifactsCount} attested artifact(s)</div>
          <div>Status: ${esc(check.reason)}</div>
        </div>
      </div>
    `);
  }

  const consentNote = data.consent?.approvedAt
    ? `Consent approved ${esc(data.consent.approvedAt)} for ${(data.consent.approvedOrigins || []).map(esc).join(", ")}`
    : "No consent metadata included";

  const attSection = attRows.length
    ? `<h3 style="margin:24px 0 8px;font-size:16px;">Origin ECDSA P-256 Attestations</h3>${attRows.join("")}`
    : "";

  out.innerHTML = `<div class="quiet-meta" style="margin-bottom:12px;">${consentNote}</div>${rows.join("")}${attSection}`;
  const attSummary = attList.length ? ` · ${attVerified}/${attList.length} ECDSA P-256 origin signature(s) valid.` : ".";
  summary.textContent = `${matched}/${list.length} peer payload(s) verified (SHA-256)${attSummary}`;
  summary.style.color = matched === list.length && attVerified === attList.length ? "#3f6212" : "#be123c";
}

function loadFromSession() {
  const saved = sessionStorage.getItem("wayweave_last_receipt");
  const input = document.getElementById("receipt-input");
  const summary = document.getElementById("verify-summary");
  if (!saved) {
    summary.textContent = "No receipt found in this browser session yet. Run Direct Trip first.";
    return;
  }
  input.value = saved;
  verifyReceiptJson();
}

document.getElementById("verify-btn")?.addEventListener("click", verifyReceiptJson);
document.getElementById("load-session-btn")?.addEventListener("click", loadFromSession);

if (sessionStorage.getItem("wayweave_last_receipt")) {
  loadFromSession();
}
