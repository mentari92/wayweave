// language: JavaScript (ES Module), file: sites/visa-desk/bridge/bridge-actions.js, runtime: Browser
import { PASSPORTS, DESTINATIONS, checkVisaReadiness } from "../js/visa-data.js";

const CALLERS = ["*"];

export function registerActions(actions) {
  actions.register({
    name: "list_supported_corridors",
    description: "List supported passport country codes and destination country codes on VisaDesk.",
    effect: "read",
    availability: "bridge",
    callerOrigins: CALLERS,
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    execute: async () => ({ ok: true, passports: PASSPORTS, destinations: DESTINATIONS }),
  });

  actions.register({
    name: "check_visa_readiness",
    description: "Check visa status, document checklist, fees, processing lead time, and stay duration compliance for a passportCode, destinationCode, and stayDays.",
    effect: "read",
    availability: "bridge",
    callerOrigins: CALLERS,
    inputSchema: {
      type: "object",
      required: ["passportCode", "destinationCode"],
      properties: {
        passportCode: { type: "string", enum: PASSPORTS.map((p) => p.code), description: "ISO-2 passport country code." },
        destinationCode: { type: "string", enum: DESTINATIONS.map((d) => d.code), description: "ISO-2 destination country code." },
        stayDays: { type: "integer", minimum: 1, maximum: 180, description: "Planned stay duration in days." },
      },
      additionalProperties: false,
    },
    execute: async (args) => checkVisaReadiness(args),
  });
}
