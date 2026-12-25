// Mounts the official nsdeploy browser runtime (vendored in runtime/, Apache 2.0,
// unmodified) inside this page. Load with:
//   <script type="module" src="site.js"></script>

async function start() {
  const status = document.querySelector("#assistant-status");
  const siteBase = new URL("./", import.meta.url).href;
  try {
    const { boot } = await import("./runtime/index.js");
    const booted = await boot("#agent-app", {
      originUrl: siteBase,
      sandboxWorkerUrl: new URL("runtime/sandbox-worker.js", siteBase).href,
    });
    const engine = booted.engine;
    const needsKey = !engine.mockLLM && !engine.publisherFundedLLM
      && (!engine.byokKey || engine.byokKey === "demo");
    status.textContent = needsKey
      ? "Gatekeeper needs your AI provider key. Add it in AI model settings below."
      : "Gatekeeper connected. It only ever sees redacted metadata (types & counts).";
    return engine;
  } catch (error) {
    status.textContent =
      "The Gatekeeper could not load. The local scan above still works on its own.";
    console.error("Gatekeeper startup failed", error);
    return null;
  }
}

if (typeof window !== "undefined") {
  await start();
}
