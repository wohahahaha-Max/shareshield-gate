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

// --- Mock reply presentation (page layer only) ---
// The vendored runtime's mock model embeds the raw tool-result JSON in its
// reply text. We cannot (and do not) modify the runtime; instead this page
// re-renders that one bubble as a plain-language summary card, keeping the
// raw counts-only JSON in a collapsed <details> for inspection. Real-model
// (BYOK) replies do not contain "(mock summary)" and are left untouched.
(function prettyMockReplies() {
  if (typeof document === "undefined") return;
  const LABELS = {
    phone: ["phone number", "phone numbers"],
    email: ["email address", "email addresses"],
    order_number: ["order number", "order numbers"],
    card_number: ["card number", "card numbers"],
    id_number: ["ID number", "ID numbers"],
    secret_key: ["secret key", "secret keys"],
  };
  const SCENARIOS = {
    public: "a public post",
    social: "a social share",
    vendor: "an external vendor",
    internal: "an internal colleague",
  };
  const GRADE_COLORS = { Low: "#145c37", Caution: "#b34d12", High: "#c2410c", Critical: "#8c1630" };

  const style = document.createElement("style");
  style.textContent = `
    .mock-card{background:#fff;border:1px solid #cfddfb;border-radius:16px 13px 18px 14px;
      padding:14px 16px;box-shadow:0 10px 24px -16px rgba(36,86,214,.45);white-space:normal}
    .mock-card .mock-head{display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-weight:800}
    .mock-card .mock-tag{background:#fff3d6;border:1px solid #e8cf8f;color:#7a5a00;border-radius:999px;
      padding:1px 10px;font-size:12px;font-weight:700}
    .mock-card .mock-grade{font-size:20px}
    .mock-card p{margin:8px 0 0;color:#2a3040}
    .mock-card .mock-note{color:#5f6878;font-size:13px}
    .mock-card details{margin-top:10px}
    .mock-card summary{cursor:pointer;color:#2456d6;font-size:13px;font-weight:650;min-height:24px}
    .mock-card pre{white-space:pre-wrap;word-break:break-word;background:#f6f8fc;border:1px dashed #cfddfb;
      border-radius:12px;padding:10px;font-size:12px;max-height:220px;overflow:auto;margin:8px 0 0}`;
  document.head.appendChild(style);

  function parseMock(text) {
    const score = text.match(/"risk_score"\s*:\s*(\d+)/);
    const grade = text.match(/"risk_grade"\s*:\s*"([^"]+)"/);
    const scenario = text.match(/"scenario"\s*:\s*"([^"]+)"/);
    const found = [];
    const findBlock = text.match(/"find"\s*:\s*\{([^}]*)\}/);
    if (findBlock) {
      for (const m of findBlock[1].matchAll(/"([a-z_]+)"\s*:\s*(\d+)/g)) {
        const n = Number(m[2]);
        if (n > 0) found.push([m[1], n]);
      }
    }
    return {
      score: score ? Number(score[1]) : null,
      grade: grade ? grade[1] : null,
      scenario: scenario ? scenario[1] : null,
      found,
    };
  }

  function foundSentence(found) {
    if (!found.length) return "Nothing was detected in the scan summary.";
    const parts = found.map(([type, n]) => {
      const label = LABELS[type] || [type.replace(/_/g, " "), type.replace(/_/g, " ") + "s"];
      return n + " " + (n === 1 ? label[0] : label[1]);
    });
    const list = parts.length > 1
      ? parts.slice(0, -1).join(", ") + " and " + parts[parts.length - 1]
      : parts[0];
    return "Found " + list + ". Keep them redacted before sending.";
  }

  function render(bubble, rawText) {
    const info = parseMock(rawText);
    const card = document.createElement("div");
    card.className = "mock-card";

    const head = document.createElement("div");
    head.className = "mock-head";
    const who = document.createElement("span");
    who.textContent = "Gatekeeper";
    const tag = document.createElement("span");
    tag.className = "mock-tag";
    tag.textContent = "mock demo";
    head.append(who, tag);
    if (info.grade && info.score !== null) {
      const grade = document.createElement("span");
      grade.className = "mock-grade";
      grade.style.color = GRADE_COLORS[info.grade] || "#161a22";
      grade.textContent = info.grade + " · " + info.score + "/100";
      head.appendChild(grade);
    }
    card.appendChild(head);

    const body = document.createElement("p");
    body.textContent = foundSentence(info.found) +
      (info.scenario && SCENARIOS[info.scenario]
        ? " Checked for " + SCENARIOS[info.scenario] + "."
        : "") +
      " Actual values never left your browser — only counts were shared.";
    card.appendChild(body);

    const note = document.createElement("p");
    note.className = "mock-note";
    note.textContent = "This is a mock reply, not a real model judgment. Add your own AI key above for a real model.";
    card.appendChild(note);

    const details = document.createElement("details");
    const summary = document.createElement("summary");
    summary.textContent = "Raw tool result (counts only)";
    const pre = document.createElement("pre");
    pre.textContent = rawText;
    details.append(summary, pre);
    card.appendChild(details);

    bubble.replaceChildren(card);
    bubble.dataset.mockPretty = "1";
  }

  // Wait for the bubble text to settle (streaming) before re-rendering.
  const seen = new WeakMap();
  function scan() {
    for (const bubble of document.querySelectorAll(".ns-msg.bot")) {
      if (bubble.querySelector(".mock-card")) continue;
      const text = bubble.textContent || "";
      if (!text.includes("(mock summary)") && !text.startsWith("(mock)")) continue;
      const prev = seen.get(bubble);
      if (!prev || prev.text !== text) {
        seen.set(bubble, { text, at: Date.now() });
        continue;
      }
      if (Date.now() - prev.at < 600) continue;
      render(bubble, text);
    }
  }
  new MutationObserver(scan).observe(document.documentElement, {
    childList: true, subtree: true, characterData: true,
  });
  setInterval(scan, 700);
})();
