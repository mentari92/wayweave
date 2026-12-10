// language: JavaScript (ES Module), file: sites/wayweave-hub/js/webmcp.js, runtime: Browser
// Dual-standard W3C WebMCP (navigator.modelContext) tool registration alongside WWAW MVP 0.3.

export function registerWebMcpTools({ onWeave, onAudit }) {
  const mc = globalThis.navigator?.modelContext;
  if (!mc || typeof mc.registerTool !== "function") {
    return {
      supported: false,
      label: "WebMCP Ready (WWAW MVP 0.3 Active)",
      registered: [],
    };
  }

  const registered = [];
  try {
    mc.registerTool({
      name: "wayweave_weave_trip",
      description: "Run cross-origin visa readiness, 3-round direct local stay negotiation, and local tour bundling across WayWeave peer sites.",
      inputSchema: {
        type: "object",
        properties: {
          passportCode: { type: "string", enum: ["ID", "US", "GB", "SG", "AU", "DE", "IN"] },
          destinationCode: { type: "string", enum: ["JP", "ID", "SG", "PT", "KR"] },
          nights: { type: "integer", minimum: 1, maximum: 30 },
          guests: { type: "integer", minimum: 1, maximum: 6 },
          targetBudgetUsd: { type: "number", minimum: 50, maximum: 10000 },
        },
      },
      execute: async (args) => onWeave(args),
    });
    registered.push("wayweave_weave_trip");

    mc.registerTool({
      name: "wayweave_audit_site",
      description: "Audit any public Open Agentic Website URL against WWAW MVP Profile 0.3 and CORS headers.",
      inputSchema: {
        type: "object",
        required: ["url"],
        properties: { url: { type: "string" } },
      },
      execute: async (args) => onAudit(args.url),
    });
    registered.push("wayweave_audit_site");
  } catch (err) {
    console.warn("WebMCP tool registration warning:", err);
  }

  return {
    supported: true,
    label: `W3C WebMCP Active (${registered.length} tools)`,
    registered,
  };
}
