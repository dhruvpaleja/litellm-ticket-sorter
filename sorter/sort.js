import { RULES, NOTES, LINKS } from "./rules.js";

// Names LiteLLM puts in front of "Exception" when the provider raised the error.
const PROVIDERS = {
  OpenAI: "OpenAI", Anthropic: "Anthropic", Azure: "Azure OpenAI", AzureOpenAI: "Azure OpenAI",
  Bedrock: "AWS Bedrock", VertexAI: "Google Vertex AI", Vertex_ai: "Google Vertex AI", Gemini: "Google Gemini",
  Groq: "Groq", Mistral: "Mistral", Cohere: "Cohere", Together_ai: "Together AI", Fireworks_ai: "Fireworks AI",
  Deepseek: "DeepSeek", Openrouter: "OpenRouter", Ollama: "Ollama", Hosted_vllm: "vLLM", Xai: "xAI", Perplexity: "Perplexity",
};

// The quick rule from LiteLLM's "Diagnosing Errors" page:
// "<Provider>Exception" in the message = the provider; no provider name = the gateway.
export function source(text) {
  const m = text.match(/\b([A-Z][A-Za-z_]*?)Exception\b/g) || [];
  for (const hit of m) {
    const name = hit.replace(/Exception$/, "");
    if (PROVIDERS[name]) return { who: "provider", name: PROVIDERS[name], proof: hit };
  }
  if (/"error"\s*:\s*\{/.test(text)) return { who: "gateway", name: "LiteLLM gateway", proof: "no <Provider>Exception in the message" };
  return { who: "unknown", name: "not sure yet", proof: "no error body found" };
}

export function facts(text) {
  const code = text.match(/"code"\s*:\s*"?(\d{3})"?/)?.[1] || text.match(/HTTP\/[\d.]+\s+(\d{3})/)?.[1] || text.match(/Error code:\s*(\d{3})/)?.[1];
  const type = text.match(/"(?:litellm_error_)?type"\s*:\s*"([a-z_]+)"/g)?.map((s) => s.match(/"([a-z_]+)"$/)[1]).find((t) => t !== "error");
  const group = text.match(/Received Model Group=([\w.\-/:]+)/)?.[1] || text.match(/model=([\w.\-/:]+)/)?.[1];
  const callId = text.match(/(?:x-litellm-call-id|litellm_call_id)"?\s*[:=]\s*"?([0-9a-f-]{16,})/i)?.[1];
  const version = text.match(/litellm_version"?\s*[:=]\s*"?v?([\d.]+)/i)?.[1] || text.match(/litellm[^\s]*?[:@ -]v?(1\.\d+\.\d+)/i)?.[1];
  const retries = text.match(/LiteLLM Retried:\s*(\d+)/)?.[1];
  return { code, type, group, callId, version, retries };
}

export function sort(text) {
  const hits = [];
  for (const r of RULES) {
    const found = r.match.map((rx) => text.match(rx)?.[0]).filter(Boolean);
    if (found.length) hits.push({ rule: r, evidence: [...new Set(found)].slice(0, 3), score: r.weight + found.length * 5 });
  }
  hits.sort((a, b) => b.score - a.score);
  const src = source(text);
  // a provider name in the message beats a generic gateway-looking match
  if (src.who === "provider") hits.sort((a, b) => (b.rule.who === "provider") - (a.rule.who === "provider") || b.score - a.score);
  const notes = NOTES.map((n) => { const m = text.match(n.match); return m && { id: n.id, text: n.say(m), link: n.link }; }).filter(Boolean);
  // whose problem it is: a broken deployment is the customer's even when a provider is named
  const top = hits[0]?.rule;
  const owner = top?.who === "setup" ? "setup" : src.who === "provider" ? "provider" : top?.who || src.who;
  return { source: src, owner, matches: hits, notes, facts: facts(text) };
}

// What to ask for when the ticket isn't enough yet (LiteLLM's "Reporting a problem").
export function missing(result) {
  const f = result.facts;
  const out = [];
  if (!f.callId) out.push("the x-litellm-call-id from the failed response");
  if (!f.version) out.push("your LiteLLM version (image tag, or litellm_version from /health/readiness/details)");
  if (!f.group) out.push("the model name the app requested");
  if (!result.matches.length) out.push("the full error object and the HTTP status");
  return out;
}

const OWNER = {
  provider: (n) => `This one is coming from ${n}, not from LiteLLM: the gateway passed on ${n}'s own error.`,
  gateway: () => "This one is LiteLLM itself refusing the request, on purpose. No provider was called.",
  setup: () => "This looks like something in your deployment rather than in LiteLLM or the provider.",
  client: () => "This one is about the request the app is sending.",
};

export function reply(result, name = "there") {
  const top = result.matches[0];
  const ask = missing(result);
  if (!top) {
    return [
      `Hi ${name}, thanks for reaching out. I couldn't match this to a known error yet.`,
      "",
      `Could you send ${ask.join(", ")}? With the call id I can find the exact request in the logs.`,
    ].join("\n");
  }
  const r = top.rule;
  const who = result.owner;
  const lines = [
    `Hi ${name}, thanks for the details. ${OWNER[who](result.source.name)}`,
    "",
    `What happened: ${r.cause}`,
    "",
    "What to do:",
    ...r.steps.map((s, i) => `${i + 1}. ${s}`),
  ];
  for (const n of result.notes) lines.push("", n.text);
  lines.push("", `Docs: ${r.link}`);
  if (ask.length) lines.push("", `If that doesn't fix it, send me ${ask[0]} and I'll trace it.`);
  else if (r.ask[0]) lines.push("", `One question so I'm sure: ${r.ask[0]}`);
  return lines.join("\n");
}

export { LINKS };
