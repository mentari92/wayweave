// language: JavaScript (ES Module), file: sites/wayweave-hub/site.js, runtime: Browser
import { auditAgenticSite } from "./js/validator.js?v=20261212i";
import { PEER_ORIGINS } from "./js/config.js";
import { computeOfferDigest } from "./js/crypto-trust.js?v=20261213a";
import { registerWebMcpTools } from "./js/webmcp.js";
import { fetchLiveDestinationContext, formatLocalPrice } from "./js/live-data.js?v=20261213a";
import { ActionBridgeClient } from "./runtime/action-transport.js";

const PEERS = { ...PEER_ORIGINS };
const connectedExternalPeers = [];
let weaveRunId = 0;

function esc(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

// Persistent cross-origin ActionBridgeClient pool (iframe + MessageChannel per peer origin).
// Zero peer JavaScript executes in the Hub origin.
const bridgeClients = new Map();
const bridgeQueues = new Map();

function getBridgeClient(peerBase, brand) {
  let entry = bridgeClients.get(peerBase);
  if (!entry) {
    const client = new ActionBridgeClient(`${peerBase}bridge/action-bridge.html`, brand);
    const ready = client.connect(false).then(() => client).catch((err) => {
      bridgeClients.delete(peerBase);
      client.dispose();
      throw err;
    });
    entry = { client, ready };
    bridgeClients.set(peerBase, entry);
  }
  return entry.ready;
}

function callPeerAction(peerBase, brand, actionName, args = {}) {
  const prev = bridgeQueues.get(peerBase) || Promise.resolve();
  const next = prev.catch(() => {}).then(async () => {
    const client = await getBridgeClient(peerBase, brand);
    const requestId = `ww-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    try {
      return await client.request("execute", { name: actionName, args, requestId });
    } catch (err) {
      // Reset broken bridge once on transport error
      bridgeClients.delete(peerBase);
      client.dispose();
      throw err;
    }
  });
  bridgeQueues.set(peerBase, next);
  return next;
}

window.__WAYWEAVE_PEERS__ = [
  { role: "Visa & Entry-Docs", url: PEERS.visa },
  { role: "Direct Local Stay", url: PEERS.stay },
  { role: "Local Guides & Transfers", url: PEERS.tours },
];

// Tabs
for (const btn of document.querySelectorAll(".tab-btn")) {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".panel").forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(`tab-${btn.dataset.tab}`)?.classList.add("active");
  });
}

const traceBox = document.getElementById("trace-box");
function logTrace(text, level = "ok") {
  const div = document.createElement("div");
  div.className = `trace-line trace-${level}`;
  const ts = new Date().toLocaleTimeString([], { hour12: false });
  div.textContent = `[${ts}] ${text}`;
  traceBox.appendChild(div);
  traceBox.scrollTop = traceBox.scrollHeight;
}

const pause = (ms) => new Promise((r) => setTimeout(r, ms));

function setBusyUi(busy) {
  const btn = document.getElementById("weave-btn");
  if (btn) btn.disabled = busy;
  for (const p of document.querySelectorAll(".trip-preset-btn")) {
    p.disabled = busy;
  }
}

function setPulse(active) {
  for (const id of ["pulse-visa", "pulse-stay", "pulse-tours"]) {
    document.getElementById(id)?.classList.toggle("running", active);
  }
}

function resetConstellation() {
  for (const id of ["path-visa", "path-stay", "path-tours", "path-out1", "path-out2", "path-out3"]) {
    document.getElementById(id)?.classList.remove("active");
  }
  for (const [boxId, latId] of [["box-visa", "lat-visa"], ["box-stay", "lat-stay"], ["box-tours", "lat-tours"]]) {
    document.getElementById(boxId)?.setAttribute("stroke", "#4e3426");
    const el = document.getElementById(latId);
    if (el) el.textContent = "Connecting via action-bridge...";
  }
}

async function weaveTrip(overrideArgs = null) {
  const runId = ++weaveRunId;
  const meshStatus = document.getElementById("mesh-status");

  const passportCode = overrideArgs?.passportCode || document.getElementById("ww-passport").value || "ID";
  const destinationCode = overrideArgs?.destinationCode || document.getElementById("ww-destination").value || "JP";
  const nights = Math.max(1, Number(overrideArgs?.nights || document.getElementById("ww-nights").value) || 6);
  const guests = Math.max(1, Number(overrideArgs?.guests || document.getElementById("ww-guests").value) || 2);
  const targetBudgetUsd = Math.max(0, Number(overrideArgs?.targetBudgetUsd ?? document.getElementById("ww-budget").value) || 720);

  setBusyUi(true);
  traceBox.innerHTML = `<div class="t-head">LIVE CROSS-ORIGIN ACTION-BRIDGE TRACE (WWAW MVP 0.3)</div>`;
  resetConstellation();
  setPulse(true);
  meshStatus.textContent = "Connecting 3 isolated origins...";

  logTrace(`Initiating cross-origin weave: ${passportCode} -> ${destinationCode} (${nights}n, ${guests} pax, target $${targetBudgetUsd}) [sly_data: 0 PII]`);

  try {
    // 1. Audit manifests + execute read actions inside each peer's own origin via action-bridge.html
    // Race live public APIs against 2200ms so slow venue wifi never stalls the trip brief.
    const [visaPack, stayPack, toursPack, liveCtx] = await Promise.all([
      (async () => {
        const t = performance.now();
        const [audit, visaRes] = await Promise.all([
          auditAgenticSite(PEERS.visa),
          callPeerAction(PEERS.visa, "VisaDesk", "check_visa_readiness", {
            passportCode,
            destinationCode,
            stayDays: nights,
          }),
        ]);
        return { audit, visaRes, ms: Math.max(1, Math.round(performance.now() - t)) };
      })(),
      (async () => {
        const t = performance.now();
        const [audit, staySearch] = await Promise.all([
          auditAgenticSite(PEERS.stay),
          callPeerAction(PEERS.stay, "LocalStay", "search_direct_stays", {
            destinationCode,
            guests,
          }),
        ]);
        return { audit, staySearch, ms: Math.max(1, Math.round(performance.now() - t)) };
      })(),
      (async () => {
        const t = performance.now();
        const [audit, toursRes] = await Promise.all([
          auditAgenticSite(PEERS.tours),
          callPeerAction(PEERS.tours, "LocalTours", "quote_direct_bundle", {
            destinationCode,
            guests,
            includeTransfer: true,
          }),
        ]);
        return { audit, toursRes, ms: Math.max(1, Math.round(performance.now() - t)) };
      })(),
      Promise.race([fetchLiveDestinationContext(destinationCode), pause(2200).then(() => null)]),
    ]);

    if (runId !== weaveRunId) return { ok: false, stale: true };

    const { audit: visaAudit, visaRes, ms: visaMs } = visaPack;
    const { audit: stayAudit, staySearch, ms: staySearchMs } = stayPack;
    const { audit: toursAudit, toursRes, ms: toursMs } = toursPack;

    if (!visaAudit.ok) throw new Error("VisaDesk failed MVP 0.3 audit.");
    if (!stayAudit.ok) throw new Error("LocalStay failed MVP 0.3 audit.");
    if (!toursAudit.ok) throw new Error("LocalTours failed MVP 0.3 audit.");

    logTrace(`postMessage -> ${PEERS.visa}bridge/action-bridge.html [check_visa_readiness] (${visaMs}ms)`);
    logTrace(`postMessage -> ${PEERS.stay}bridge/action-bridge.html [search_direct_stays] (${staySearchMs}ms)`);
    logTrace(`postMessage -> ${PEERS.tours}bridge/action-bridge.html [quote_direct_bundle] (${toursMs}ms)`);

    // 2. Negotiate direct quote on LocalStay origin (budget-aware across candidate stays)
    const candidates = staySearch?.stays || [];
    let chosenStay = candidates[0];
    let stayRes = { ok: false, reason: "No matching direct stays found." };
    let stayNegMs = 0;

    if (candidates.length > 0) {
      const tNeg = performance.now();
      const quotes = [];
      for (const s of candidates) {
        const q = await callPeerAction(PEERS.stay, "LocalStay", "negotiate_direct_quote", {
          stayId: s.id,
          nights,
          guests,
          targetBudgetUsd,
        });
        if (q?.ok) quotes.push({ stay: s, quote: q });
      }
      if (runId !== weaveRunId) return { ok: false, stale: true };
      stayNegMs = Math.max(1, Math.round(performance.now() - tNeg));

      const withinBudget = quotes.filter((x) => targetBudgetUsd > 0 && x.quote.directNegotiatedTotalUsd <= targetBudgetUsd);
      if (withinBudget.length > 0) {
        withinBudget.sort((a, b) => b.quote.directNegotiatedTotalUsd - a.quote.directNegotiatedTotalUsd);
        chosenStay = withinBudget[0].stay;
        stayRes = withinBudget[0].quote;
      } else if (quotes.length > 0) {
        quotes.sort((a, b) => a.quote.directNegotiatedTotalUsd - b.quote.directNegotiatedTotalUsd);
        chosenStay = quotes[0].stay;
        stayRes = quotes[0].quote;
      }
      logTrace(`postMessage -> ${PEERS.stay}bridge/action-bridge.html [negotiate_direct_quote] (${stayNegMs}ms)`);
    }

    const stayMs = staySearchMs + stayNegMs;

    // Update constellation SVG with real round-trip bridge timings
    document.getElementById("path-visa")?.classList.add("active");
    document.getElementById("path-out1")?.classList.add("active");
    document.getElementById("box-visa")?.setAttribute("stroke", "#bef264");
    document.getElementById("lat-visa").textContent = `Bridge OK · ${visaMs}ms`;

    document.getElementById("path-stay")?.classList.add("active");
    document.getElementById("path-out2")?.classList.add("active");
    document.getElementById("box-stay")?.setAttribute("stroke", "#fcd34d");
    document.getElementById("lat-stay").textContent = `Bridge OK · ${stayMs}ms`;

    document.getElementById("path-tours")?.classList.add("active");
    document.getElementById("path-out3")?.classList.add("active");
    document.getElementById("box-tours")?.setAttribute("stroke", "#fda4af");
    document.getElementById("lat-tours").textContent = `Bridge OK · ${toursMs}ms`;

    // SHA-256 over each peer's response exactly as received over its bridge, before any
    // hub-side enrichment, so the same peer answer always yields the same digest.
    const [visaDigest, stayDigest, toursDigest] = await Promise.all([
      computeOfferDigest(PEERS.visa, visaRes),
      computeOfferDigest(PEERS.stay, stayRes),
      computeOfferDigest(PEERS.tours, toursRes),
    ]);
    if (runId !== weaveRunId) return { ok: false, stale: true };

    // Display-only enrichment: name generic cooperative fallbacks after the live capital city
    if (stayRes.ok && liveCtx?.capital && String(stayRes.stayId || "").startsWith("coop-")) {
      stayRes.city = liveCtx.capital;
      stayRes.stayName = `${liveCtx.capital} Heritage Guesthouse`;
    }
    if (toursRes.ok && liveCtx?.capital && Array.isArray(toursRes.selectedItems)) {
      toursRes.selectedItems = toursRes.selectedItems.map((item) => ({
        ...item,
        title: item.title
          .replace(`Independent ${destinationCode} `, `Independent ${liveCtx.capital} `)
          .replace(`(${destinationCode})`, `(${liveCtx.capital})`),
      }));
    }

    // Hero caption
    const heroLoc = document.getElementById("hero-location");
    if (heroLoc) {
      const destLabel = visaRes.ok ? visaRes.destination : destinationCode;
      const weatherStr = liveCtx?.weather
        ? ` · ${liveCtx.weather.tempC}°C ${liveCtx.weather.condition}${liveCtx.weather.atCapital ? "" : " (country centre)"}`
        : "";
      const cityLabel = liveCtx?.capital ? `${liveCtx.capital}, ${destLabel}` : destLabel;
      heroLoc.textContent = `${cityLabel.toUpperCase()}${weatherStr}`;
    }

    // Render 3-Step Direct Negotiation Log (accurate to actual bridge calls)
    const negCard = document.getElementById("neg-card");
    const negRounds = document.getElementById("neg-rounds");
    negCard.hidden = false;
    negRounds.innerHTML = "";
    if (chosenStay && stayRes.ok) {
      const otaTotal = chosenStay.otaTypicalNightlyUsd * nights;
      const addRound = (label, text, accepted = false) => {
        const el = document.createElement("div");
        el.className = `neg-step${accepted ? " accepted" : ""}`;
        el.innerHTML = `<div class="r-head">${esc(label)}</div><div>${esc(text)}</div>`;
        negRounds.appendChild(el);
      };
      addRound(
        "STEP 1: HUB -> LOCALSTAY BRIDGE (DISCOVERY)",
        `Queried ${candidates.length} direct stay option(s) via cross-origin action-bridge.html for ${nights} nights, ${guests} travelers, target budget $${targetBudgetUsd}.`
      );
      addRound(
        "STEP 2: LOCALSTAY BRIDGE (DIRECT QUOTE)",
        `Selected ${stayRes.stayName} (${stayRes.city}). Typical OTA rate is $${otaTotal}; LocalStay negotiated direct rate $${stayRes.directNegotiatedTotalUsd} (saving $${stayRes.estimatedSavingsVsPlatformUsd}).`
      );
      addRound(
        "STEP 3: QUOTE RECEIPT (UNSIGNED PEER PAYLOAD DIGEST)",
        `${stayRes.negotiationNote} Bonus: ${stayRes.includedBonus}. Hold: ${stayRes.holdCode} · SHA-256 of LocalStay response ${stayDigest.fingerprint}.`,
        true
      );
    }

    // Render VisaDesk Banner + Stamp
    const stampEl = document.getElementById("visa-stamp");
    if (visaRes.ok) {
      const upperStatus = (visaRes.visaStatus || "").toUpperCase();
      if (visaRes.durationCompliant === false) {
        stampEl.textContent = "STAY EXCEEDS LIMIT";
        stampEl.style.color = "#c2410c";
        stampEl.style.borderColor = "#c2410c";
      } else {
        stampEl.style.color = "";
        stampEl.style.borderColor = "";
        stampEl.textContent = upperStatus.includes("WAIVER") || upperStatus.includes("FREE") || upperStatus.includes("DOMESTIC")
          ? "ENTRY CLEARED"
          : upperStatus.includes("VOA")
            ? "eVOA READY"
            : "VISA REQUIRED";
      }
      document.getElementById("visa-title").textContent = `${visaRes.visaStatus} (${visaRes.passport} to ${visaRes.destination})`;
      document.getElementById("visa-meta").textContent = `Max stay: ${visaRes.maxStayDays}d · Lead time: ${visaRes.estimatedProcessingDays}d · Gov fee: $${visaRes.governmentFeeUsd}/pax · ${visaRes.leadTimeWarning} · Source: Reference Visa Rules (Verify with Embassy) · SHA-256 ${visaDigest.fingerprint}`;
      document.getElementById("visa-docs").innerHTML = (visaRes.requiredDocuments || [])
        .map((d, idx) => `<li><span class="doc-num">0${idx + 1}</span><span>${esc(d)}</span></li>`)
        .join("");
    } else {
      stampEl.textContent = "UNAVAILABLE";
      stampEl.style.color = "#9f1239";
      stampEl.style.borderColor = "#9f1239";
      document.getElementById("visa-title").textContent = `Visa lookup unavailable (${passportCode} to ${destinationCode})`;
      document.getElementById("visa-meta").textContent = visaRes.reason || "VisaDesk returned an error for this corridor.";
      document.getElementById("visa-docs").innerHTML = "";
    }

    // Render LocalStay Editorial Spread
    const stayLocal = formatLocalPrice(stayRes.directNegotiatedTotalUsd, liveCtx);
    document.getElementById("stay-body").innerHTML = stayRes.ok
      ? `
        <span class="section-label earth">02 / Direct Boutique Stay · localstay.mentarich.com</span>
        <h2 class="editorial-h2">${esc(stayRes.stayName)}, ${esc(stayRes.city)}</h2>
        <div class="price-editorial">
          <span class="price-big">$${Number(stayRes.directNegotiatedTotalUsd)}</span>
          <span class="quiet-meta" style="margin:0;">for ${Number(stayRes.nights)} nights ${stayLocal ? `(${esc(stayLocal)})` : ""}</span>
          <span class="savings-note">Save $${Number(stayRes.estimatedSavingsVsPlatformUsd)} vs OTA</span>
        </div>
        <p class="quiet-meta">${esc(stayRes.negotiationNote)} Direct bonus: ${esc(stayRes.includedBonus)}. Official visa booking letter included.</p>
        <div class="hold-line">
          <span>HOLD ${esc(stayRes.holdCode)}</span>
          <span>SHA-256 ${esc(stayDigest.fingerprint)}</span>
        </div>
        <div class="provenance-note">Source: Direct Cooperative Simulation${stayLocal ? " · Live FX open.er-api.com" : ""}${liveCtx?.capital ? " · World Countries CDN" : ""}</div>
      `
      : `<span class="section-label earth">02 / Direct Boutique Stay</span><p>${esc(stayRes.reason)}</p>`;

    // Render LocalTours Editorial Spread
    const tourLocal = formatLocalPrice(toursRes.directBundleTotalUsd, liveCtx);
    document.getElementById("tours-body").innerHTML = toursRes.ok
      ? `
        <span class="section-label ruby">03 / Local Guides &amp; Transfers · localtours.mentarich.com</span>
        <h2 class="editorial-h2">${esc(toursRes.selectedItems[0]?.title || "Local Experience Bundle")}</h2>
        <div class="price-editorial">
          <span class="price-big">$${Number(toursRes.directBundleTotalUsd)}</span>
          <span class="quiet-meta" style="margin:0;">for ${Number(toursRes.guests)} travelers ${tourLocal ? `(${esc(tourLocal)})` : ""}</span>
          <span class="savings-note">Save $${Number(toursRes.estimatedSavingsVsPlatformUsd)} bundle</span>
        </div>
        <p class="quiet-meta">${esc(toursRes.bundleNote)} Includes: ${toursRes.selectedItems.map((i) => esc(i.title)).join(" and ")}.</p>
        <div class="hold-line">
          <span>HOLD ${esc(toursRes.holdCode)}</span>
          <span>SHA-256 ${esc(toursDigest.fingerprint)}</span>
        </div>
        <div class="provenance-note">Source: Direct Guide Simulation${tourLocal ? " · Live FX open.er-api.com" : ""}${liveCtx?.capital ? " · World Countries CDN" : ""}</div>
      `
      : `<span class="section-label ruby">03 / Local Guides &amp; Transfers</span><p>${esc(toursRes.reason)}</p>`;

    // Render Editorial Trip Schedule
    const timelineCard = document.getElementById("timeline-card");
    const timelineList = document.getElementById("timeline-list");
    timelineCard.hidden = false;
    timelineList.innerHTML = `
      <div class="schedule-step">
        <div class="d-num">PRE-DEPARTURE</div>
        <strong>${visaRes.ok && visaRes.estimatedProcessingDays > 0 ? `${Number(visaRes.estimatedProcessingDays)}-Day Lead Check` : "Ready to Fly"}</strong>
        <div class="quiet-meta" style="margin:0;">${esc(visaRes.ok ? visaRes.leadTimeWarning : "Verify embassy entry requirements before booking.")}</div>
      </div>
      <div class="schedule-step">
        <div class="d-num">DAY 1, ARRIVAL</div>
        <strong>Direct Pickup &amp; Check-In</strong>
        <div class="quiet-meta" style="margin:0;">${esc(stayRes.ok ? stayRes.stayName : "Local Stay")} + ${esc(toursRes.ok ? (toursRes.selectedItems.find((i) => i.kind === "transfer")?.title || "Local Welcome") : "Transfer")}</div>
      </div>
      <div class="schedule-step">
        <div class="d-num">DAYS 2 TO ${Number(nights)}, LOCAL</div>
        <strong>Local Experience &amp; Stay</strong>
        <div class="quiet-meta" style="margin:0;">${esc(toursRes.ok ? toursRes.selectedItems[0]?.title : "Local Guide")}. ${esc(stayRes.ok ? stayRes.includedBonus : "")}</div>
      </div>
    `;

    // Totals & Ledger
    const visaTotal = visaRes.ok ? visaRes.governmentFeeUsd * guests : 0;
    const stayTotal = stayRes.ok ? stayRes.directNegotiatedTotalUsd : 0;
    const toursTotal = toursRes.ok ? toursRes.directBundleTotalUsd : 0;
    const totalDirect = visaTotal + stayTotal + toursTotal;
    const totalSavings =
      (stayRes.ok ? stayRes.estimatedSavingsVsPlatformUsd : 0) +
      (toursRes.ok ? toursRes.estimatedSavingsVsPlatformUsd : 0);
    const otaBaseline = totalDirect + totalSavings;
    const pctSaved = otaBaseline > 0 ? Math.round((totalSavings / otaBaseline) * 100) : 0;

    const totalLocal = formatLocalPrice(totalDirect, liveCtx);
    document.getElementById("sum-total").textContent = `$${totalDirect.toLocaleString()}`;
    document.getElementById("sum-savings").textContent = `-$${totalSavings.toLocaleString()}`;
    document.getElementById("ledger-breakdown").textContent = `Stay $${stayTotal} + Tours $${toursTotal} + Visa $${visaTotal}${totalLocal ? ` (${totalLocal})` : ""}`;
    document.getElementById("ledger-pct").textContent = `${pctSaved}% platform commission eliminated${liveCtx?.weather ? ` · ${liveCtx.weather.place} now: ${liveCtx.weather.tempC}°C ${liveCtx.weather.condition} (Live Open-Meteo)` : ""}`;

    const psVisa = document.getElementById("ps-visa");
    if (psVisa) psVisa.innerHTML = visaRes.ok
      ? `Bridge replied in ${visaMs}ms: <strong>${esc(visaRes.visaStatus)}</strong> ($${Number(visaRes.governmentFeeUsd)} gov fee).`
      : "Could not reach VisaDesk.";

    const psStay = document.getElementById("ps-stay");
    if (psStay) psStay.innerHTML = stayRes.ok
      ? `Bridge replied in ${stayMs}ms: <strong>$${Number(stayRes.directNegotiatedTotalUsd)} direct</strong> (saved $${Number(stayRes.estimatedSavingsVsPlatformUsd)} vs OTA).`
      : "No matching direct stay.";

    const psTours = document.getElementById("ps-tours");
    if (psTours) psTours.innerHTML = toursRes.ok
      ? `Bridge replied in ${toursMs}ms: <strong>$${Number(toursRes.directBundleTotalUsd)} bundle</strong> (saved $${Number(toursRes.estimatedSavingsVsPlatformUsd)}).`
      : "No matching local bundle.";

    const printRoute = document.getElementById("print-route");
    const printMeta = document.getElementById("print-meta");
    if (printRoute) {
      const pName = visaRes.ok ? visaRes.passport : passportCode;
      const dName = visaRes.ok ? visaRes.destination : destinationCode;
      printRoute.textContent = `${pName} (${passportCode}) to ${dName} · ${nights} Nights · ${guests} Travelers`;
    }
    if (printMeta) {
      printMeta.textContent = `Generated ${new Date().toLocaleDateString()} · Direct Total $${totalDirect.toLocaleString()} (Saved $${totalSavings.toLocaleString()})`;
    }

    const verifiedDigests = [visaDigest.ok && visaRes.ok, stayDigest.ok && stayRes.ok, toursDigest.ok && toursRes.ok].filter(Boolean).length;
    meshStatus.textContent = "3/3 Isolated Bridges Active · SHA-256 Digests";
    document.getElementById("out-crypto").textContent = `${verifiedDigests}/3 SHA-256 Offer Digests`;
    document.getElementById("out-ext").textContent = connectedExternalPeers.length > 0
      ? `3 Active Bridges + ${connectedExternalPeers.length} Audited`
      : "3 Active Bridges";

    return { ok: true, totalDirect, totalSavings, visaRes, stayRes, toursRes };
  } catch (err) {
    if (runId !== weaveRunId) return { ok: false, stale: true };
    meshStatus.textContent = "Peer bridge unreachable";
    logTrace(`Error: ${err.message}. Verify peer HTTPS origins and action-bridge availability.`, "err");
    return { ok: false, error: err.message };
  } finally {
    if (runId === weaveRunId) {
      setPulse(false);
      setBusyUi(false);
    }
  }
}

document.getElementById("weave-btn").addEventListener("click", async () => {
  await weaveTrip();
  document.querySelector(".peer-strip")?.scrollIntoView({ behavior: "smooth", block: "start" });
});
document.getElementById("print-btn").addEventListener("click", () => window.print());

// Protocol Inspector (Tab 3)
async function runInspector(targetUrl) {
  const summary = document.getElementById("inspect-summary");
  const list = document.getElementById("inspect-checks");
  summary.textContent = `Auditing ${targetUrl}...`;
  summary.style.color = "";
  list.innerHTML = "";
  try {
    const report = await auditAgenticSite(targetUrl);
    const passCount = report.checks.filter((c) => c.status === "pass").length;
    const failCount = report.checks.filter((c) => c.status === "fail").length;

    if (report.ok) {
      const isBuiltIn = [PEERS.visa, PEERS.stay, PEERS.tours, window.location.origin + "/"].includes(report.siteUrl);
      if (!isBuiltIn && !connectedExternalPeers.includes(report.siteUrl)) {
        connectedExternalPeers.push(report.siteUrl);
        window.__WAYWEAVE_PEERS__.push({ role: report.manifest?.brand || "Audited Peer", url: report.siteUrl });
        document.getElementById("out-ext").textContent = `3 Active Bridges + ${connectedExternalPeers.length} Audited`;
      }
      summary.textContent = `PASS: ${report.siteUrl} passed wayweave-validator (${passCount} checks passed)`;
      summary.style.color = "#3f6212";
    } else {
      summary.textContent = `FAIL: ${report.siteUrl} has ${failCount} blocking issue(s)`;
      summary.style.color = "#be123c";
    }

    list.innerHTML = report.checks
      .map((c) => `<li><span class="badge-${esc(c.status)}">[${esc(String(c.status || "").toUpperCase())}]</span> <span><strong>${esc(c.id)}</strong>: ${esc(c.message)}</span></li>`)
      .join("");
    return report;
  } catch (err) {
    summary.textContent = `FAIL: Could not audit ${targetUrl} (${err.message})`;
    summary.style.color = "#be123c";
    return { ok: false, error: err.message };
  }
}

document.getElementById("inspect-btn").addEventListener("click", () => {
  const url = document.getElementById("inspect-url").value.trim();
  if (url) runInspector(url);
});
for (const pbtn of document.querySelectorAll(".preset-btn")) {
  pbtn.addEventListener("click", () => {
    const u = pbtn.dataset.url;
    document.getElementById("inspect-url").value = u;
    runInspector(u);
  });
}

// Register WebMCP (W3C Community Group draft) tools
const mcpState = registerWebMcpTools({ onWeave: weaveTrip, onAudit: runInspector });
document.getElementById("webmcp-status").textContent = mcpState.label;

// Boot Official Cognizant MVP 0.3 Runtime (Tab 2)
async function bootOfficialRuntime() {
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
      ? "Official MVP 0.3 runtime ready. Add your Otari / OpenRouter / OpenAI key in Settings below for live LLM peer orchestration."
      : "WayWeave Coordinator live BYOK runtime connected.";
  } catch (err) {
    status.textContent = "Official runtime unavailable in this context. Check the browser console.";
    console.error("WayWeave Hub runtime error:", err);
  }
}

async function hydrateGlobalCorridors() {
  try {
    const res = await callPeerAction(PEERS.visa, "VisaDesk", "list_supported_corridors", {});
    const pSel = document.getElementById("ww-passport");
    const dSel = document.getElementById("ww-destination");
    if (pSel && Array.isArray(res?.passports)) {
      const curP = pSel.value || "ID";
      pSel.innerHTML = res.passports.map((p) => `<option value="${esc(p.code)}">${esc(p.name)} (${esc(p.code)})</option>`).join("");
      pSel.value = res.passports.some((p) => p.code === curP) ? curP : "ID";
    }
    if (dSel && Array.isArray(res?.destinations)) {
      const curD = dSel.value || "JP";
      dSel.innerHTML = res.destinations.map((d) => `<option value="${esc(d.code)}">${esc(d.name)}</option>`).join("");
      dSel.value = res.destinations.some((d) => d.code === curD) ? curD : "JP";
    }
  } catch (err) {
    console.warn("Could not hydrate global corridors from VisaDesk bridge:", err);
  }
}

for (const tbtn of document.querySelectorAll(".trip-preset-btn")) {
  tbtn.addEventListener("click", async () => {
    const pSel = document.getElementById("ww-passport");
    const dSel = document.getElementById("ww-destination");
    const nInp = document.getElementById("ww-nights");
    const gInp = document.getElementById("ww-guests");
    const bInp = document.getElementById("ww-budget");
    if (pSel && Array.from(pSel.options).some((o) => o.value === tbtn.dataset.p)) pSel.value = tbtn.dataset.p;
    if (dSel && Array.from(dSel.options).some((o) => o.value === tbtn.dataset.d)) dSel.value = tbtn.dataset.d;
    if (nInp) nInp.value = tbtn.dataset.n;
    if (gInp) gInp.value = tbtn.dataset.g;
    if (bInp) bInp.value = tbtn.dataset.b;
    await weaveTrip({
      passportCode: tbtn.dataset.p,
      destinationCode: tbtn.dataset.d,
      nights: Number(tbtn.dataset.n),
      guests: Number(tbtn.dataset.g),
      targetBudgetUsd: Number(tbtn.dataset.b),
    });
    document.querySelector(".peer-strip")?.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

bootOfficialRuntime();
hydrateGlobalCorridors().then(() => weaveTrip());
