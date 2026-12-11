// language: JavaScript (ES Module), file: sites/local-stay/bridge/bridge-actions.js, runtime: Browser
import { STAYS, searchDirectStays, negotiateDirectQuote } from "../js/stay-data.js";

const CALLERS = ["*"];

export function registerActions(actions) {
  actions.register({
    name: "search_direct_stays",
    description: "Search independent local stays by ISO-2 destinationCode, guests, and optional maxNightlyUsd.",
    effect: "read",
    availability: "bridge",
    callerOrigins: CALLERS,
    inputSchema: {
      type: "object",
      properties: {
        destinationCode: { type: "string", minLength: 2, maxLength: 2, description: "ISO-2 destination country code (e.g. JP, ID, TH, FR)." },
        guests: { type: "integer", minimum: 1, maximum: 8 },
        maxNightlyUsd: { type: "number", minimum: 20, maximum: 2000 },
      },
      additionalProperties: false,
    },
    execute: async (args) => searchDirectStays(args || {}),
  });

  actions.register({
    name: "negotiate_direct_quote",
    description: "Negotiate a direct-booking quote for a specific stayId, nights, guests, and optional targetBudgetUsd.",
    effect: "read",
    availability: "bridge",
    callerOrigins: CALLERS,
    inputSchema: {
      type: "object",
      required: ["stayId", "nights"],
      properties: {
        stayId: { type: "string", minLength: 2, maxLength: 60, description: "stayId returned by website_search_direct_stays." },
        nights: { type: "integer", minimum: 1, maximum: 60 },
        guests: { type: "integer", minimum: 1, maximum: 8 },
        targetBudgetUsd: { type: "number", minimum: 0, maximum: 50000 },
      },
      additionalProperties: false,
    },
    execute: async (args) => negotiateDirectQuote(args),
  });
}
