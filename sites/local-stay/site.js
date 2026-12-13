// language: JavaScript (ES Module), file: sites/local-stay/site.js, runtime: Browser
import { STAYS, searchDirectStays, negotiateDirectQuote } from "./js/stay-data.js?v=20261212";
import { fetchLiveDestinationContext, formatLocalPrice } from "./js/live-data.js?v=20261213a";

const destSel = document.getElementById("stay-dest");
const list = document.getElementById("stay-list");
const quoteOut = document.getElementById("quote-out");

function renderCatalog(filterCode = "", liveCtx = null) {
  const items = (filterCode ? searchDirectStays({ destinationCode: filterCode, guests: 1 }).stays : STAYS).map((s) => {
    if (liveCtx?.capital && String(s.id || "").startsWith("coop-")) {
      return { ...s, city: liveCtx.capital, name: `${liveCtx.capital} Heritage Guesthouse` };
    }
    return s;
  });
  list.innerHTML = items.map((s) => {
    const localNight = liveCtx ? formatLocalPrice(s.baseNightlyUsd, liveCtx) : "";
    return `
    <div class="stay-item">
      <strong>${s.name}</strong> <span style="font-size:12px;color:#6e5844">(${s.city})</span><br/>
      <span class="price">$${s.baseNightlyUsd}/night direct${localNight ? ` (${localNight})` : ""}</span>
      <span class="strike">$${s.otaTypicalNightlyUsd} typical platform</span><br/>
      <span style="font-size:13px;color:#6e5844">${s.perks.join(" · ")}</span>
    </div>
  `;
  }).join("");
}

async function runDirectNegotiation() {
  const destCode = destSel?.value || "JP";
  const nights = Math.max(1, Number(document.getElementById("stay-nights")?.value) || 6);
  const guests = Math.max(1, Number(document.getElementById("stay-guests")?.value) || 2);
  const targetBudgetUsd = Math.max(0, Number(document.getElementById("stay-budget")?.value) || 0);

  const liveCtx = destCode ? await fetchLiveDestinationContext(destCode) : null;
  renderCatalog(destSel?.value || "", liveCtx);
  const matches = searchDirectStays({ destinationCode: destCode || "JP", guests }).stays;
  let pick = matches[0];
  if (matches.length > 1 && targetBudgetUsd > 0) {
    const scored = matches.map((s) => ({
      stay: s,
      quote: negotiateDirectQuote({ stayId: s.id, nights, guests, targetBudgetUsd }),
    })).filter((x) => x.quote?.ok);
    const withinBudget = scored.filter((x) => x.quote.directNegotiatedTotalUsd <= targetBudgetUsd);
    if (withinBudget.length > 0) {
      withinBudget.sort((a, b) => b.quote.directNegotiatedTotalUsd - a.quote.directNegotiatedTotalUsd);
      pick = withinBudget[0].stay;
    } else if (scored.length > 0) {
      scored.sort((a, b) => a.quote.directNegotiatedTotalUsd - b.quote.directNegotiatedTotalUsd);
      pick = scored[0].stay;
    }
  }
  if (!pick) {
    quoteOut.hidden = false;
    quoteOut.textContent = "No matching boutique stay for that guest count.";
    return;
  }
  const q = negotiateDirectQuote({ stayId: pick.id, nights, guests, targetBudgetUsd });
  if (q.ok && liveCtx?.capital && String(q.stayId || "").startsWith("coop-")) {
    q.city = liveCtx.capital;
    q.stayName = `${liveCtx.capital} Heritage Guesthouse`;
  }
  const localTotal = q.ok ? formatLocalPrice(q.directNegotiatedTotalUsd, liveCtx) : "";
  const weatherNote = liveCtx?.weather ? ` · ${liveCtx.weather.place} now: ${liveCtx.weather.tempC}°C ${liveCtx.weather.condition}` : "";
  quoteOut.hidden = false;
  quoteOut.innerHTML = q.ok
    ? `<strong>${q.stayName} (${q.city})</strong>: <span style="color:#c2410c;font-weight:700;">$${q.directNegotiatedTotalUsd} direct</span>${localTotal ? ` (${localTotal})` : ""} for ${q.nights} nights (Save $${q.estimatedSavingsVsPlatformUsd} vs OTA)<br/>
       <span style="color:#6e5844;">${q.negotiationNote} Bonus: ${q.includedBonus}. Hold: <code>${q.holdCode}</code></span><br/>
       <span style="font-size:11px;color:#786452;">Source: Direct Cooperative Simulation · Live FX open.er-api.com · World Countries CDN${weatherNote}</span>`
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
