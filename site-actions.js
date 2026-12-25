// Registers this website's operations with the agent runtime.
// agent-manifest.json loads this module through "actions.module". Only the names in
// "actions.agentTools" become model tools, called website_<name>.
//
// Hard privacy boundary: get_scan_summary returns a field-whitelisted copy of the
// local scan summary. Entity types, counts, audience and placeholders only —
// values, pixels and OCR plaintext can never pass through, even if page code
// accidentally put them in window.__scanSummary.

const ALLOWED_TYPES = new Set([
  "phone", "email", "secret_key", "id_number", "card_number",
  "order_number", "qr_code", "address", "name", "location",
]);
const ALLOWED_AUDIENCES = new Set([
  "public forum", "external vendor", "internal colleague",
]);

function sanitizeSummary(raw) {
  if (!raw || typeof raw !== "object") {
    return { scanned: false, found: {}, total: 0, note: "no local scan yet" };
  }
  const found = {};
  let total = 0;
  if (raw.found && typeof raw.found === "object") {
    for (const [type, count] of Object.entries(raw.found)) {
      if (!ALLOWED_TYPES.has(type)) continue;
      const n = Number.isInteger(count) && count > 0 ? Math.min(count, 999) : 0;
      if (n > 0) { found[type] = n; total += n; }
    }
  }
  const out = { scanned: true, found, total, note: "metadata only; values discarded" };
  if (ALLOWED_AUDIENCES.has(raw.audience)) out.audience = raw.audience;
  return out;
}

export function registerActions(actions) {
  actions.register({
    name: "get_scan_summary",
    description:
      "Read the redacted summary of the visitor's local scan: entity types and counts " +
      "only (e.g. phone: 1, secret_key: 1), plus the chosen audience. Never returns " +
      "values, pixels or OCR text. If scanned is false, the visitor must run the " +
      "local scan on the page first.",
    effect: "read",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    execute: () => sanitizeSummary(
      typeof window !== "undefined" ? window.__scanSummary : undefined),
  });
}
