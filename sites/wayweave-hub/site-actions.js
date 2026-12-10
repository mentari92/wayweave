// language: JavaScript (ES Module), file: sites/wayweave-hub/site-actions.js, runtime: Browser
export function registerActions(actions) {
  actions.register({
    name: "get_trip_preferences",
    description: "Read the traveler's currently selected passport, destination, nights, guests, and target stay budget from the WayWeave Hub form (no PII).",
    effect: "read",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    execute: async () => ({
      ok: true,
      passportCode: document.getElementById("ww-passport")?.value || "ID",
      destinationCode: document.getElementById("ww-destination")?.value || "JP",
      nights: Number(document.getElementById("ww-nights")?.value || 6),
      guests: Number(document.getElementById("ww-guests")?.value || 2),
      targetStayBudgetUsd: Number(document.getElementById("ww-budget")?.value || 750),
      privacyBoundary: "sly_data deny-by-default: zero PII collected or forwarded.",
    }),
  });

  actions.register({
    name: "list_connected_peers",
    description: "List the peer Open Agentic Website URLs currently configured in WayWeave Hub.",
    effect: "read",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    execute: async () => ({
      ok: true,
      peers: window.__WAYWEAVE_PEERS__ || [
        { role: "Visa & Entry-Docs", url: "http://localhost:8091/" },
        { role: "Direct Local Stay", url: "http://localhost:8092/" },
        { role: "Local Guides & Transfers", url: "http://localhost:8093/" },
      ],
    }),
  });
}
