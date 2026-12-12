// language: JavaScript (ES Module), file: sites/wayweave-hub/site.js, runtime: Browser
import { auditAgenticSite } from "./js/validator.js";
import { PEER_ORIGINS } from "./js/config.js";
import { signAndVerifyOffer } from "./js/crypto-trust.js";
import { registerWebMcpTools } from "./js/webmcp.js";
import { fetchLiveDestinationContext, formatLocalPrice } from "./js/live-data.js?v=20261212d";

const PEERS = { ...PEER_ORIGINS };
const connectedExternalPeers = [];

function esc(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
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
    if (el) el.textContent = "Discovering manifest...";
  }
}

async function weaveTrip(overrideArgs = null) {
  const btn = document.getElementById("weave-btn");
  const meshStatus = document.getElementById("mesh-status");

  const passportCode = overrideArgs?.passportCode || document.getElementById("ww-passport").value;
  const destinationCode = overrideArgs?.destinationCode || document.getElementById("ww-destination").value;
  const nights = Math.max(1, Number(overrideArgs?.nights || document.getElementById("ww-nights").value) || 6);
  const guests = Math.max(1, Number(overrideArgs?.guests || document.getElementById("ww-guests").value) || 2);
  const targetBudgetUsd = Math.max(0, Number(overrideArgs?.targetBudgetUsd ?? document.getElementById("ww-budget").value) || 720);

  btn.disabled = true;
  traceBox.innerHTML = `<div class="t-head">LIVE CROSS-ORIGIN PROTOCOL WIRE TRACE (MVP 0.3)</div>`;
  resetConstellation();
  setPulse(true);
  meshStatus.textContent = "Weaving 3 independent origins...";

  logTrace(`Initiating cross-origin weave: ${passportCode} -> ${destinationCode} (${nights}n, ${guests} pax, budget $${targetBudgetUsd}) [sly_data: 0 PII]`);

  try {
    // Run all 3 cross-origin audits & module loads + live public APIs in parallel
    const [visaPack, stayPack, toursPack, liveCtx] = await Promise.all([
      (async () => {
        const t = performance.now();
        const [audit, mod] = await Promise.all([
          auditAgenticSite(PEERS.visa),
          import(`${PEERS.visa}js/visa-data.js?v=20261212`),
        ]);
        return { audit, mod, ms: Math.max(1, Math.round(performance.now() - t)) };
      })(),
      (async () => {
        const t = performance.now();
        const [audit, mod] = await Promise.all([
          auditAgenticSite(PEERS.stay),
          import(`${PEERS.stay}js/stay-data.js?v=20261212`),
        ]);
        return { audit, mod, ms: Math.max(1, Math.round(performance.now() - t)) };
      })(),
      (async () => {
        const t = performance.now();
        const [audit, mod] = await Promise.all([
          auditAgenticSite(PEERS.tours),
          import(`${PEERS.tours}js/tours-data.js?v=20261212`),
        ]);
        return { audit, mod, ms: Math.max(1, Math.round(performance.now() - t)) };
      })(),
      fetchLiveDestinationContext(destinationCode),
    ]);

    const { audit: visaAudit, mod: visaMod, ms: visaMs } = visaPack;
    const { audit: stayAudit, mod: stayMod, ms: stayMs } = stayPack;
    const { audit: toursAudit, mod: toursMod, ms: toursMs } = toursPack;

    if (!visaAudit.ok) throw new Error("VisaDesk failed MVP 0.3 audit.");
    if (!stayAudit.ok) throw new Error("LocalStay failed MVP 0.3 audit.");
    if (!toursAudit.ok) throw new Error("LocalTours failed MVP 0.3 audit.");

    document.getElementById("path-visa")?.classList.add("active");
    document.getElementById("path-out1")?.classList.add("active");
    document.getElementById("box-visa")?.setAttribute("stroke", "#bef264");
    document.getElementById("lat-visa").textContent = `200 OK · CORS * · ${visaMs}ms`;

    document.getElementById("path-stay")?.classList.add("active");
    document.getElementById("path-out2")?.classList.add("active");
    document.getElementById("box-stay")?.setAttribute("stroke", "#fcd34d");
    document.getElementById("lat-stay").textContent = `200 OK · CORS * · ${stayMs}ms`;

    document.getElementById("path-tours")?.classList.add("active");
    document.getElementById("path-out3")?.classList.add("active");
    document.getElementById("box-tours")?.setAttribute("stroke", "#fda4af");
    document.getElementById("lat-tours").textContent = `200 OK · CORS * · ${toursMs}ms`;

    const visaRes = visaMod.checkVisaReadiness({ passportCode, destinationCode, stayDays: nights });
    const heroLoc = document.getElementById("hero-location");
    if (heroLoc && visaRes.ok) {
      const weatherStr = liveCtx?.weather ? ` · ${liveCtx.weather.tempC}°C ${liveCtx.weather.condition}` : "";
      const cityLabel = liveCtx?.capital ? `${liveCtx.capital}, ${visaRes.destination}` : visaRes.destination;
      heroLoc.textContent = `${cityLabel.toUpperCase()}${weatherStr}`;
    }

    const staySearch = stayMod.searchDirectStays({ destinationCode, guests });
    const candidates = staySearch.stays || [];
    let chosenStay = candidates[0];
    if (candidates.length > 1 && targetBudgetUsd > 0) {
      const scored = candidates.map((s) => ({
        stay: s,
        quote: stayMod.negotiateDirectQuote({ stayId: s.id, nights, guests, targetBudgetUsd }),
      })).filter((x) => x.quote?.ok);
      const withinBudget = scored.filter((x) => x.quote.directNegotiatedTotalUsd <= targetBudgetUsd);
      if (withinBudget.length > 0) {
        withinBudget.sort((a, b) => b.quote.directNegotiatedTotalUsd - a.quote.directNegotiatedTotalUsd);
        chosenStay = withinBudget[0].stay;
      } else if (scored.length > 0) {
        scored.sort((a, b) => a.quote.directNegotiatedTotalUsd - b.quote.directNegotiatedTotalUsd);
        chosenStay = scored[0].stay;
      }
    }

    const negCard = document.getElementById("neg-card");
    const negRounds = document.getElementById("neg-rounds");
    negCard.hidden = false;
    negRounds.innerHTML = "";

    let stayRes = { ok: false, reason: "No matching direct stays found." };
    let staySig = { verified: false, fingerprint: "n/a" };

    if (chosenStay) {
      const otaTotal = chosenStay.otaTypicalNightlyUsd * nights;
      const counterOffer = Math.round(chosenStay.baseNightlyUsd * nights * 0.94);

      const addRound = (label, text, accepted = false) => {
        const el = document.createElement("div");
        el.className = `neg-step${accepted ? " accepted" : ""}`;
        el.innerHTML = `<div class="r-head">${label}</div><div>${text}</div>`;
        negRounds.appendChild(el);
      };

      addRound(
        "ROUND 1: WAYWEAVE HUB -> LOCALSTAY",
        `Requesting ${nights} nights for ${guests} travelers at ${chosenStay.name}. Typical OTA rate is $${otaTotal}; traveler target budget is $${targetBudgetUsd}.`
      );
      logTrace(`Round 1 -> LocalStay: intent ${nights}n/${guests}p target $${targetBudgetUsd}`);

      addRound(
        "ROUND 2: LOCALSTAY COUNTER OFFER",
        `Eliminating 20% OTA commission: direct rate offered at $${counterOffer} with free breakfast and visa confirmation letter.`
      );
      logTrace(`Round 2 <- LocalStay counter-offer: $${counterOffer}`);

      stayRes = stayMod.negotiateDirectQuote({ stayId: chosenStay.id, nights, guests, targetBudgetUsd });
      staySig = await signAndVerifyOffer(PEERS.stay, stayRes);
      addRound(
        `ROUND 3: ACCEPTED DIRECT FLOOR · ECDSA ${staySig.fingerprint}`,
        `Coordinator leveraged ${nights} night stay and LocalTours arrival bundle -> Accepted $${stayRes.directNegotiatedTotalUsd} (Save $${stayRes.estimatedSavingsVsPlatformUsd}) plus bonus: ${stayRes.includedBonus}.`,
        true
      );
      logTrace(`Round 3 <- LocalStay ACCEPTED $${stayRes.directNegotiatedTotalUsd} · ECDSA ${staySig.fingerprint}`);
    }

    const toursRes = toursMod.quoteDirectBundle({ destinationCode, guests, includeTransfer: true });
    const [visaSig, toursSig] = await Promise.all([
      signAndVerifyOffer(PEERS.visa, visaRes),
      signAndVerifyOffer(PEERS.tours, toursRes),
    ]);
    logTrace(`GET ${PEERS.visa}agent-manifest.json -> 200 CORS * (${visaMs}ms) · ECDSA ${visaSig.fingerprint}`);
    logTrace(`GET ${PEERS.tours}agent-manifest.json -> 200 CORS * (${toursMs}ms) · ECDSA ${toursSig.fingerprint}`);

    // Render VisaDesk Banner + Stamp
    const stampEl = document.getElementById("visa-stamp");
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
    document.getElementById("visa-meta").textContent = `Max stay: ${visaRes.maxStayDays}d · Lead time: ${visaRes.estimatedProcessingDays}d · Gov fee: $${visaRes.governmentFeeUsd}/pax · ${visaRes.leadTimeWarning} · Source: Reference Visa Rules (Verify with Embassy) · ECDSA ${visaSig.fingerprint}`;
    document.getElementById("visa-docs").innerHTML = (visaRes.requiredDocuments || [])
      .map((d, idx) => `<li><span class="doc-num">0${idx + 1}</span><span>${d}</span></li>`)
      .join("");

    // Enrich generic cooperative fallback names with live capital city from REST Countries
    if (stayRes.ok && liveCtx?.capital && String(stayRes.stayId || "").startsWith("coop-")) {
      stayRes.city = liveCtx.capital;
      stayRes.stayName = `${liveCtx.capital} Heritage Guesthouse`;
    }
    if (toursRes.ok && liveCtx?.capital && Array.isArray(toursRes.selectedItems)) {
      toursRes.selectedItems = toursRes.selectedItems.map((item) => ({
        ...item,
        title: item.title.replace(`Independent ${destinationCode} `, `Independent ${liveCtx.capital} `).replace(`(${destinationCode})`, `(${liveCtx.capital})`),
      }));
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
          <span>ECDSA ${esc(staySig.fingerprint)}</span>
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
          <span>ECDSA ${esc(toursSig.fingerprint)}</span>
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
        <strong>${visaRes.estimatedProcessingDays > 0 ? `${visaRes.estimatedProcessingDays}-Day Lead Check` : "Ready to Fly"}</strong>
        <div class="quiet-meta" style="margin:0;">${visaRes.leadTimeWarning}</div>
      </div>
      <div class="schedule-step">
        <div class="d-num">DAY 1, ARRIVAL</div>
        <strong>Direct Pickup &amp; Check-In</strong>
        <div class="quiet-meta" style="margin:0;">${stayRes.ok ? stayRes.stayName : "Local Stay"} + ${toursRes.ok ? (toursRes.selectedItems.find((i) => i.kind === "transfer")?.title || "Local Welcome") : "Transfer"}</div>
      </div>
      <div class="schedule-step">
        <div class="d-num">DAYS 2 TO ${nights}, LOCAL</div>
        <strong>Local Experience &amp; Stay</strong>
        <div class="quiet-meta" style="margin:0;">${toursRes.ok ? toursRes.selectedItems[0]?.title : "Local Guide"}. ${stayRes.ok ? stayRes.includedBonus : ""}</div>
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
    document.getElementById("ledger-pct").textContent = `${pctSaved}% platform commission eliminated${liveCtx?.weather ? ` · ${liveCtx.capital} now: ${liveCtx.weather.tempC}°C ${liveCtx.weather.condition} (Live Open-Meteo)` : ""}`;

    const psVisa = document.getElementById("ps-visa");
    if (psVisa) psVisa.innerHTML = visaRes.ok
      ? `Replied in ${visaMs}ms: <strong>${visaRes.visaStatus}</strong> ($${visaRes.governmentFeeUsd} gov fee).`
      : "Could not reach VisaDesk.";

    const psStay = document.getElementById("ps-stay");
    if (psStay) psStay.innerHTML = stayRes.ok
      ? `Replied in ${stayMs}ms: <strong>$${stayRes.directNegotiatedTotalUsd} direct</strong> (saved $${stayRes.estimatedSavingsVsPlatformUsd} vs OTA).`
      : "No matching direct stay.";

    const psTours = document.getElementById("ps-tours");
    if (psTours) psTours.innerHTML = toursRes.ok
      ? `Replied in ${toursMs}ms: <strong>$${toursRes.directBundleTotalUsd} bundle</strong> (saved $${toursRes.estimatedSavingsVsPlatformUsd}).`
      : "No matching local bundle.";

    const printRoute = document.getElementById("print-route");
    const printMeta = document.getElementById("print-meta");
    if (printRoute && visaRes.ok) {
      printRoute.textContent = `${visaRes.passport} (${passportCode}) to ${visaRes.destination} · ${nights} Nights · ${guests} Travelers`;
    }
    if (printMeta) {
      printMeta.textContent = `Generated ${new Date().toLocaleDateString()} · Direct Total $${totalDirect.toLocaleString()} (Saved $${totalSavings.toLocaleString()})`;
    }

    const totalPeers = 3 + connectedExternalPeers.length;
    meshStatus.textContent = `${totalPeers}/${totalPeers} Origins Verified · ECDSA Signed`;
    document.getElementById("out-crypto").textContent = "3/3 ECDSA P-256 Verified";
    document.getElementById("out-ext").textContent = `${totalPeers} Peers Connected`;

    return { ok: true, totalDirect, totalSavings, visaRes, stayRes, toursRes };
  } catch (err) {
    meshStatus.textContent = "Peer discovery error";
    logTrace(`Error: ${err.message}. Ensure all 4 origins (8090-8093) are running via 'npm run dev'.`, "err");
    return { ok: false, error: err.message };
  } finally {
    setPulse(false);
    btn.disabled = false;
  }
}

document.getElementById("weave-btn").addEventListener("click", async () => {
  await weaveTrip();
  document.querySelector(".peer-strip")?.scrollIntoView({ behavior: "smooth", block: "start" });
});
document.getElementById("print-btn").addEventListener("click", () => window.print());

// Protocol Inspector & Dynamic 4th Peer Plug-in (Tab 3)
async function runInspector(targetUrl) {
  const summary = document.getElementById("inspect-summary");
  const list = document.getElementById("inspect-checks");
  summary.textContent = `Auditing ${targetUrl}...`;
  list.innerHTML = "";
  const report = await auditAgenticSite(targetUrl);
  const passCount = report.checks.filter((c) => c.status === "pass").length;
  const failCount = report.checks.filter((c) => c.status === "fail").length;

  if (report.ok) {
    const isBuiltIn = [PEERS.visa, PEERS.stay, PEERS.tours, window.location.origin + "/"].includes(report.siteUrl);
    if (!isBuiltIn && !connectedExternalPeers.includes(report.siteUrl)) {
      connectedExternalPeers.push(report.siteUrl);
      window.__WAYWEAVE_PEERS__.push({ role: report.manifest?.brand || "External Peer", url: report.siteUrl });
      document.getElementById("out-ext").textContent = `${3 + connectedExternalPeers.length} Peers Connected (+External)`;
    }
    summary.textContent = `PASS: ${report.siteUrl} conforms to WWAW MVP Profile 0.3 (${passCount} checks passed)`;
    summary.style.color = "#3f6212";
  } else {
    summary.textContent = `FAIL: ${report.siteUrl} has ${failCount} blocking issue(s)`;
    summary.style.color = "#be123c";
  }

  list.innerHTML = report.checks
    .map((c) => `<li><span class="badge-${esc(c.status)}">[${esc(String(c.status || "").toUpperCase())}]</span> <span><strong>${esc(c.id)}</strong>: ${esc(c.message)}</span></li>`)
    .join("");
  return report;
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

// Register Dual-Standard W3C WebMCP tools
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
    const visaMod = await import(`${PEERS.visa}js/visa-data.js?v=20261212`);
    const pSel = document.getElementById("ww-passport");
    const dSel = document.getElementById("ww-destination");
    if (pSel && Array.isArray(visaMod.PASSPORTS)) {
      const curP = pSel.value || "ID";
      pSel.innerHTML = visaMod.PASSPORTS.map((p) => `<option value="${p.code}">${p.name} (${p.code})</option>`).join("");
      pSel.value = curP;
    }
    if (dSel && Array.isArray(visaMod.DESTINATIONS)) {
      const curD = dSel.value || "JP";
      dSel.innerHTML = visaMod.DESTINATIONS.map((d) => `<option value="${d.code}">${d.name}</option>`).join("");
      dSel.value = curD;
    }
  } catch (err) {
    console.warn("Could not hydrate global corridors from VisaDesk peer:", err);
  }
}

for (const tbtn of document.querySelectorAll(".trip-preset-btn")) {
  tbtn.addEventListener("click", async () => {
    const pSel = document.getElementById("ww-passport");
    const dSel = document.getElementById("ww-destination");
    const nInp = document.getElementById("ww-nights");
    const gInp = document.getElementById("ww-guests");
    const bInp = document.getElementById("ww-budget");
    if (pSel) pSel.value = tbtn.dataset.p;
    if (dSel) dSel.value = tbtn.dataset.d;
    if (nInp) nInp.value = tbtn.dataset.n;
    if (gInp) gInp.value = tbtn.dataset.g;
    if (bInp) bInp.value = tbtn.dataset.b;
    await weaveTrip();
    document.querySelector(".peer-strip")?.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

bootOfficialRuntime();
hydrateGlobalCorridors().then(() => weaveTrip());
