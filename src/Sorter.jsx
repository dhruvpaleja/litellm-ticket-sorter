import { motion, AnimatePresence } from "framer-motion";
import { useMemo, useState } from "react";
import { sort, reply, missing } from "../sorter/sort.js";
import { SAMPLES } from "../sorter/samples.js";
import { Reveal } from "./motion";

export const OWNERS = [
  { id: "provider", label: "Provider", hint: "OpenAI, Anthropic, Azure… failed" },
  { id: "gateway", label: "Gateway", hint: "LiteLLM refused on purpose" },
  { id: "setup", label: "Their setup", hint: "deployment, network, pods" },
  { id: "client", label: "The request", hint: "what the app sent" },
];

/* whose problem: a track with a dot that slides to the owner */
export function OwnerTrack({ owner, compact = false }) {
  const i = Math.max(0, OWNERS.findIndex((o) => o.id === owner));
  const known = OWNERS.some((o) => o.id === owner);
  return (
    <div className="relative">
      <div className="grid grid-cols-4 rounded-[10px] bg-fog border border-line p-1 relative">
        {known && (
          <div className="absolute inset-1 pointer-events-none">
            <motion.div initial={false} animate={{ x: `${i * 100}%` }} transition={{ type: "spring", stiffness: 380, damping: 32 }}
              className="h-full w-1/4 rounded-[7px] bg-blue" />
          </div>
        )}
        {OWNERS.map((o) => (
          <div key={o.id} className={`relative z-10 text-center py-2 px-1 text-[12px] md:text-[13px] font-semibold transition-colors ${o.id === owner ? "text-white" : "text-steel"}`}>{o.label}</div>
        ))}
      </div>
      {!compact && <p className="mt-2 mono text-[11px] text-steel">{known ? OWNERS[i].hint : "not enough in the paste to tell yet"}</p>}
    </div>
  );
}

function mark(text, evidence) {
  if (!evidence.length) return text;
  const esc = evidence.map((e) => e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const parts = text.split(new RegExp(`(${esc.join("|")})`, "g"));
  return parts.map((p, i) => (evidence.includes(p) ? <mark key={i} className="bg-lav text-blue rounded-[3px] px-0.5">{p}</mark> : p));
}

const SEV = { high: "text-bad", medium: "text-warn", low: "text-ok" };

export default function Sorter() {
  const [pick, setPick] = useState(SAMPLES[0].id);
  const [text, setText] = useState(SAMPLES[0].text);
  const [copied, setCopied] = useState(false);
  const sample = SAMPLES.find((s) => s.id === pick);
  const res = useMemo(() => sort(text), [text]);
  const top = res.matches[0];
  const name = sample ? sample.from.split(" ·")[0] : "there";
  const out = reply(res, name);
  const evidence = [...res.matches.flatMap((h) => h.evidence), res.source.who === "provider" ? res.source.proof : null].filter(Boolean);
  const ask = missing(res);

  const choose = (s) => {
    setPick(s.id); setText(s.text);
    if (window.innerWidth < 1024) setTimeout(() => {
      const el = document.getElementById("verdict");
      if (window.__lenis) window.__lenis.scrollTo(el, { offset: -70 }); else el?.scrollIntoView({ behavior: "smooth" });
    }, 50);
  };

  return (
    <section id="sorter" className="bg-white border-y border-line">
      <div className="max-w-[1280px] mx-auto px-5 md:px-8 py-20 md:py-28">
        <Reveal>
          <p className="mono text-[12px] uppercase text-blue">The sorter · try it</p>
          <h2 className="kin mt-4 text-[clamp(34px,5.2vw,68px)] max-w-[18ch]">Pick a ticket, or paste the error you got.</h2>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)_minmax(0,1.1fr)] gap-4">
          <div className="frame overflow-hidden">
            <div className="mono text-[11px] uppercase px-4 py-3 border-b border-line text-steel">Queue · APAC + EMEA</div>
            <div className="flex lg:block overflow-x-auto">
              {SAMPLES.map((s) => (
                <button key={s.id} onClick={() => choose(s)}
                  className={`shrink-0 w-[220px] lg:w-full text-left px-4 py-3.5 border-r lg:border-r-0 lg:border-b border-line transition-colors ${pick === s.id ? "bg-lav" : "hover:bg-fog"}`}>
                  <div className="mono text-[11px] text-steel">{s.from}</div>
                  <div className="mt-1 text-[14px] font-semibold leading-snug">{s.subject}</div>
                </button>
              ))}
              <button onClick={() => { setPick("own"); setText(""); setTimeout(() => document.getElementById("paste-box")?.focus(), 30); }}
                className={`shrink-0 w-[200px] lg:w-full text-left px-4 py-3.5 mono text-[13px] text-blue ${pick === "own" ? "bg-lav" : "hover:bg-fog"}`}>+ paste your own</button>
            </div>
          </div>

          <div className="frame flex flex-col overflow-hidden">
            <div className="mono text-[11px] uppercase px-4 py-3 border-b border-line text-steel flex justify-between"><span>What they sent</span><span>edit me</span></div>
            <textarea id="paste-box" value={text} onChange={(e) => { setText(e.target.value); if (pick !== "own") setPick("own"); }}
              spellCheck={false} placeholder='Paste an error body, a log line or kubectl output, e.g. {"error": {"message": "litellm.RateLimitError: ..."}}'
              className="mono text-[12px] leading-relaxed p-4 min-h-[200px] flex-1 resize-y outline-none focus:bg-fog/60" />
            <div className="border-t border-line p-4 mono text-[11.5px] leading-relaxed text-steel max-h-[190px] overflow-auto whitespace-pre-wrap break-words">
              <span className="uppercase text-[11px] text-ink">what it read</span>{"\n"}{evidence.length ? mark(text, evidence) : "nothing yet"}
            </div>
          </div>

          <div id="verdict" className="frame flex flex-col overflow-hidden scroll-mt-20">
            <div className="p-4 md:p-5 border-b border-line">
              <div className="mono text-[11px] uppercase text-steel mb-3">Whose problem is it</div>
              <OwnerTrack owner={res.owner} />
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 mono text-[11px] text-steel">
                {res.source.who === "provider" && <span>named: <b className="text-ink">{res.source.proof}</b></span>}
                {res.facts.code && <span>status <b className="text-ink">{res.facts.code}</b></span>}
                {res.facts.type && <span>type <b className="text-ink">{res.facts.type}</b></span>}
                {res.facts.group && <span>model <b className="text-ink">{res.facts.group}</b></span>}
              </div>
            </div>
            <AnimatePresence mode="wait">
              <motion.div key={(top?.rule.id || "none") + res.owner} initial={{ opacity: 0, y: 8, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0 }} transition={{ duration: .35 }} className="p-4 md:p-5">
                {top ? (
                  <>
                    <h3 className="text-[22px] font-bold tracking-[-0.03em] leading-tight">{top.rule.title}</h3>
                    <p className={`mono text-[11px] uppercase mt-1 ${SEV[top.rule.severity]}`}>{top.rule.severity} · usual status {top.rule.status}</p>
                    <p className="mt-3 text-[15px] leading-relaxed">{top.rule.cause}</p>
                    <ol className="mt-4 space-y-2 text-[14px]">
                      {top.rule.steps.map((s, i) => <li key={i} className="flex gap-3"><span className="mono text-blue">{i + 1}</span><span>{s}</span></li>)}
                    </ol>
                    {res.notes.map((n) => <p key={n.id} className="mt-3 text-[13.5px] bg-lav/60 rounded-[8px] px-3 py-2">{n.text}</p>)}
                    {ask.length > 0 && <p className="mt-3 mono text-[11px] text-steel">still need: {ask.join(" · ")}</p>}
                  </>
                ) : (
                  <p className="text-[15px] text-steel">Nothing I recognise yet. The reply asks for the call id and the full error instead of guessing.</p>
                )}
              </motion.div>
            </AnimatePresence>
            <div className="mt-auto border-t border-line">
              <div className="px-4 py-3 bg-night text-white flex justify-between items-center">
                <span className="mono text-[11px] uppercase">Reply, ready to check and send</span>
                <button onClick={() => { navigator.clipboard?.writeText(out); setCopied(true); setTimeout(() => setCopied(false), 1300); }} className="mono text-[12px] bg-white text-blue rounded-[6px] px-2.5 py-1">{copied ? "copied" : "copy"}</button>
              </div>
              <pre className="p-4 text-[13px] leading-relaxed whitespace-pre-wrap font-sans max-h-[280px] overflow-auto">{out}</pre>
            </div>
          </div>
        </div>
        <p className="mt-4 mono text-[12px] text-steel">Runs in your browser. Nothing you paste leaves the page.</p>
      </div>
    </section>
  );
}
