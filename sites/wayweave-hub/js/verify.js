// language: JavaScript (ES Module), file: sites/wayweave-hub/js/verify.js, runtime: Browser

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

  const consentNote = data.consent?.approvedAt
    ? `Consent approved ${esc(data.consent.approvedAt)} for ${(data.consent.approvedOrigins || []).map(esc).join(", ")}`
    : "No consent metadata included";

  out.innerHTML = `<div class="quiet-meta" style="margin-bottom:12px;">${consentNote}</div>` + rows.join("");
  summary.textContent = `${matched}/${list.length} peer payloads verified cleanly (SHA-256).`;
  summary.style.color = matched === list.length ? "#3f6212" : "#be123c";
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
