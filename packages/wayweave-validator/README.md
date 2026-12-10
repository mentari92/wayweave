# `wayweave-validator` — Open Agentic Web (MVP Profile 0.3) Validator

Zero-dependency ES module for browser and Node.js that audits any public Open Agentic Website against **Worldwide Agentic Web MVP Profile 0.3**.

## What It Checks
- `agent-manifest.json` structure (`brand`, `networks[]`, `front_man`, `hocon`, `llm_router`, `peer_policy`, `linking`, `deployment`, `actions`)
- Resolved Neuro SAN network JSON (`metadata`, `tools[]`, unique agent names, front agent resolution, cross-domain peer URLs)
- CORS header verification (`Access-Control-Allow-Origin`)
- Presence of `runtime/index.js`, `links.json`, `.well-known/nsdeploy-agent.json`, and `bridge/action-bridge.html`

## Usage
```js
import { auditAgenticSite } from "./index.js";

const report = await auditAgenticSite("http://localhost:8090/");
console.log(report.ok, report.checks);
```
