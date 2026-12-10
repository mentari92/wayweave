// language: JavaScript (ES Module), file: sites/local-tours/bridge/bridge-actions.js, runtime: Browser
import { listLocalExperiences, quoteDirectBundle } from "../js/tours-data.js";

const CALLERS = ["*"];

export function registerActions(actions) {
  actions.register({
    name: "list_local_experiences",
    description: "List independent local tours and airport transfers for an ISO-2 destinationCode.",
    effect: "read",
    availability: "bridge",
    callerOrigins: CALLERS,
    inputSchema: {
      type: "object",
      properties: {
        destinationCode: { type: "string", enum: ["JP", "ID", "SG", "TH", "VN", "MY", "KR", "PT", "FR", "IT", "ES", "CH", "GB", "AU", "NZ", "AE", "TR", "US"] },
      },
      additionalProperties: false,
    },
    execute: async (args) => listLocalExperiences(args || {}),
  });

  actions.register({
    name: "quote_direct_bundle",
    description: "Calculate a direct local tour + airport transfer bundle quote for a destinationCode and guest count.",
    effect: "read",
    availability: "bridge",
    callerOrigins: CALLERS,
    inputSchema: {
      type: "object",
      required: ["destinationCode"],
      properties: {
        destinationCode: { type: "string", enum: ["JP", "ID", "SG", "TH", "VN", "MY", "KR", "PT", "FR", "IT", "ES", "CH", "GB", "AU", "NZ", "AE", "TR", "US"] },
        guests: { type: "integer", minimum: 1, maximum: 12 },
        includeTransfer: { type: "boolean" },
      },
      additionalProperties: false,
    },
    execute: async (args) => quoteDirectBundle(args),
  });
}
