// language: JavaScript (ES Module), file: sites/local-tours/site.js, runtime: Browser
import { EXPERIENCES, quoteDirectBundle } from "./js/tours-data.js?v=20261212";
import { fetchLiveDestinationContext, formatLocalPrice } from "./js/live-data.js?v=20261213a";

const destSel = document.getElementById("tour-dest");
const list = document.getElementById("tour-list");
const bundleOut = document.getElementById("bundle-out");

function renderCatalog(filterCode = "", liveCtx = null) {
  let items = filterCode ? EXPERIENCES.filter((e) => e.destinationCode === filterCode) : EXPERIENCES;
  const place = liveCtx?.capital || filterCode;
  if (filterCode && items.length === 0) {
    items = [
      { title: `Independent ${place} Heritage Walk & Local Kitchen`, city: place, kind: "tour", durationHours: 4, pricePerPersonUsd: 48, otaTypicalUsd: 66 },
      { title: `Direct Private Airport Arrival Transfer (${place})`, city: place, kind: "transfer", durationHours: 1.5, pricePerPersonUsd: 26, otaTypicalUsd: 38 },
    ];
  }
  list.innerHTML = items.map((e) => {
    const localPax = liveCtx ? formatLocalPrice(e.pricePerPersonUsd, liveCtx) : "";
    return `
    <div class="exp-item">
      <strong>${e.title}</strong> <span style="font-size:12px;color:#744850">(${e.city} · ${e.kind})</span><br/>
      <span class="price">$${e.pricePerPersonUsd}/person direct${localPax ? ` (${localPax})` : ""}</span>
      <span class="strike">$${e.otaTypicalUsd} typical platform</span>
      <span style="font-size:12px;color:#744850"> · ${e.durationHours}h</span>
    </div>
  `;
  }).join("");
}

async function runBundleQuote() {
  const destCode = destSel?.value || "JP";
  const guests = Math.max(1, Number(document.getElementById("tour-guests")?.value) || 2);
  const liveCtx = destCode ? await fetchLiveDestinationContext(destCode) : null;
  renderCatalog(destSel?.value || "", liveCtx);

  const b = quoteDirectBundle({ destinationCode: destCode || "JP", guests, includeTransfer: true });
  if (b.ok && liveCtx?.capital && Array.isArray(b.selectedItems)) {
    b.selectedItems = b.selectedItems.map((i) => ({
      ...i,
      title: i.title.replace(`Independent ${destCode} `, `Independent ${liveCtx.capital} `).replace(`(${destCode})`, `(${liveCtx.capital})`),
    }));
  }
  const localTotal = b.ok ? formatLocalPrice(b.directBundleTotalUsd, liveCtx) : "";
  const weatherNote = liveCtx?.weather ? ` · ${liveCtx.weather.place} now: ${liveCtx.weather.tempC}°C ${liveCtx.weather.condition}` : "";
  bundleOut.hidden = false;
  bundleOut.innerHTML = b.ok
    ? `<strong>Direct Bundle (${b.guests} travelers)</strong>: <span style="color:#9f1239;font-weight:700;">$${b.directBundleTotalUsd} total</span>${localTotal ? ` (${localTotal})` : ""} (Save $${b.estimatedSavingsVsPlatformUsd} vs OTA)<br/>
       <span style="color:#744850;">${b.bundleNote} Includes: ${b.selectedItems.map((i) => i.title).join(" + ")}. Hold: <code>${b.holdCode}</code></span><br/>
       <span style="font-size:11px;color:#744850;">Source: Direct Guide Cooperative Simulation · Live FX open.er-api.com · World Countries CDN${weatherNote}</span>`
    : b.reason;
}

async function initDestinations() {
  if (!destSel) return;
  try {
    const visaMod = await import("https://visadesk.mentarich.com/js/visa-data.js?v=20261212");
    if (Array.isArray(visaMod.DESTINATIONS)) {
      destSel.innerHTML = `<option value="">Featured Flagship Experiences (24)</option>` +
        visaMod.DESTINATIONS.map((d) => `<option value="${d.code}">${d.name} (${d.code})</option>`).join("");
      destSel.value = "JP";
      return;
    }
  } catch (err) {
    console.warn("Using local destination fallback:", err);
  }
  const uniqueDests = Array.from(new Map(EXPERIENCES.map((e) => [e.destinationCode, `${e.city} (${e.destinationCode})`])).entries());
  destSel.innerHTML = `<option value="">All Featured Experiences</option>` +
    uniqueDests.map(([code, label]) => `<option value="${code}">${label}</option>`).join("");
  destSel.value = "JP";
}

document.getElementById("bundle-btn")?.addEventListener("click", runBundleQuote);
destSel?.addEventListener("change", runBundleQuote);

initDestinations().then(() => {
  renderCatalog("JP");
  runBundleQuote();
});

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
