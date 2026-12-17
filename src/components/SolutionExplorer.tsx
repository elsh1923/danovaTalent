"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, LayoutGroup } from "motion/react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { solutions } from "@/data/sections";
import { EASE } from "@/lib/motion";
import { useLang } from "./LanguageProvider";
import { Eyebrow, MaskLines, Reveal } from "./motion/primitives";
import { deckle } from "./craft/Paper";

const SW = 1.5;
const FRAME = deckle(27, 6);
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Dynamic solution explorer: a vertical selector on desktop (horizontal, swipeable tabs on mobile)
 * drives a crossfading image stage and a staggered service list. Fixed-height stage = no layout jumps.
 */
export function SolutionExplorer() {
  const { t, dir } = useLang();
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const item = solutions.items[index];
  const select = (i: number) => { setDirection(i > index ? 1 : -1); setIndex(i); };

  const onKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const fwd = ["ArrowDown", dir === "rtl" ? "ArrowLeft" : "ArrowRight"];
    const back = ["ArrowUp", dir === "rtl" ? "ArrowRight" : "ArrowLeft"];
    let n = index;
    if (fwd.includes(e.key)) n = (index + 1) % solutions.items.length;
    else if (back.includes(e.key)) n = (index - 1 + solutions.items.length) % solutions.items.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = solutions.items.length - 1;
    else return;
    e.preventDefault();
    select(n);
    document.getElementById(`sol-tab-${solutions.items[n].key}`)?.focus();
  };

  return (
    <section id="solutions" aria-labelledby="sol-title" className="paper relative overflow-hidden bg-white py-20 md:py-28">
      {/* tinted backdrop that shifts with the selection */}
      <AnimatePresence>
        <motion.div
          key={item.key}
          aria-hidden
          className="pointer-events-none absolute inset-y-0 end-0 hidden w-[42%] lg:block"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          style={{ background: index % 2 ? "#F4F1EA" : "#EEF2F7" }}
        />
      </AnimatePresence>

      <div className="container-x relative">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Eyebrow>{t(solutions.eyebrow)}</Eyebrow>
            <MaskLines as="h2" id="sol-title" className="mt-5 text-4xl leading-[1.08] md:text-5xl" lines={[t(solutions.heading)]} />
          </div>
          <Reveal className="lg:col-span-4 lg:col-start-9" delay={0.15}><p className="text-ink">{t(solutions.lead)}</p></Reveal>
        </div>

        <div className="mt-14 grid gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Selector */}
          <LayoutGroup id="solutions">
            <div
              role="tablist"
              aria-label={t(solutions.eyebrow)}
              aria-orientation="vertical"
              onKeyDown={onKey}
              className="-mx-5 flex snap-x gap-1 overflow-x-auto px-5 pb-2 [scrollbar-width:none] lg:col-span-4 lg:mx-0 lg:flex-col lg:gap-0 lg:overflow-visible lg:px-0 lg:pb-0"
            >
              {solutions.items.map((s, i) => {
                const active = i === index;
                return (
                  <button
                    key={s.key}
                    id={`sol-tab-${s.key}`}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    aria-controls="sol-panel"
                    tabIndex={active ? 0 : -1}
                    onClick={() => select(i)}
                    className={`group relative flex min-h-[56px] shrink-0 snap-start items-center gap-4 px-4 text-start transition-colors duration-300 lg:min-h-[88px] lg:border-b lg:border-line lg:px-0 ${active ? "text-navy" : "text-slate-500 hover:text-navy"}`}
                  >
                    {active && (
                      <motion.span
                        layoutId="sol-indicator"
                        className="absolute inset-x-0 bottom-0 h-[3px] bg-gold lg:inset-x-auto lg:inset-y-0 lg:-start-px lg:h-auto lg:w-[3px]"
                        transition={{ type: "spring", stiffness: 380, damping: 34 }}
                      />
                    )}
                    <span className={`tnum ltr hidden text-sm font-bold transition-colors duration-300 lg:block lg:ps-6 ${active ? "text-gold-600" : "text-slate-400"}`}>{pad(i + 1)}</span>
                    <span className={`whitespace-nowrap font-display text-[0.9375rem] font-semibold lg:whitespace-normal lg:text-xl`}>{t(s.tab)}</span>
                    <ArrowRight size={18} strokeWidth={SW} aria-hidden className={`ms-auto hidden shrink-0 transition-all duration-300 lg:block ${active ? "translate-x-0 opacity-100" : "-translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-60"}`} />
                  </button>
                );
              })}
            </div>
          </LayoutGroup>

          {/* Stage */}
          <div id="sol-panel" role="tabpanel" aria-labelledby={`sol-tab-${item.key}`} className="grid gap-8 lg:col-span-8 lg:grid-cols-8 lg:gap-10">
            <div className="relative aspect-[16/11] overflow-hidden bg-surface lg:col-span-4 lg:aspect-auto lg:min-h-[520px]" style={{ clipPath: FRAME }}>
              <AnimatePresence initial={false} custom={direction}>
                <motion.div
                  key={item.key}
                  className="absolute inset-0"
                  custom={direction}
                  variants={{
                    enter: (d: number) => ({ clipPath: d > 0 ? "inset(100% 0% 0% 0%)" : "inset(0% 0% 100% 0%)", zIndex: 2 }),
                    center: { clipPath: "inset(0% 0% 0% 0%)", zIndex: 2 },
                    exit: { zIndex: 1, transition: { duration: 0.9 } },
                  }}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.9, ease: EASE }}
                >
                  <motion.div className="absolute inset-0" initial={{ scale: 1.15 }} animate={{ scale: 1 }} transition={{ duration: 1.4, ease: EASE }}>
                    <Image src={item.image} alt={t(item.alt)} fill sizes="(min-width:1024px) 34vw, 100vw" className="object-cover" />
                  </motion.div>
                </motion.div>
              </AnimatePresence>
              <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-[3] h-1/3 bg-gradient-to-t from-navy/50 to-transparent" />
              <span aria-hidden className="tnum absolute bottom-4 start-5 z-[4] font-display text-6xl font-bold text-white/80">{pad(index + 1)}</span>
            </div>

            <div className="relative min-h-[460px] lg:col-span-4">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={item.key}
                  initial="hidden"
                  animate="show"
                  exit="exit"
                  variants={{
                    hidden: {},
                    show: { transition: { staggerChildren: 0.06, delayChildren: 0.1 } },
                    exit: { opacity: 0, y: -10, transition: { duration: 0.22 } },
                  }}
                >
                  <motion.h3 className="text-2xl leading-snug md:text-3xl" variants={rise}>{t(item.title)}</motion.h3>
                  <motion.p className="mt-4 text-ink" variants={rise}>{t(item.desc)}</motion.p>
                  <ul className="mt-7 border-t border-line">
                    {item.services.map((sv) => (
                      <motion.li key={sv.title.en} variants={rise} className="border-b border-line">
                        <a href={item.href} className="group/sv relative flex items-center justify-between gap-4 overflow-hidden py-4">
                          <span aria-hidden className="absolute inset-0 -z-0 origin-left scale-x-0 bg-surface transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/sv:scale-x-100 rtl:origin-right" />
                          <span className="relative ps-0 transition-[padding] duration-500 group-hover/sv:ps-3">
                            <span className="block font-semibold text-navy">{t(sv.title)}</span>
                            <span className="block text-sm text-slate-600">{t(sv.text)}</span>
                          </span>
                          <ArrowUpRight size={18} strokeWidth={SW} aria-hidden className="relative shrink-0 text-navy transition-transform duration-300 group-hover/sv:-translate-y-0.5 group-hover/sv:translate-x-0.5 group-hover/sv:pe-0" />
                        </a>
                      </motion.li>
                    ))}
                  </ul>
                  <motion.div variants={rise} className="mt-8">
                    <a href={item.href} className="btn btn-navy btn-press group/b">
                      {t(item.cta)} <span className="btn-badge" aria-hidden><ArrowRight size={16} strokeWidth={2} /></span>
</a>
                  </motion.div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const rise = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } } };
