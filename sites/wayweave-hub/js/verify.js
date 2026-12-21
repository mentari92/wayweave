// language: JavaScript (ES Module), file: sites/wayweave-hub/js/verify.js, runtime: Browser
import {
  sha256Hex,
  computeReceiptChainRoot,
  verifyAttestationEnvelope,
} from "./crypto-trust.js?v=20261222a";

let originalReceiptSnapshot = "";

function esc(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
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
          <span class="stamp-inline" style="color:${ok ? "#3f6212" : "#be123c"};border-color:${ok ? "#3f6212" : "#be123c"};">${ok ? "SHA-256 MATCH" : "TAMPERED · MISMATCH"}</span>
        </div>
        <div style="font-family:var(--mono);font-size:11px;color:var(--muted);margin-top:8px;word-break:break-all;">
          <div>Recorded: ${esc(item.sha256)}</div>
          <div style="color:${ok ? "var(--muted)" : "#be123c"};font-weight:${ok ? "400" : "600"};">Computed: ${esc(computed)}</div>
        </div>
      </div>
    `);
  }

  // Verify embedded ECDSA P-256 Origin Attestations via Web Crypto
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
          <span class="stamp-inline" style="color:${check.ok ? "#3f6212" : "#be123c"};border-color:${check.ok ? "#3f6212" : "#be123c"};">${check.ok ? "ECDSA P-256 VALID" : "TAMPERED · INVALID SIG"}</span>
        </div>
        <div style="font-family:var(--mono);font-size:11px;color:var(--muted);margin-top:8px;word-break:break-all;">
          <div>Algorithm: ${esc(entry.algorithm || "ECDSA-P256-SHA256")} · Signed: ${esc(check.signedAt || "unknown")} · ${artifactsCount} attested artifact(s)</div>
          <div style="color:${check.ok ? "var(--muted)" : "#be123c"};font-weight:${check.ok ? "400" : "600"};">Status: ${esc(check.reason)}</div>
        </div>
      </div>
    `);
  }

  // Verify receipt chain root if present
  let chainHtml = "";
  let chainOk = true;
  if (data.chainRootSha256) {
    const computedRoot = await computeReceiptChainRoot({
      consent: data.consent,
      receipts: list,
      attestations: attList,
    });
    chainOk = computedRoot === String(data.chainRootSha256).toLowerCase() && matched === list.length && attVerified === attList.length;
    chainHtml = `
      <div style="border:1px solid ${chainOk ? "#3f6212" : "#be123c"};background:${chainOk ? "#f7fee7" : "#fff1f2"};padding:12px 16px;margin-bottom:18px;font-family:var(--mono);font-size:11.5px;word-break:break-all;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:4px;">
          <strong style="color:${chainOk ? "#3f6212" : "#be123c"};">RECEIPT CHAIN ROOT (CONSENT + PAYLOADS + ECDSA)</strong>
          <span class="stamp-inline" style="color:${chainOk ? "#3f6212" : "#be123c"};border-color:${chainOk ? "#3f6212" : "#be123c"};">${chainOk ? "CHAIN INTACT" : "CHAIN BROKEN"}</span>
        </div>
        <div>Recorded Root: ${esc(data.chainRootSha256)}</div>
        <div>Computed Root: ${esc(computedRoot)}</div>
      </div>
    `;
  }

  const consentNote = data.consent?.approvedAt
    ? `Consent approved ${esc(data.consent.approvedAt)} for ${(data.consent.approvedOrigins || []).map(esc).join(", ")}`
    : "No consent metadata included";

  const attSection = attRows.length
    ? `<h3 style="margin:24px 0 8px;font-size:16px;">Origin ECDSA P-256 Attestations</h3>${attRows.join("")}`
    : "";

  out.innerHTML = `${chainHtml}<div class="quiet-meta" style="margin-bottom:12px;">${consentNote}</div>${rows.join("")}${attSection}`;
  const attSummary = attList.length ? ` · ${attVerified}/${attList.length} ECDSA P-256 signature(s) valid.` : ".";
  const allOk = matched === list.length && attVerified === attList.length && chainOk;
  summary.textContent = `${matched}/${list.length} peer payload(s) verified (SHA-256)${attSummary}`;
  summary.style.color = allOk ? "#3f6212" : "#be123c";
}

function loadFromSession() {
  const saved = sessionStorage.getItem("wayweave_last_receipt");
  const input = document.getElementById("receipt-input");
  const summary = document.getElementById("verify-summary");
  const banner = document.getElementById("tamper-banner");
  const restoreBtn = document.getElementById("restore-btn");
  if (!saved) {
    summary.textContent = "No receipt found in this browser session yet. Run Direct Trip first.";
    return;
  }
  originalReceiptSnapshot = saved;
  input.value = saved;
  if (banner) banner.style.display = "none";
  if (restoreBtn) restoreBtn.hidden = true;
  verifyReceiptJson();
}

function simulateOneByteTamper() {
  const input = document.getElementById("receipt-input");
  const banner = document.getElementById("tamper-banner");
  const restoreBtn = document.getElementById("restore-btn");
  const summary = document.getElementById("verify-summary");
  const raw = input.value.trim();
  if (!raw) {
    summary.textContent = "Load a receipt first, then click Simulate 1-Byte Tamper.";
    summary.style.color = "#be123c";
    return;
  }
  let data;
  try {
    data = JSON.parse(raw);
  } catch (err) {
    summary.textContent = `Invalid JSON: ${err.message}`;
    summary.style.color = "#be123c";
    return;
  }
  if (!originalReceiptSnapshot) originalReceiptSnapshot = raw;

  const mutations = [];
  if (Array.isArray(data.receipts) && data.receipts.length > 0 && typeof data.receipts[0].rawJson === "string") {
    const orig = data.receipts[0].rawJson;
    // Flip 1 single byte in a numeric field or last character of rawJson
    const numMatch = orig.match(/(\d+)/);
    if (numMatch) {
      const n = numMatch[1];
      const flipped = String(Number(n) + 1);
      data.receipts[0].rawJson = orig.replace(n, flipped);
      mutations.push(`Payload[0] rawJson: "${n}" -> "${flipped}" (1-byte value tamper)`);
    } else {
      data.receipts[0].rawJson = orig + " ";
      mutations.push("Payload[0] rawJson: appended 1 trailing space byte");
    }
  }
  if (Array.isArray(data.attestations) && data.attestations.length > 0 && data.attestations[0]?.attestation?.payloadJson) {
    const pJson = data.attestations[0].attestation.payloadJson;
    const mutated = pJson.replace("2026-", "2027-");
    data.attestations[0].attestation.payloadJson = mutated !== pJson ? mutated : `${pJson} `;
    mutations.push("Attestation[0] payloadJson: altered 1 byte inside signed ECDSA envelope");
  }

  input.value = JSON.stringify(data, null, 2);
  if (banner) {
    banner.style.display = "block";
    banner.textContent = `1-BYTE TAMPER SIMULATION ACTIVE: ${mutations.join(" · ")}. Recomputing Web Crypto digests & ECDSA P-256...`;
  }
  if (restoreBtn) restoreBtn.hidden = false;
  verifyReceiptJson();
}

function restoreOriginalReceipt() {
  const input = document.getElementById("receipt-input");
  const banner = document.getElementById("tamper-banner");
  const restoreBtn = document.getElementById("restore-btn");
  if (!originalReceiptSnapshot) return;
  input.value = originalReceiptSnapshot;
  if (banner) banner.style.display = "none";
  if (restoreBtn) restoreBtn.hidden = true;
  verifyReceiptJson();
}

document.getElementById("verify-btn")?.addEventListener("click", verifyReceiptJson);
document.getElementById("load-session-btn")?.addEventListener("click", loadFromSession);
document.getElementById("tamper-btn")?.addEventListener("click", simulateOneByteTamper);
document.getElementById("restore-btn")?.addEventListener("click", restoreOriginalReceipt);

if (sessionStorage.getItem("wayweave_last_receipt")) {
  loadFromSession();
}
