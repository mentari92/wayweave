// language: JavaScript (ES Module), file: sites/local-stay/site.js, runtime: Browser
import { STAYS, searchDirectStays, negotiateDirectQuote } from "./js/stay-data.js?v=20261212";

const destSel = document.getElementById("stay-dest");
const list = document.getElementById("stay-list");
const quoteOut = document.getElementById("quote-out");

function renderCatalog(filterCode = "") {
  const items = filterCode ? searchDirectStays({ destinationCode: filterCode, guests: 1 }).stays : STAYS;
  list.innerHTML = items.map((s) => `
    <div class="stay-item">
      <strong>${s.name}</strong> <span style="font-size:12px;color:#6e5844">(${s.city})</span><br/>
      <span class="price">$${s.baseNightlyUsd}/night direct</span>
      <span class="strike">$${s.otaTypicalNightlyUsd} typical platform</span><br/>
      <span style="font-size:13px;color:#6e5844">${s.perks.join(" · ")}</span>
    </div>
  `).join("");
}

function runDirectNegotiation() {
  const destCode = destSel?.value || "JP";
  const nights = Math.max(1, Number(document.getElementById("stay-nights")?.value) || 6);
  const guests = Math.max(1, Number(document.getElementById("stay-guests")?.value) || 2);
  const targetBudgetUsd = Math.max(0, Number(document.getElementById("stay-budget")?.value) || 0);

  renderCatalog(destSel?.value || "");
  const matches = searchDirectStays({ destinationCode: destCode || "JP", guests }).stays;
  const pick = matches[0];
  if (!pick) {
    quoteOut.hidden = false;
    quoteOut.textContent = "No matching boutique stay for that guest count.";
    return;
  }
  const q = negotiateDirectQuote({ stayId: pick.id, nights, guests, targetBudgetUsd });
  quoteOut.hidden = false;
  quoteOut.innerHTML = q.ok
    ? `<strong>${q.stayName} (${q.city})</strong>: <span style="color:#c2410c;font-weight:700;">$${q.directNegotiatedTotalUsd} direct</span> for ${q.nights} nights (Save $${q.estimatedSavingsVsPlatformUsd} vs OTA)<br/>
       <span style="color:#6e5844;">${q.negotiationNote} Bonus: ${q.includedBonus}. Hold: <code>${q.holdCode}</code></span>`
    : q.reason;
}

async function initDestinations() {
  if (!destSel) return;
  try {
    const visaMod = await import("https://visadesk.mentarich.com/js/visa-data.js?v=20261212");
    if (Array.isArray(visaMod.DESTINATIONS)) {
      destSel.innerHTML = `<option value="">Featured Flagship Stays (19)</option>` +
        visaMod.DESTINATIONS.map((d) => `<option value="${d.code}">${d.name} (${d.code})</option>`).join("");
      destSel.value = "JP";
      return;
    }
  } catch (err) {
    console.warn("Using local destination fallback:", err);
  }
  const uniqueDests = Array.from(new Map(STAYS.map((s) => [s.destinationCode, `${s.city} (${s.destinationCode})`])).entries());
  destSel.innerHTML = `<option value="">All Featured Stays</option>` +
    uniqueDests.map(([code, label]) => `<option value="${code}">${label}</option>`).join("");
  destSel.value = "JP";
}

document.getElementById("quote-btn")?.addEventListener("click", runDirectNegotiation);
destSel?.addEventListener("change", runDirectNegotiation);

initDestinations().then(() => {
  renderCatalog("JP");
  runDirectNegotiation();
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
      ? "Runtime active (MVP 0.3). Connect OpenRouter or Otari below to negotiate via chat, or use the direct calculator above."
      : "LocalStay agent connected.";
  } catch (err) {
    status.textContent = "Direct stay calculator active.";
    console.error("LocalStay runtime error:", err);
  }
}

bootRuntime();
