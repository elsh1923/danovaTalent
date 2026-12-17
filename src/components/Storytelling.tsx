"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { Check } from "lucide-react";
import { story, ui } from "@/data/sections";
import { EASE } from "@/lib/motion";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { useLang } from "./LanguageProvider";
import { headerH, useSmoothScroll } from "./motion/SmoothScroll";
import { MaskImage, Reveal } from "./motion/primitives";

const DESKTOP_MOTION = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";
const pad = (n: number) => String(n).padStart(2, "0");

export function Storytelling() {
  return (
    <section id="journey" aria-labelledby="story-title" className="paper-navy on-navy relative bg-navy text-white">
      <ActOne />
      {/* Desktop: pinned, scroll-scrubbed stages */}
      <div className="story-pinned"><ActTwoPinned /></div>
      {/* Mobile / reduced motion: vertical timeline */}
      <div className="story-vertical"><ActTwoVertical /></div>
    </section>
  );
}

/* ───────────── Act one: the old model gives way to the Danova model ───────────── */
function ActOne() {
  const { t } = useLang();
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(DESKTOP_MOTION, () => {
        const q = gsap.utils.selector(root);
        // 1) The old model plays in as the section arrives (time-based, so the pin never opens on an empty screen)
        gsap.timeline({
          defaults: { ease: "power3.out" },
          scrollTrigger: { trigger: root.current, start: "top 65%", toggleActions: "play none none none" },
        })
          .from(q(".a1-label"), { opacity: 0, y: 20, duration: 0.5 })
          .from(q(".a1-word"), { opacity: 0, y: 50, stagger: 0.18, duration: 0.8 }, "<0.1")
          .from(q(".a1-arrow"), { opacity: 0, scaleX: 0, stagger: 0.18, duration: 0.5 }, "<0.25")
          .from(q(".a1-caption"), { opacity: 0, y: 16, duration: 0.6 }, "-=0.2");

        // 2) Pinned and scrubbed: strike it through, then the Danova model takes over
        const tl = gsap.timeline({
          defaults: { ease: "power3.out" },
          scrollTrigger: { trigger: root.current, start: () => `top ${headerH()}px`, end: "+=120%", pin: true, scrub: 0.8, anticipatePin: 1 },
        });
        tl.to({}, { duration: 0.25 })
          .from(q(".a1-strike"), { scaleX: 0, duration: 0.6, ease: "power2.inOut" })
          .to(q(".a1-old"), { opacity: 0.22, duration: 0.5 }, "<0.3")
          .from(q(".a1-new-label"), { opacity: 0, y: 20, duration: 0.4 })
          .from(q(".a1-line"), { yPercent: 110, stagger: 0.15, duration: 0.8 }, "<")
          .from(q(".a1-lead"), { opacity: 0, y: 24, duration: 0.6 }, "<0.4")
          .to({}, { duration: 0.4 });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const headingWords = t(story.heading).split(" ");
  const half = Math.ceil(headingWords.length / 2);
  const headingLines = [headingWords.slice(0, half).join(" "), headingWords.slice(half).join(" ")];

  return (
    <div ref={root} className="relative flex min-h-[calc(100svh-var(--header-h,68px))] items-center overflow-hidden py-20 lg:py-0">
      {/* faint grid texture */}
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(rgba(255,255,255,.6)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.6)_1px,transparent_1px)] [background-size:80px_80px]" />
      <div className="container-x relative grid w-full gap-14 lg:grid-cols-12">
        <div className="a1-old lg:col-span-5">
          <p className="a1-label text-xs font-semibold uppercase tracking-[0.2em] text-slate-300">{t(story.oldLabel)}</p>
          <div className="relative mt-6 inline-block">
            <p className="flex flex-wrap items-center gap-x-4 gap-y-2 font-display text-4xl font-bold text-white sm:text-5xl" dir="auto">
              {story.oldSteps.map((s, i) => (
                <span key={s.en} className="flex items-center gap-4">
                  <span className="a1-word inline-block">{t(s)}</span>
                  {i < story.oldSteps.length - 1 && <span aria-hidden className="a1-arrow inline-block origin-left text-gold-300 rtl:rotate-180">→</span>}
                </span>
              ))}
            </p>
            <span aria-hidden className="a1-strike absolute inset-x-0 top-1/2 h-[3px] origin-left bg-gold rtl:origin-right" />
          </div>
          <p className="a1-caption mt-6 max-w-[38ch] text-lg text-slate-300">{t(story.oldCaption)}</p>
        </div>

        <div className="lg:col-span-7">
          <p className="a1-new-label flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-gold-300">
            <span className="h-[2px] w-10 bg-gold" aria-hidden />
            {t(story.newLabel)}
          </p>
          <h2 id="story-title" className="mt-6 text-[2.5rem] leading-[1.05] !text-white sm:text-6xl lg:text-[4.25rem]">
            {headingLines.map((l, i) => (
              <span key={i} className="block overflow-hidden pb-[0.1em]">
                <span className="a1-line block">{l}</span>
              </span>
            ))}
          </h2>
          <p className="a1-lead mt-7 max-w-[52ch] text-lg text-slate-200">{t(story.lead)}</p>
        </div>
      </div>
    </div>
  );
}

/* ───────────── Act two (desktop): pinned, scrubbed journey ───────────── */
function ActTwoPinned() {
  const { t } = useLang();
  const { scrollTo } = useSmoothScroll();
  const root = useRef<HTMLDivElement>(null);
  const stRef = useRef<ScrollTrigger | null>(null);
  const [active, setActive] = useState(0);
  const n = story.stages.length;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(DESKTOP_MOTION, () => {
        const q = gsap.utils.selector(root);
        const frames = q(".a2-frame");
        const inner = q(".a2-img");
        const shades = q(".a2-shade");
        gsap.set(frames.slice(1), { clipPath: "inset(100% 0% 0% 0%)" });
        gsap.set(inner.slice(1), { scale: 1.2 });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: root.current,
            start: () => `top ${headerH()}px`,
            end: () => `+=${window.innerHeight * (n - 0.4)}`,
            pin: true,
            scrub: 0.7,
            anticipatePin: 1,
            onUpdate: (self) => setActive(Math.min(n - 1, Math.floor(self.progress * n * 0.999))),
          },
        });
        stRef.current = tl.scrollTrigger ?? null;
        // timeline runs 0 → n; stage i becomes active at time i
        tl.fromTo(q(".a2-fill"), { scaleY: 0 }, { scaleY: 1, ease: "none", duration: n }, 0);
        tl.fromTo(q(".a2-counter-fill"), { scaleX: 0 }, { scaleX: 1, ease: "none", duration: n }, 0);
        for (let i = 1; i < n; i++) {
          const at = i - 0.45;
          tl.to(frames[i], { clipPath: "inset(0% 0% 0% 0%)", ease: "power2.inOut", duration: 0.6 }, at)
            .to(inner[i], { scale: 1, ease: "power2.out", duration: 0.9 }, at)
            .to(inner[i - 1], { scale: 1.08, ease: "none", duration: 0.6 }, at)
            .to(shades[i - 1], { opacity: 0.55, ease: "none", duration: 0.6 }, at);
        }
        tl.to({}, { duration: 0.05 }, n - 0.05);
        return () => { stRef.current = null; };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const jumpTo = (i: number) => {
    const st = stRef.current;
    if (!st) return;
    scrollTo(st.start + ((i + 0.05) / n) * (st.end - st.start), { offset: 0 });
  };

  const s = story.stages[active];

  return (
    <div ref={root} className="relative h-[calc(100vh-var(--header-h,68px))] overflow-hidden border-t border-white/10">
      <div className="container-x grid h-full grid-cols-12 gap-10 py-12">
        {/* Left: timeline + active stage copy */}
        <div className="col-span-5 flex h-full flex-col">
          <div className="flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.2em] text-slate-300">
            <span>{t(story.eyebrow)}</span>
            <span className="relative h-px flex-1 bg-white/15">
              <span className="a2-counter-fill absolute inset-0 origin-left bg-gold rtl:origin-right" />
            </span>
            <span className="tnum ltr text-white">
              {pad(active + 1)} <span className="text-slate-400">/ {pad(n)}</span>
            </span>
          </div>

          <div className="relative mt-10 flex flex-1 gap-8">
            {/* vertical progress line */}
            <div className="relative w-[2px] shrink-0 bg-white/15">
              <span className="a2-fill absolute inset-0 origin-top bg-gold" />
            </div>

            <div className="flex flex-1 flex-col">
              <ol className="space-y-1" aria-label={t(story.eyebrow)}>
                {story.stages.map((st, i) => {
                  const state = i === active ? "active" : i < active ? "done" : "next";
                  return (
                    <li key={st.title.en}>
                      <button
                        type="button"
                        onClick={() => jumpTo(i)}
                        aria-current={state === "active" ? "step" : undefined}
                        className="group flex min-h-[44px] w-full items-center gap-4 text-start"
                      >
                        <span className={`tnum ltr flex h-8 w-8 shrink-0 items-center justify-center text-xs font-bold transition-all duration-500 ${state === "active" ? "bg-gold text-navy" : state === "done" ? "bg-white/10 text-gold-300" : "border border-white/25 text-slate-400"}`}>
                          {state === "done" ? <Check size={14} strokeWidth={2.5} aria-hidden /> : pad(i + 1)}
                        </span>
                        <span className={`font-display font-semibold transition-all duration-500 ${state === "active" ? "text-xl text-white" : state === "done" ? "text-base text-slate-400" : "text-base text-slate-400 group-hover:text-slate-200"}`}>
                          {t(st.title)}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>

              <div className="relative mt-auto min-h-[220px]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={active}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -16 }}
                    transition={{ duration: 0.45, ease: EASE }}
                  >
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-300">{t(ui.stage)} <span className="tnum ltr">{pad(active + 1)}</span></p>
                    <h3 className="mt-3 text-3xl !text-white">{t(s.title)}</h3>
                    <p className="mt-4 max-w-[46ch] text-slate-200">{t(s.text)}</p>
                    <ul className="mt-5 flex flex-wrap gap-2">
                      {s.points.map((p, i) => (
                        <motion.li
                          key={p.en}
                          className="border border-white/20 px-3 py-1.5 text-sm text-slate-100"
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.15 + i * 0.08, duration: 0.4, ease: EASE }}
                        >
                          {t(p)}
                        </motion.li>
                      ))}
                    </ul>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>

        {/* Right: stacked imagery, scrubbed */}
        <div className="relative col-span-7 h-full">
          {story.stages.map((st, i) => (
            <div key={st.image} className="a2-frame absolute inset-0 overflow-hidden" style={{ zIndex: i + 1 }}>
              <div className="a2-img absolute inset-0 will-change-transform">
                <Image src={st.image} alt={i === active ? t(st.alt) : ""} fill sizes="(min-width:1024px) 55vw, 100vw" className="object-cover" priority={i === 0} />
              </div>
              <div className="a2-shade absolute inset-0 bg-navy opacity-0" aria-hidden />
              <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-navy/70 to-transparent" />
              <span aria-hidden className="tnum absolute bottom-6 end-6 font-display text-[7rem] font-bold leading-none text-white/15">{pad(i + 1)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ───────────── Act two (mobile / reduced motion): vertical timeline ───────────── */
function ActTwoVertical() {
  const { t } = useLang();
  const listRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 70%", "end 60%"] });
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <div className="container-x border-t border-white/10 py-16">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-300">{t(story.eyebrow)}</p>
      <ol ref={listRef} className="relative mt-10 space-y-14 ps-12">
        <span aria-hidden className="absolute bottom-2 start-[15px] top-2 w-[2px] bg-white/15">
          <motion.span className="absolute inset-0 origin-top bg-gold" style={{ scaleY: fill }} />
        </span>
        {story.stages.map((st, i) => (
          <li key={st.title.en} className="relative">
            <motion.span
              aria-hidden
              className="tnum absolute -start-12 top-0 flex h-8 w-8 items-center justify-center bg-navy text-xs font-bold text-white ring-1 ring-white/30"
              initial={{ backgroundColor: "#16315C", color: "#FFFFFF" }}
              whileInView={{ backgroundColor: "#C9972B", color: "#16315C" }}
              viewport={{ amount: 1, margin: "0px 0px -40% 0px" }}
              transition={{ duration: 0.4 }}
            >
              {pad(i + 1)}
            </motion.span>
            <Reveal y={20}>
              <h3 className="text-2xl !text-white">{t(st.title)}</h3>
              <p className="mt-3 text-slate-200">{t(st.text)}</p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {st.points.map((p) => <li key={p.en} className="border border-white/20 px-3 py-1.5 text-sm text-slate-100">{t(p)}</li>)}
              </ul>
            </Reveal>
            <MaskImage src={st.image} alt={t(st.alt)} sizes="(min-width:768px) 80vw, 100vw" className="mt-6 aspect-[16/10]" deckle={20 + i} />
          </li>
        ))}
      </ol>
    </div>
  );
}
