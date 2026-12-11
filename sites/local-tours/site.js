// language: JavaScript (ES Module), file: sites/local-tours/site.js, runtime: Browser
import { EXPERIENCES, quoteDirectBundle } from "./js/tours-data.js";

const destSel = document.getElementById("tour-dest");
const list = document.getElementById("tour-list");
const bundleOut = document.getElementById("bundle-out");

const uniqueDests = Array.from(new Map(EXPERIENCES.map((e) => [e.destinationCode, `${e.city} (${e.destinationCode})`])).entries());
if (destSel) {
  destSel.innerHTML = `<option value="">All 18 Destinations</option>` +
    uniqueDests.map(([code, label]) => `<option value="${code}">${label}</option>`).join("");
  destSel.value = "JP";
}

function renderCatalog(filterCode = "") {
  const items = filterCode ? EXPERIENCES.filter((e) => e.destinationCode === filterCode) : EXPERIENCES;
  list.innerHTML = items.map((e) => `
    <div class="exp-item">
      <strong>${e.title}</strong> <span style="font-size:12px;color:#744850">(${e.city} · ${e.kind})</span><br/>
      <span class="price">$${e.pricePerPersonUsd}/person direct</span>
      <span class="strike">$${e.otaTypicalUsd} typical platform</span>
      <span style="font-size:12px;color:#744850"> · ${e.durationHours}h</span>
    </div>
  `).join("");
}

function runBundleQuote() {
  const destCode = destSel?.value || "JP";
  const guests = Math.max(1, Number(document.getElementById("tour-guests")?.value) || 2);
  renderCatalog(destSel?.value || "");

  const b = quoteDirectBundle({ destinationCode: destCode || "JP", guests, includeTransfer: true });
  bundleOut.hidden = false;
  bundleOut.innerHTML = b.ok
    ? `<strong>Direct Bundle (${b.guests} travelers)</strong>: <span style="color:#9f1239;font-weight:700;">$${b.directBundleTotalUsd} total</span> (Save $${b.estimatedSavingsVsPlatformUsd} vs OTA)<br/>
       <span style="color:#744850;">${b.bundleNote} Includes: ${b.selectedItems.map((i) => i.title).join(" + ")}. Hold: <code>${b.holdCode}</code></span>`
    : b.reason;
}

document.getElementById("bundle-btn")?.addEventListener("click", runBundleQuote);
destSel?.addEventListener("change", () => renderCatalog(destSel.value));
renderCatalog("JP");
runBundleQuote();

async function bootRuntime() {
  const status = document.getElementById("assistant-status");
  const siteBase = new URL("./", import.meta.url).href;
  try {
    const { boot } = await import("./runtime/index.js");
    const booted = await boot("#agent-app", {
      originUrl: siteBase,
      sandboxWorkerUrl: new URL("runtime/sandbox-worker.js", siteBase).href,
    });
    const needsKey = !booted.engine.mockLLM && (!booted.engine.byokKey || booted.engine.byokKey === "demo");
    status.textContent = needsKey
      ? "Runtime active (MVP 0.3). Connect OpenRouter or Otari below to chat, or use the direct bundle calculator above."
      : "LocalTours agent connected.";
  } catch (err) {
    status.textContent = "Direct bundle calculator active.";
    console.error("LocalTours runtime error:", err);
  }
}

bootRuntime();
