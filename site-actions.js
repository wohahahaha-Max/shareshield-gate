// Site action exposed to the agent network. Returns redacted metadata ONLY:
// entity types and counts. Values, pixels and OCR plaintext never leave page code.
window.website_get_scan_summary = function () {
  return window.__scanSummary || { found: {}, total: 0, note: "no local scan yet" };
};
