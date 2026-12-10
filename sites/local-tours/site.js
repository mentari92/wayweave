// language: JavaScript (ES Module), file: sites/local-tours/site.js, runtime: Browser
import { EXPERIENCES } from "./js/tours-data.js";

const list = document.getElementById("tour-list");
list.innerHTML = EXPERIENCES.map((e) => `
  <div class="exp-item">
    <strong>${e.title}</strong> <span style="font-size:12px;color:#52527a">(${e.city} · ${e.kind})</span><br/>
    <span class="price">$${e.pricePerPersonUsd}/person direct</span>
    <span class="strike">$${e.otaTypicalUsd} typical platform</span>
    <span style="font-size:12px;color:#52527a"> · ${e.durationHours}h</span>
  </div>
`).join("");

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
      ? "Runtime active (MVP 0.3). Add your BYOK API key below, or bundle directly via WayWeave Hub."
      : "LocalTours agent connected.";
  } catch (err) {
    status.textContent = "Catalog active (runtime unavailable in this context).";
    console.error("LocalTours runtime error:", err);
  }
}

bootRuntime();
