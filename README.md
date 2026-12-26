# ShareShield Gate

**Nothing leaves your browser unchecked.**

An open agentic website for the Open Agentic Web Challenge: a pre-send privacy
checkpoint for screenshots. Detection and redaction run in local page code;
the agent network only ever sees redacted metadata — entity types, counts and
placeholders — never image pixels, never OCR plaintext, never secret values.

Live: https://wohahahaha-max.github.io/shareshield-gate/

## Agent network

`shareshield_gate.network.json` defines four agents:

- **Gatekeeper** — front agent; asks who will receive the screenshot, orchestrates the rest, requires explicit confirmation before export.
- **Policy** — decides what to redact for a given audience (public forum / external vendor / internal colleague).
- **Verifier** — blocks export if sensitive types remain after redaction.
- **Remediation** — revoke/rotate steps when a credential type was found (redacting an image does not un-leak a sent key).

The one site action, `website_get_scan_summary` (`site-actions.js`), returns a
field-whitelisted summary: allowed entity types with counts, plus the chosen
audience. Anything else in page state is dropped before it can reach a model.

## Runtime

`runtime/` is the official nsdeploy browser runtime from
[cognizant-ai-labs/agentic-web](https://github.com/cognizant-ai-labs/agentic-web)
(`skills/agentify-website/runtime`, commit `2775370`, 2026-12-24), vendored
whole and unmodified under Apache 2.0 (see `runtime/LICENSE.txt`). It runs the
agent graph in the visitor's browser with the visitor's own model key (BYOK);
without a key it falls back to a mock router for demonstration. Use a
low-limit key: BYOK keys are stored in browser local storage.

This page loads no third-party scripts. Screenshot OCR runs on the visitor's
device with a self-hosted engine in `ocr/` (tesseract.js 5.1.1, LSTM-only
core, eng+chi_sim `best_int` language data — the same engine and languages
ShareShield was evaluated with; Apache 2.0, see the license files in `ocr/`).
No CDN is involved, so a visitor's key never shares an origin with
third-party code, and images are never uploaded. First scan downloads the
engine and language files from this site (~8.5MB), then the browser caches
them. Only entity types and counts from the OCR text reach the agents.

## Honest limits

Automatic detection recall was 85/90 (94.4%) on a synthetic test set, 85%
including addresses, precision 94.4%. Always eyeball the result before
sharing. Built on ShareShield (zero-upload screenshot redaction), substantially
extended during the challenge with the agent network, audience policy,
post-redaction verification and (planned) consent-gated cross-site calls.

## Files

- `agent-manifest.json` — site manifest (networks, router, peer policy, actions)
- `shareshield_gate.network.json` — agent network definition
- `site-actions.js` / `site.js` — site action registration / runtime mount
- `links.json`, `agent-mcp.json`, `.well-known/` — linking and MCP declarations (static bundle: no public MCP facade)
- `bridge/` — cross-site action bridge (shares no actions yet)
- `runtime/` — vendored official runtime, unmodified
- `ocr/` — self-hosted tesseract.js engine, worker, LSTM core and eng/chi_sim language data
