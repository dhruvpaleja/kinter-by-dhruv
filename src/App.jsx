import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import CUTS from "./data/cuts.json";

const ease = [0.22, 1, 0.36, 1];
const BASE = import.meta.env.BASE_URL;
const M = `${BASE}m/`;
const JOB = "https://jobs.lever.co/kinter/114018b0-1273-45cd-8155-f20484732cdb";
const FILM = "https://www.kinter.ai/";
const FILM_LEN = 96;
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const HERO_WORDS = ["readable on a phone.", "ready for the feed.", "three posts, not one."];
const IDS = ["slack", "setup", "proof"];
const TABS = { slack: "Asks you in Slack", setup: "Set up once", proof: "Linked to proof" };
const WHY = {
  slack: "The moment finance leads will care about most: the agent stops and asks a person, in Slack, then an auditor agent checks its work. In the film this is a small window in a wide frame. Here it fills the screen.",
  setup: "One task, set up once, repeating every month. This is the promise that saves a team a day each close, so it gets its own short post with the form zoomed in.",
  proof: "Accountants buy evidence. This cut shows the work papers, the question linked to its source, and the vault and audit trail at the end.",
};
const POSTS = {
  slack: "Month-end close shouldn't need you to chase anyone.\n\nWhen something needs you, your Kinter agent asks in Slack. A separate auditor agent spot checks the work before your team signs off.",
  setup: "Set up a close task once. It runs every month.\n\nDescribe the work, Kinter drafts the plan, you make it yours. Then it shows up on schedule, close after close.",
  proof: "Every number, linked to its proof.\n\nKinter prepares the work papers, ties each question to its evidence, and keeps every document and action in one audit trail.",
};
const PLAN = [
  ["One agent moment per post", "The launch film holds at least six strong moments. Each becomes its own short post for LinkedIn and X, cut tight and zoomed in on the part of the screen that matters."],
  ["Words a controller would say", "Titles in plain finance language: close, accruals, audit trail. No AI buzzwords. The voiceover you already recorded becomes the captions."],
  ["Customer moments next", "When a team closes early with Kinter, that becomes a short clip in the same style: the task, the agent's question, the sign-off."],
  ["Fix the small leaks", "Small things that cost trust. Right now kinter.ai tells Google your YouTube is youtube.com/kinter, which is someone else's channel. I check things like that every week."],
];

function useSmoothScroll() {
  useEffect(() => {
    if (reduced()) return;
    let lenis, id = 0, alive = true;
    const onClick = (e) => {
      const a = e.target.closest('a[href^="#"]');
      const href = a?.getAttribute("href");
      if (!a || !href || href === "#" || !lenis) return;
      const el = document.querySelector(href);
      if (el) { e.preventDefault(); lenis.scrollTo(el, { offset: -84 }); }
    };
    import("lenis").then(({ default: Lenis }) => {
      if (!alive) return;
      lenis = new Lenis({ lerp: 0.1 });
      const raf = (t) => { lenis.raf(t); id = requestAnimationFrame(raf); };
      id = requestAnimationFrame(raf);
    });
    document.addEventListener("click", onClick);
    return () => { alive = false; cancelAnimationFrame(id); lenis?.destroy(); document.removeEventListener("click", onClick); };
  }, []);
}

function Reveal({ children, delay = 0, className = "", y = 22, ...rest }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y, filter: "blur(8px)" }} whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.9, delay, ease }} {...rest}>
      {children}
    </motion.div>
  );
}

function RotatingWord({ word }) {
  return (
    <span className="relative inline-block h-[1.1em] overflow-hidden align-top">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={word} className="inline-block font-serif font-medium tracking-[-0.03em] text-lime" initial={{ y: "100%", opacity: 0, filter: "blur(6px)" }} animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
          exit={{ y: "-100%", opacity: 0, filter: "blur(6px)", transition: { duration: 0.25, ease: "easeIn" } }} transition={{ duration: 0.55, ease }}>{word}</motion.span>
      </AnimatePresence>
    </span>
  );
}

const BTN = "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full transition duration-300 active:scale-[.97]";
const Chev = () => <svg width="8" height="12" viewBox="0 0 8 12" aria-hidden="true"><path d="M1.5 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>;
const Logo = ({ c = "currentColor" }) => (
  <svg width="20" height="20" viewBox="0 0 32 32" aria-hidden="true"><rect x="2" y="2" width="12" height="12" fill={c} /><rect x="18" y="18" width="12" height="12" fill={c} /><path d="M18 2h12v12z M2 30V18h12z" fill={c} /></svg>
);

function ConceptStrip() {
  return (
    <div className="fixed inset-x-0 top-0 z-[60] flex h-7 items-center justify-center bg-lime px-3 text-center text-[12px] leading-none text-oak">
      <span>Concept by <a href="https://dhruvpaleja.vercel.app" className="underline underline-offset-2">Dhruv Paleja</a> &middot; not an official Kinter site</span>
    </div>
  );
}

function Nav() {
  return (
    <motion.header initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }} className="fixed inset-x-0 top-7 z-50 border-b border-line bg-oak/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-8 px-5 sm:px-8">
        <a href="#top" aria-label="Back to top" className="flex items-baseline gap-2">
          <span className="text-[21px] font-bold leading-none tracking-[-0.04em]">dhruv</span>
          <span className="hidden text-[14px] text-mute sm:inline">for Kinter</span>
        </a>
        <nav className="mx-auto hidden items-center gap-8 text-[15px] text-dust md:flex">
          {[["#film", "The film"], ["#cuts", "The cuts"], ["#plan", "The plan"], ["#me", "Me"]].map(([h, t]) => (
            <a key={h} href={h} className="transition hover:text-paper">{t}</a>
          ))}
        </nav>
        <a href={JOB} className={`${BTN} cta ml-auto px-4 py-2 text-[14px] font-semibold md:ml-0`}>Apply link <Chev /></a>
      </div>
    </motion.header>
  );
}

/* live element: the phone plays each cut in turn, muted, with a progress line */
function HeroPhone() {
  const [i, setI] = useState(0);
  const [p, setP] = useState(0);
  const ref = useRef(null);
  const id = IDS[i];
  useEffect(() => { setP(0); const v = ref.current; if (v) { v.currentTime = 0; v.play?.().catch(() => {}); } }, [i]);
  return (
    <div className="relative mx-auto w-[min(76vw,320px)] lg:w-[340px]">
      <div className="phone relative aspect-[4/5] overflow-hidden bg-black">
        <video ref={ref} key={id} src={`${M}kinter-${id}.mp4`} poster={`${M}kinter-${id}.jpg`} muted playsInline autoPlay preload="metadata"
          onTimeUpdate={(e) => setP(e.currentTarget.currentTime / (e.currentTarget.duration || CUTS[id].len))}
          onEnded={() => setI((i + 1) % IDS.length)} className="h-full w-full object-cover" />
        <div className="absolute inset-x-4 top-3 h-[3px] overflow-hidden rounded-full bg-white/20"><div className="h-full bg-lime" style={{ width: `${p * 100}%` }} /></div>
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2" role="tablist" aria-label="Pick a cut">
        {IDS.map((x, k) => (
          <button key={x} role="tab" aria-selected={k === i} onClick={() => setI(k)}
            className={`whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] transition ${k === i ? "bg-lime text-oak" : "bg-white/8 text-dust hover:bg-white/15"}`}>{TABS[x]}</button>
        ))}
      </div>
    </div>
  );
}

function Hero() {
  const [w, setW] = useState(0);
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const yPhone = useTransform(scrollYProgress, [0, 1], [0, 140]);
  const yGlow = useTransform(scrollYProgress, [0, 1], [0, -120]);
  useEffect(() => { if (reduced()) return; const id = setInterval(() => setW((x) => (x + 1) % HERO_WORDS.length), 2600); return () => clearInterval(id); }, []);
  const words = "Your launch film, made".split(" ");
  return (
    <section id="top" ref={ref} className="relative overflow-hidden px-5 pb-20 pt-36 sm:px-8 sm:pt-40 lg:pb-28">
      <motion.div style={{ y: yGlow }} aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -right-32 -top-24 h-[520px] w-[520px] rounded-full bg-lime/12 blur-[130px]" />
        <div className="grain absolute inset-0 opacity-70" />
      </motion.div>
      <div className="relative mx-auto grid max-w-[1200px] items-center gap-14 lg:grid-cols-[1.3fr_1fr]">
        <div>
          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }} className="text-[15px] text-mute">A free demo for Kinter, made by Dhruv</motion.p>
          <h1 className="mt-5 font-bold leading-[1] tracking-[-0.05em] [font-size:clamp(2.5rem,6vw,5.4rem)]">
            {words.map((wd, k) => (
              <motion.span key={k} className="inline-block whitespace-pre" initial={{ opacity: 0, y: 26, filter: "blur(10px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 0.8, delay: 0.08 + k * 0.06, ease }}>{wd} </motion.span>
            ))}
            <br />
            <RotatingWord word={HERO_WORDS[w]} />
          </h1>
          <Reveal delay={0.5}>
            <p className="mt-7 max-w-[540px] text-[19px] leading-relaxed text-dust">Your product film looks great on a laptop. In a phone feed, the screens are too small to read. So I cut it into three short posts, one agent moment each, zoomed in on the part that matters.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#cuts" className={`${BTN} cta px-5 py-3 text-[15px] font-semibold`}>Watch the cuts <Chev /></a>
              <a href="#film" className={`${BTN} border border-white/20 px-5 py-3 text-[16px] hover:bg-white/8`}>See where they come from</a>
            </div>
          </Reveal>
        </div>
        <motion.div style={{ y: yPhone }} initial={{ opacity: 0, y: 40, filter: "blur(12px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} transition={{ duration: 1.1, delay: 0.3, ease }}>
          <HeroPhone />
        </motion.div>
      </div>
    </section>
  );
}

function Marquee() {
  const items = Array.from({ length: 12 }, (_, k) => k);
  const row = [...items, ...items];
  return (
    <section aria-label="Stills from Kinter's launch film" className="overflow-hidden border-y border-line bg-bark py-14 sm:py-16">
      <Reveal className="mx-auto mb-9 max-w-[1200px] px-5 sm:px-8">
        <p className="max-w-[640px] text-[18px] leading-relaxed text-dust">Stills from the launch film on kinter.ai. Every one of these is a post waiting to happen.</p>
      </Reveal>
      <div className="flex w-max gap-5 [animation:ticker_80s_linear_infinite] hover:[animation-play-state:paused]">
        {row.map((k, n) => (
          <div key={n} className="w-[260px] shrink-0 overflow-hidden rounded-xl border border-line bg-paper sm:w-[300px]">
            <img src={`${M}st/m${k}.jpg`} alt="" loading="lazy" className="aspect-video w-full object-cover" />
          </div>
        ))}
      </div>
    </section>
  );
}

/* the film as a bar: where each cut's moments come from. Tap a block to see that frame and the zoom I used. */
function Film() {
  const [sel, setSel] = useState({ id: "slack", i: 0 });
  const seg = CUTS[sel.id].segs[sel.i];
  const color = { slack: "#d9ff2f", setup: "#fcfaf8", proof: "#8a837e" };
  return (
    <section id="film" className="px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-[1200px]">
        <Reveal>
          <h2 className="max-w-[900px] font-serif font-medium leading-[1.02] tracking-[-0.03em] [font-size:clamp(2.2rem,4.8vw,4.2rem)]">Ninety-six seconds, thirteen moments, three posts.</h2>
          <p className="mt-5 max-w-[660px] text-[18px] leading-relaxed text-dust">Here is your launch film from start to end. The blocks are the moments I kept. Tap one to see the frame and the part I zoomed in on.</p>
        </Reveal>
        <Reveal className="mt-10 rounded-3xl border border-line bg-bark p-5 sm:p-8">
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-[14px] text-dust">
            {IDS.map((id) => <span key={id}><span className="mr-2 inline-block h-3 w-3 rounded-sm align-middle" style={{ background: color[id] }} />{TABS[id]}</span>)}
          </div>
          <div className="relative mt-6 h-14 overflow-hidden rounded-xl bg-oak">
            {IDS.flatMap((id) => CUTS[id].segs.map((s, i) => (
              <button key={`${id}-${i}`} onClick={() => setSel({ id, i })} aria-label={`${TABS[id]}: ${s.line}`}
                className="absolute inset-y-1 rounded-md transition hover:brightness-110" style={{ left: `${(s.a / FILM_LEN) * 100}%`, width: `${((s.b - s.a) / FILM_LEN) * 100}%`, background: color[id], outline: sel.id === id && sel.i === i ? "3px solid #fcfaf8" : "none", outlineOffset: 2, opacity: sel.id === id && sel.i === i ? 1 : 0.7 }} />
            )))}
          </div>
          <div className="mt-2 flex justify-between text-[13px] text-mute tnum"><span>0:00</span><span>1:36</span></div>
          <AnimatePresence mode="wait">
            <motion.div key={`${sel.id}-${sel.i}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="mt-6 grid items-center gap-6 lg:grid-cols-[1.4fr_1fr]">
              <div className="relative overflow-hidden rounded-xl border border-line">
                <img src={`${M}st/${sel.id}-${sel.i}.jpg`} alt="" className="block w-full" />
                <div className="absolute inset-0 bg-oak/45" />
                <motion.div layout className="absolute border-[3px] border-lime shadow-[0_0_0_9999px_rgba(31,27,25,.35)]" style={{ left: `${seg.box[0] * 100}%`, top: `${seg.box[1] * 100}%`, width: `${seg.box[2] * 100}%`, height: `${seg.box[3] * 100}%`, backgroundImage: `url(${M}st/${sel.id}-${sel.i}.jpg)`, backgroundSize: `${100 / seg.box[2]}% ${100 / seg.box[3]}%`, backgroundPosition: `${seg.box[2] < 1 ? (seg.box[0] / (1 - seg.box[2])) * 100 : 0}% ${seg.box[3] < 1 ? (seg.box[1] / (1 - seg.box[3])) * 100 : 0}%` }} />
              </div>
              <div>
                <p className="text-[14px] text-mute tnum">From {Math.floor(seg.a)}s to {Math.ceil(seg.b)}s in the film &middot; {TABS[sel.id]}</p>
                <p className="mt-3 font-serif text-[30px] font-medium leading-[1.1] tracking-[-0.02em]">&ldquo;{seg.line}&rdquo;</p>
                <p className="mt-3 text-[15px] leading-relaxed text-dust">The lime box is what fills the phone in my cut, so the words on screen are big enough to read.</p>
              </div>
            </motion.div>
          </AnimatePresence>
        </Reveal>
      </div>
    </section>
  );
}

function Copy({ text }) {
  const [ok, setOk] = useState(false);
  return (
    <button onClick={() => { navigator.clipboard?.writeText(text).then(() => { setOk(true); setTimeout(() => setOk(false), 1600); }); }}
      className={`${BTN} border border-white/20 px-3 py-1.5 text-[13px] text-dust hover:bg-paper hover:text-oak`}>{ok ? "Copied" : "Copy"}</button>
  );
}

/* the wow moment: the same seconds as they look in a feed today, then as my cut */
function Cuts() {
  const [i, setI] = useState(0);
  const [side, setSide] = useState("mine");
  const [muted, setMuted] = useState(true);
  const ref = useRef(null);
  const id = IDS[i]; const c = CUTS[id];
  useEffect(() => { const v = ref.current; if (v) { v.currentTime = 0; v.play?.().catch(() => {}); } }, [i, side]);
  return (
    <section id="cuts" className="px-3 pb-20 sm:px-6 sm:pb-28">
      <div className="mx-auto max-w-[1200px] overflow-hidden rounded-[32px] border border-line bg-[radial-gradient(70%_55%_at_100%_0%,rgba(217,255,47,.09),transparent_60%)] px-5 py-12 sm:px-12 sm:py-16">
        <Reveal>
          <h2 className="max-w-[760px] font-serif font-medium leading-[1.02] tracking-[-0.03em] [font-size:clamp(2.2rem,4.8vw,4.2rem)]">Three posts, ready to go.</h2>
          <p className="mt-4 max-w-[600px] text-[18px] leading-relaxed text-dust">Pick one, then flip between how those seconds look in a phone feed today and how my cut looks.</p>
        </Reveal>
        <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Pick a cut">
          {IDS.map((x, k) => (
            <button key={x} role="tab" aria-selected={k === i} onClick={() => { setI(k); setSide("mine"); }}
              className={`rounded-full px-4 py-2 text-[15px] transition ${k === i ? "bg-lime text-oak" : "bg-white/8 text-dust hover:bg-white/15"}`}>{TABS[x]}</button>
          ))}
        </div>
        <div className="mt-8 grid items-start gap-10 lg:grid-cols-[340px_1fr]">
          <div className="mx-auto w-[min(82vw,320px)] lg:w-[340px]">
            <div className="mb-4 grid grid-cols-2 gap-1 rounded-full bg-white/8 p-1 text-[14px]" role="group" aria-label="Which version">
              {[["wide", "In the feed today"], ["mine", "My cut"]].map(([k, t]) => (
                <button key={k} onClick={() => setSide(k)} aria-pressed={side === k} className={`rounded-full px-3 py-2 font-semibold transition ${side === k ? "bg-lime text-oak" : "text-dust hover:text-paper"}`}>{t}</button>
              ))}
            </div>
            <div className="relative">
              <div className="phone relative flex aspect-[4/5] items-center overflow-hidden bg-[#0b0a0a]">
                <AnimatePresence mode="wait">
                  <motion.video ref={ref} key={`${id}-${side}`} src={`${M}${side === "mine" ? "kinter" : "wide"}-${id}.mp4`} poster={side === "mine" ? `${M}kinter-${id}.jpg` : undefined} muted={muted} playsInline autoPlay loop preload="metadata"
                    initial={{ opacity: 0, scale: 1.03 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35, ease }} className={side === "mine" ? "h-full w-full object-cover" : "w-full"} />
                </AnimatePresence>
              </div>
              <button onClick={() => setMuted(!muted)} className={`${BTN} absolute bottom-4 right-4 bg-black/75 px-3 py-2 text-[13px] text-white backdrop-blur hover:bg-black`}>{muted ? "Sound on" : "Mute"}</button>
            </div>
            <p className="mt-3 text-center text-[13px] text-mute">{side === "mine" ? "4:5, made for LinkedIn and X feeds" : "The same seconds of the film, as a wide video in a phone feed"}</p>
          </div>
          <AnimatePresence mode="wait">
            <motion.div key={id} initial={{ opacity: 0, y: 14, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: -8, filter: "blur(6px)" }} transition={{ duration: 0.45, ease }} className="space-y-7">
              <div>
                <p className="font-serif text-[30px] font-medium leading-tight tracking-[-0.02em]">{c.head}</p>
                <p className="mt-1 text-[15px] text-mute">{c.kicker} &middot; {Math.round(c.len)} seconds &middot; {c.segs.length} moments from the film</p>
                <p className="mt-4 max-w-[620px] text-[18px] leading-relaxed text-dust">{WHY[id]}</p>
              </div>
              <ol className="space-y-2">
                {c.segs.map((s, k) => (
                  <li key={k} className="flex gap-4 rounded-2xl border border-line bg-black/20 p-3 sm:p-4">
                    <img src={`${M}st/${id}-${k}.jpg`} alt="" className="hidden w-28 shrink-0 rounded-md sm:block" />
                    <div>
                      <p className="text-[13px] text-mute tnum">{k + 1} &middot; film {Math.floor(s.a)}s to {Math.ceil(s.b)}s</p>
                      <p className="mt-1 text-[16px] leading-snug">{s.line}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <div className="rounded-2xl border border-line bg-black/30 p-4 sm:p-5">
                <div className="flex items-center gap-2"><p className="text-[14px] font-semibold">Post text for LinkedIn</p><span className="ml-auto"><Copy text={POSTS[id]} /></span></div>
                <p className="mt-3 whitespace-pre-line text-[16px] leading-relaxed text-dust">{POSTS[id]}</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <a href={`${M}kinter-${id}.mp4`} download className={`${BTN} cta px-5 py-3 text-[15px] font-semibold`}>Download the cut</a>
                <a href={FILM} className={`${BTN} border border-white/20 px-5 py-3 text-[15px] hover:bg-white/8`}>Watch the full film</a>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

function Plan() {
  return (
    <section id="plan" className="px-5 pb-20 sm:px-8 sm:pb-28">
      <div className="mx-auto max-w-[1200px]">
        <Reveal><h2 className="max-w-[820px] font-serif font-medium leading-[1.02] tracking-[-0.03em] [font-size:clamp(2.2rem,4.8vw,4.2rem)]">What I&rsquo;d do in my first month.</h2></Reveal>
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {PLAN.map(([h, p], k) => (
            <Reveal key={h} delay={k * 0.06} className="rounded-3xl border border-line bg-bark p-6 sm:p-7">
              <p className="text-[14px] text-lime tnum">Week {k + 1}</p>
              <p className="mt-3 text-[21px] font-semibold tracking-[-0.02em]">{h}</p>
              <p className="mt-2 text-[16px] leading-relaxed text-dust">{p}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Me() {
  return (
    <section id="me" className="px-3 pb-16 sm:px-6 sm:pb-24">
      <div className="mx-auto max-w-[1200px] overflow-hidden rounded-[32px] bg-lime px-5 py-14 text-oak sm:px-12 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr]">
          <Reveal>
            <p className="flex items-center gap-2 text-[15px] text-oak/60"><Logo c="#1f1b19" /> For Kinter&rsquo;s open application</p>
            <h2 className="mt-3 font-serif font-medium leading-[1.02] tracking-[-0.03em] [font-size:clamp(2.2rem,4.6vw,3.9rem)]">I build agents, and I can show them off.</h2>
            <p className="mt-5 max-w-[520px] text-[18px] leading-relaxed text-oak/75">I&rsquo;m Dhruv, 20, from Mumbai. I build a page like this for each company I&rsquo;d love to work with. Remote, async, and I can join immediately.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href={JOB} className={`${BTN} bg-oak px-5 py-3 text-[16px] text-paper hover:bg-black`}>Kinter&rsquo;s open application <Chev /></a>
              <a href="https://dhruvpaleja.vercel.app" className={`${BTN} border border-oak/25 px-5 py-3 text-[16px] hover:bg-oak/5`}>My work</a>
              <a href="https://www.linkedin.com/in/dhruvpaleja" className={`${BTN} border border-oak/25 px-5 py-3 text-[16px] hover:bg-oak/5`}>LinkedIn</a>
            </div>
          </Reveal>
          <Reveal delay={0.1} className="space-y-3">
            {[
              ["I've shipped an AI agent", "I co-founded Soul Yatri and built its backend, including an AI calling agent. The app is used by 5,000 astrologers. 5 years with TypeScript, React, Node and Python."],
              ["I can make the story land", "From age 15 I was Head of Communications at Go Shoonya and did 600+ interviews. I edit my own videos."],
              ["I grow things people search for", "2 years of SEO and hands-on Meta and Google ads, so I know how to get a finance team to find you."],
            ].map(([h, p]) => (
              <div key={h} className="rounded-2xl border border-oak/10 bg-oak/[.06] p-4 sm:p-5">
                <p className="text-[16px] font-semibold tracking-[-0.01em]">{h}</p>
                <p className="mt-1 text-[15px] leading-snug text-oak/70">{p}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export default function App() {
  useSmoothScroll();
  return (
    <>
      <ConceptStrip />
      <Nav />
      <main>
        <Hero />
        <Marquee />
        <Film />
        <Cuts />
        <Plan />
        <Me />
      </main>
      <footer className="px-5 pb-10 text-center text-[13px] leading-relaxed text-mute sm:px-8">
        Unsolicited concept by Dhruv Paleja, not affiliated with Kinter. The launch film, voiceover and product screens belong to Kinter, taken from kinter.ai for this review; the edits are mine. Nothing here has been posted anywhere.
      </footer>
    </>
  );
}
