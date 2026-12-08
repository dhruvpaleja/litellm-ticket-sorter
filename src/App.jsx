import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { SmoothScroll, Reveal, Arrow, easeOut } from "./motion";
import Sorter, { OwnerTrack } from "./Sorter";
import { sort } from "../sorter/sort.js";
import { SAMPLES } from "../sorter/samples.js";
import { RULES } from "../sorter/rules.js";

const REPO = "https://github.com/dhruvpaleja/litellm-ticket-sorter";

const word = (w, i, cls = "") => (
  <motion.span key={i} className={`inline-block mr-[0.2em] ${cls}`} initial={{ opacity: 0, y: "0.5em", filter: "blur(10px)" }}
    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 1, delay: 0.15 + i * 0.08, ease: easeOut }}>{w}</motion.span>
);

/* live element: an error arrives, the sorter finds the name in it, the dot moves to the owner */
function errorLine(text) {
  return text.match(/"message":\s*"([^"]{0,150})/)?.[1] || text.split("\n").filter(Boolean).slice(-3).join(" ").slice(0, 150);
}
function Live() {
  const [i, setI] = useState(0);
  const [stage, setStage] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setStage((s) => { if (s === 2) { setI((n) => (n + 1) % SAMPLES.length); return 0; } return s + 1; }), 1500);
    return () => clearInterval(t);
  }, []);
  const s = SAMPLES[i];
  const r = sort(s.text);
  const line = errorLine(s.text);
  const proof = r.source.who === "provider" ? r.source.proof : r.matches[0]?.evidence[0];
  const parts = proof && line.includes(proof) ? line.split(proof) : [line];
  return (
    <div className="frame w-full max-w-[470px] shadow-[0_30px_60px_-30px_rgba(1,23,190,.35)]">
      <div className="flex justify-between items-center px-4 py-2.5 border-b border-line mono text-[11px] uppercase text-steel">
        <span>new ticket</span><span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-ok" />sorting</span>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={s.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: .3 }} className="p-4">
          <div className="mono text-[11px] text-steel">{s.from}</div>
          <div className="text-[15px] font-semibold">{s.subject}</div>
          <p className="mt-2 mono text-[11px] leading-snug bg-fog rounded-[8px] p-2.5 h-[66px] overflow-hidden break-all">
            {parts.length > 1 && stage >= 1 ? <>{parts[0]}<mark className="bg-blue text-white rounded-[3px] px-0.5">{proof}</mark>{parts.slice(1).join(proof)}</> : line}
          </p>
          <div className="mt-3"><OwnerTrack owner={stage >= 2 ? r.owner : null} compact /></div>
          <div className="mt-2 h-[18px] mono text-[11.5px] text-blue truncate">{stage >= 2 && r.matches[0] ? `→ ${r.matches[0].rule.title.toLowerCase()}` : <span className="text-steel">reading<span className="caret">_</span></span>}</div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* parallax: the gateway's routing lines behind the hero */
function Lines({ y }) {
  return (
    <motion.svg style={{ y }} aria-hidden viewBox="0 0 600 600" className="absolute -right-24 top-6 w-[620px] h-[620px] hidden md:block pointer-events-none opacity-70">
      {[90, 190, 290, 390, 490].map((yy, k) => (
        <path key={k} d={`M40 300 C 220 300, 260 ${yy}, 560 ${yy}`} fill="none" stroke="#919be3" strokeWidth="1.5" className="flow" />
      ))}
      <circle cx="40" cy="300" r="7" fill="#fff" stroke="#0117be" strokeWidth="2" />
      {[90, 190, 290, 390, 490].map((yy) => <circle key={yy} cx="560" cy={yy} r="5" fill="#fff" stroke="#919be3" strokeWidth="1.5" />)}
    </motion.svg>
  );
}

function Hero() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const ly = useTransform(scrollYProgress, [0, 1], [0, 180]);
  const fy = useTransform(scrollYProgress, [0, 1], [0, -70]);
  const a = "Provider".split(" ");
  const b = "or gateway?".split(" ");
  return (
    <section ref={ref} className="relative overflow-hidden grid-dots border-b border-line">
      <Lines y={ly} />
      <div className="relative max-w-[1280px] mx-auto px-5 md:px-8 pt-14 md:pt-24 pb-20 md:pb-28">
        <p className="mono text-[12px] uppercase text-blue">For the Senior Support Engineer, EMEA and APAC role</p>
        <h1 className="kin mt-5 text-[clamp(56px,10.5vw,150px)]">
          <span className="block">{a.map((w, i) => word(w, i))}</span>
          <span className="block text-blue">{b.map((w, i) => word(w, i + a.length))}</span>
        </h1>
        <div className="mt-12 grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_auto] gap-10 md:gap-16 items-end">
          <motion.div initial={{ opacity: 0, y: 14, filter: "blur(8px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 1, delay: .9, ease: easeOut }}>
            <p className="text-[19px] md:text-[22px] leading-snug max-w-[38ch]">
              Every LiteLLM ticket starts with that question. This sorter answers it from your own error docs, names the cause, and drafts the reply.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#sorter" className="btn btn-blue">Try the sorter <Arrow className="w-4 h-4" /></a>
              <a href={REPO} className="btn btn-ghost">Read the code</a>
            </div>
          </motion.div>
          <motion.div style={{ y: fy }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 1.1 }}><Live /></motion.div>
        </div>
      </div>
    </section>
  );
}

const SHOTS = ["d1", "d2", "d3", "d4", "d5", "d6", "d8", "d7"];
function Marquee() {
  const row = [...SHOTS, ...SHOTS];
  return (
    <section className="py-14 md:py-20 overflow-hidden border-b border-line">
      <Reveal className="max-w-[1280px] mx-auto px-5 md:px-8">
        <p className="mono text-[12px] uppercase text-blue">Built from</p>
        <p className="mt-3 text-[18px] md:text-[20px] max-w-[62ch]">Your Error Reference, Diagnosing Errors, Exception Mapping, Outage Troubleshooting and Fallbacks pages. Every answer links back to the section it came from.</p>
      </Reveal>
      <div className="mt-9 flex gap-5 w-max marq">
        {row.map((s, i) => <img key={i} src={`./img/${s}.jpg`} alt="A page from LiteLLM's docs" loading="lazy" className="h-[170px] md:h-[250px] w-auto rounded-[12px] border border-line shadow-sm" />)}
      </div>
    </section>
  );
}

const WHO = { gateway: "gateway", provider: "provider", setup: "setup", client: "request" };
function Why() {
  return (
    <section className="bg-night text-white">
      <div className="max-w-[1280px] mx-auto px-5 md:px-8 py-20 md:py-28 grid grid-cols-1 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] gap-12 lg:gap-20 items-start">
        <Reveal>
          <p className="mono text-[12px] uppercase text-peri">Why build this</p>
          <h2 className="kin mt-4 text-[clamp(32px,4.8vw,60px)]">Half the queue isn't LiteLLM's fault. The customer still writes to you.</h2>
          <div className="mt-8 space-y-5 text-[17px] md:text-[19px] leading-relaxed text-white/75 max-w-[52ch]">
            <p>Your docs already have the rule: if the message says <span className="mono text-white">AnthropicException</span>, Anthropic failed. If it names no provider, the gateway did. But a customer at 2am doesn't read the error that way. They see a 429 and think LiteLLM is down.</p>
            <p>The tricky ones are where both look alike: a provider 429 against LiteLLM's own rate limit, a cooldown that hides the real failure behind it, a fallback chain that reports the first group's error and not the last one's.</p>
            <p>So the sorter does the reading, shows the exact words it went on, and hands the engineer a reply to check. The engineer still decides; the first answer just goes out sooner.</p>
          </div>
        </Reveal>
        <Reveal delay={.1}>
          <div className="rounded-[14px] border border-white/20 overflow-hidden">
            <div className="mono text-[11px] uppercase px-4 py-3 border-b border-white/20 text-peri">{RULES.length} causes it knows, from docs.litellm.ai</div>
            {RULES.map((r) => (
              <a key={r.id} href={r.link} target="_blank" rel="noreferrer" className="flex justify-between gap-4 px-4 py-2.5 border-b border-white/10 last:border-0 hover:bg-white/5">
                <span className="text-[15px]">{r.title}</span><span className="mono text-[11px] text-peri shrink-0">{WHO[r.who]} · {r.status}</span>
              </a>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

const TESTS = [
  "every rule has a docs link, steps and an owner",
  "provider vs gateway follows the docs' quick rule",
  "provider 429 is not mistaken for LiteLLM's own rate limit",
  "gateway's own 429 is read as the gateway",
  "each sample lands on the right cause",
  "tag routing is not read as a plain access denial",
  "fallback notes: no fallback set, chain reports the first group",
  "facts: status, type, model group, call id, version",
  "a broken api_base is their setup even though Azure is named",
  "reply names the owner, the steps and the doc",
  "unknown paste asks for the call id instead of guessing",
];
function Tests() {
  return (
    <section className="max-w-[1280px] mx-auto px-5 md:px-8 py-20 md:py-28 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-12 items-start">
      <Reveal>
        <p className="mono text-[12px] uppercase text-blue">How it works</p>
        <h2 className="kin mt-4 text-[clamp(30px,4.4vw,54px)]">Plain rules, tested, no model guessing.</h2>
        <ul className="mt-8 space-y-4 text-[16px] md:text-[17px] max-w-[50ch]">
          <li><b>Owner first.</b> It looks for a provider name before anything else, the same way your Diagnosing Errors page says to.</li>
          <li><b>Then the cause.</b> Each rule is one object: the words that point to it, the cause, the steps, the follow-up question and the doc section.</li>
          <li><b>Reads the extras.</b> Retry counts, a fallback chain, "no fallback group found", an error that came mid-stream after a 200.</li>
          <li><b>Asks instead of guessing.</b> With no call id or version in the ticket, the reply asks for them, as your "Reporting a problem" section does.</li>
        </ul>
      </Reveal>
      <Reveal delay={.1}>
        <div className="frame overflow-hidden">
          <div className="mono text-[11px] uppercase px-4 py-3 border-b border-line flex justify-between text-steel"><span>npm test</span><span className="text-ok">{TESTS.length} passing</span></div>
          <ul className="p-4 mono text-[12px] space-y-1.5">
            {TESTS.map((t) => <li key={t} className="flex gap-2"><span className="text-ok">✔</span><span>{t}</span></li>)}
          </ul>
        </div>
      </Reveal>
    </section>
  );
}

const ROLE = [
  ["Your EMEA and APAC hours are my day", "I'm in Mumbai. The APAC morning and most of the European day fall inside my normal working hours, no night shift needed."],
  ["I've spent years on the other side of the ticket", "20,000+ consultations and 600+ interviews, and sales since I was 15 at Go Shoonya. I know how a stuck customer sounds."],
  ["I build what I support", "5 years building for the web: NestJS backends, the WhatsApp API, AI automations and MCP servers. I built the Jyotish app at Soul Yatri, used by 5,000 astrologers."],
  ["Honest about the gap", "Senior is a big word for a 20-year-old. I haven't run a gateway queue at your customers' scale. I read your error docs end to end to build this, and I'd learn the rest one ticket at a time."],
];
function Role() {
  return (
    <section id="me" className="border-t border-line bg-white">
      <div className="max-w-[1280px] mx-auto px-5 md:px-8 py-20 md:py-28">
        <Reveal>
          <p className="mono text-[12px] uppercase text-blue">Why me</p>
          <h2 className="kin mt-4 text-[clamp(32px,5vw,64px)] max-w-[17ch]">Find the root cause, then write it kindly.</h2>
        </Reveal>
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-4">
          {ROLE.map(([h, t], i) => (
            <Reveal key={h} delay={i * .05} className="frame p-6 md:p-8">
              <h3 className="text-[20px] font-bold tracking-[-0.02em]">{h}</h3>
              <p className="mt-2 text-[16px] text-steel leading-relaxed">{t}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Final() {
  return (
    <section className="bg-blue text-white">
      <div className="max-w-[1280px] mx-auto px-5 md:px-8 py-20 md:py-28">
        <Reveal>
          <h2 className="kin text-[clamp(40px,7vw,96px)] max-w-[14ch]">Give me the APAC queue.</h2>
          <p className="mt-6 text-[18px] text-white/80 max-w-[52ch]">I'm Dhruv Paleja, 20, from Mumbai. I've applied on your Ashby page for this role and I can join immediately.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="mailto:chindhru@gmail.com?subject=LiteLLM%20Senior%20Support%20Engineer" className="btn bg-white text-blue">chindhru@gmail.com <Arrow className="w-4 h-4" /></a>
            <a href={REPO} className="btn border border-white/40">The code</a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default function App() {
  return (
    <>
      <SmoothScroll />
      <div className="bg-night text-white text-[13px] text-center px-4 py-2.5 mono">Not LiteLLM's website. A job sample by Dhruv Paleja for the Senior Support Engineer role.</div>
      <div className="sticky top-0 z-30 bg-fog/90 backdrop-blur border-b border-line">
        <div className="max-w-[1280px] mx-auto px-5 md:px-8 h-14 flex items-center justify-between gap-3">
          <span className="text-[15px] font-semibold tracking-[-0.02em] whitespace-nowrap">ticket sorter <span className="hidden sm:inline text-steel font-normal">for LiteLLM</span></span>
          <nav className="flex items-center gap-5 text-[14px]">
            <a href="#sorter" className="hidden sm:inline text-steel hover:text-ink">Sorter</a>
            <a href="#me" className="btn btn-blue !py-2 whitespace-nowrap">About me</a>
          </nav>
        </div>
      </div>
      <main>
        <Hero />
        <Marquee />
        <Sorter />
        <Why />
        <Tests />
        <Role />
        <Final />
      </main>
      <footer className="max-w-[1280px] mx-auto px-5 md:px-8 py-8 mono text-[12px] text-steel">Made by Dhruv Paleja as a job sample. Not affiliated with LiteLLM or BerriAI. Screens are from docs.litellm.ai and litellm.ai. Sample tickets are made up.</footer>
    </>
  );
}
