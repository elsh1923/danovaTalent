"use client";

import { useRef, useState } from "react";
import { motion } from "motion/react";
import { Check, Copy, ShieldCheck } from "lucide-react";
import { credentials, facts } from "@/data/homepage";
import { EASE } from "@/lib/motion";
import { useLang } from "./LanguageProvider";
import { BrandMark } from "./Logo";
import { TibebBand, TibebCorner } from "./craft/Tibeb";
import { Eyebrow, Reveal } from "./motion/primitives";

/**
 * Real registration and licensing data, set as a company register sheet.
 * Values only ever fade in whole: registration numbers are never counted up,
 * scrambled or typed out, so their meaning can't be distorted mid-animation.
 */
export function Credentials() {
  const { t } = useLang();
  const [copied, setCopied] = useState<string | null>(null);
  const timer = useRef<number | null>(null);

  const copy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      if (timer.current) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(null), 1800);
    } catch { /* clipboard blocked: the value stays selectable */ }
  };

  return (
    <section id="credentials" aria-labelledby="cred-title" className="paper relative overflow-hidden border-b border-line bg-surface py-20 md:py-28">
      <div className="container-x relative grid gap-14 lg:grid-cols-12 lg:gap-10">
        {/* ── Left: statement + figures ── */}
        <div className="lg:col-span-5 xl:col-span-4">
          <Eyebrow>
            <span className="flex items-center gap-2"><ShieldCheck size={16} strokeWidth={1.5} aria-hidden />{t(credentials.eyebrow)}</span>
          </Eyebrow>
          <Reveal delay={0.1}>
            <h2 id="cred-title" className="mt-6 text-[1.75rem] leading-[1.2] md:text-[2rem] xl:text-[1.875rem]">{t(credentials.label)}</h2>
          </Reveal>

          <Reveal delay={0.2} className="mt-12">
            <div className="flex items-center gap-4">
              <p className="shrink-0 text-xs font-semibold uppercase tracking-[0.2em] text-slate-600">{t(facts.title)}</p>
              <span aria-hidden className="h-px flex-1 bg-gradient-to-r from-gold/70 to-transparent rtl:bg-gradient-to-l" />
            </div>
            <dl className="mt-6 grid grid-cols-2">
              {facts.items.map((f, i) => (
                <motion.div
                  key={f.label.en}
                  className={`group relative py-6 ${i % 2 === 0 ? "pe-5" : "border-s border-gold/25 ps-6"} ${i > 1 ? "border-t border-gold/25" : ""}`}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.6 }}
                  transition={{ duration: 0.7, ease: EASE, delay: 0.15 + i * 0.08 }}
                >
                  <dt className="sr-only">{t(f.label)}</dt>
                  <dd>
                    <span className="tnum block font-display text-[0.6875rem] font-bold tracking-[0.2em] text-gold-600">{String(i + 1).padStart(2, "0")}</span>
                    <span className={`tnum ltr mt-1 flex items-baseline gap-1.5 whitespace-nowrap font-display text-[2.5rem] font-bold leading-none tracking-tight md:text-[2.75rem] ${f.value === "0" ? "text-gold-600" : "text-navy"}`}>
                      {/* currency set small, so the figure itself carries the weight */}
                      {f.value.startsWith("ETB ") ? (<><span className="text-sm font-semibold tracking-[0.12em] text-gold-600">ETB</span>{f.value.slice(4)}</>) : f.value}
                    </span>
                    <span aria-hidden className="mt-3 block text-sm leading-snug text-slate-600">{t(f.label)}</span>
                  </dd>
                </motion.div>
              ))}
            </dl>
            <p className="mt-4 flex items-center gap-2 text-xs italic text-slate-500">
              <span aria-hidden className="h-px w-5 bg-slate-400" />{t(facts.note)}
            </p>
          </Reveal>
        </div>

        {/* ── Right: the register sheet ── */}
        <motion.div
          className="relative self-start lg:col-span-7 xl:col-span-8 xl:ps-6"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.9, ease: EASE }}
        >
          {/* a second sheet peeks out behind, like a filed document */}
          <motion.div
            aria-hidden
            className="paper absolute inset-0 bg-[#F3ECDC] shadow-[0_20px_50px_-30px_rgba(22,49,92,0.5)] xl:start-6"
            initial={{ rotate: 0 }}
            whileInView={{ rotate: 1.6 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 1.2, ease: EASE, delay: 0.35 }}
          />

          <div className="paper relative bg-[#FFFDF8] p-2 shadow-[0_40px_80px_-40px_rgba(22,49,92,0.55),0_2px_6px_rgba(15,36,68,0.06)] sm:p-3">
            <div className="relative overflow-hidden border border-gold/50 p-[3px]">
              <div className="relative border border-gold/30 px-5 py-7 sm:px-8 md:px-10 md:py-10">
                <TibebCorner className="absolute start-2 top-2 h-9 w-9 opacity-80 rtl:-scale-x-100" />
                <TibebCorner className="absolute bottom-2 end-2 h-9 w-9 opacity-80 rtl:-scale-x-100" flip />
                <Rosette className="pointer-events-none absolute -end-24 -top-24 w-[340px] opacity-70" />

                {/* Header */}
                <div className="relative flex items-start justify-between gap-6">
                  <div className="min-w-0">
                    <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.24em] text-gold-600">{t(credentials.register)}</p>
                    <p className="mt-2 font-display text-xl font-bold leading-tight text-navy md:text-2xl">Danova Talent and Training PLC</p>
                    <p className="mt-1.5 text-sm text-slate-600">{t(credentials.registered)}</p>
                  </div>
                  <Seal className="hidden w-[104px] shrink-0 sm:block" />
                </div>

                <TibebBand units={9} scale={0.55} stagger={60} className="relative mt-7 opacity-90" />

                {/* Entries */}
                <motion.dl
                  className="relative mt-2 grid sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-1 xl:grid-cols-2"
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true, amount: 0.2 }}
                  variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08, delayChildren: 0.25 } } }}
                >
                  {credentials.items.map((c, i) => {
                    const raw = typeof c.value === "string" ? c.value : null;
                    const isCopied = copied === c.label.en;
                    return (
                      <motion.div
                        key={c.label.en}
                        className="group relative border-b border-dashed border-[#E2D6B8] py-5 last:border-b-0 sm:[&:nth-last-child(2)]:border-b-0 lg:[&:nth-last-child(2)]:border-b xl:[&:nth-last-child(2)]:border-b-0"
                        variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 0.7 } } }}
                      >
                        {/* gold tick slides in on hover */}
                        <span aria-hidden className="absolute -start-3 top-5 bottom-5 w-[2px] origin-top scale-y-0 bg-gold transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-y-100" />
                        <dt className="flex items-baseline gap-2.5 text-[0.6875rem] font-semibold uppercase tracking-[0.16em] text-slate-600">
                          <span className="tnum font-display font-bold text-gold-600">{String(i + 1).padStart(2, "0")}</span>
                          {t(c.label)}
                        </dt>
                        <dd className="mt-2 flex min-w-0 items-center gap-2">
                          {raw ? (
                            <>
                              <span className="tnum ltr min-w-0 font-display text-base font-semibold tracking-[0.01em] text-navy [overflow-wrap:break-word] lg:text-lg xl:whitespace-nowrap xl:text-[1.0625rem] 2xl:text-lg">
                                {/* allow line breaks only after a slash, never inside a number */}
                                {raw.split("/").map((part, k, all) => (
                                  <span key={k}>{part}{k < all.length - 1 && <>/<wbr /></>}</span>
                                ))}
                              </span>
                              <button
                                type="button"
                                onClick={() => copy(c.label.en, raw)}
                                aria-label={`${t(isCopied ? credentials.copied : credentials.copy)}: ${t(c.label)}`}
                                className="relative -my-2 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-slate-400 transition-colors duration-200 hover:bg-gold/10 hover:text-navy focus-visible:text-navy"
                              >
                                {isCopied ? <Check size={16} strokeWidth={2} className="text-gold-600" aria-hidden /> : <Copy size={15} strokeWidth={1.75} aria-hidden />}
                              </button>
                            </>
                          ) : (
                            <span className="font-display text-base font-semibold leading-snug text-navy sm:text-lg">{t(c.value as Exclude<typeof c.value, string>)}</span>
                          )}
                        </dd>
                      </motion.div>
                    );
                  })}
                </motion.dl>
                <p role="status" aria-live="polite" className="sr-only">{copied ? t(credentials.copied) : ""}</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ───────── Ornaments ───────── */

/** Guilloche-style rosette: nested rotated ellipses, like the fine lines on printed certificates. */
function Rosette({ className = "" }: { className?: string }) {
  const rings = [
    { rx: 96, ry: 34, n: 18 },
    { rx: 70, ry: 26, n: 14 },
    { rx: 44, ry: 18, n: 10 },
  ];
  return (
    <svg viewBox="-100 -100 200 200" aria-hidden className={className}>
      <g fill="none" stroke="#C9972B" strokeWidth={0.35} opacity={0.32}>
        {rings.map((r) =>
          Array.from({ length: r.n }, (_, k) => (
            <ellipse key={`${r.rx}-${k}`} rx={r.rx} ry={r.ry} transform={`rotate(${(180 / r.n) * k})`} />
          )),
        )}
        <circle r={98} strokeWidth={0.6} />
        <circle r={94} />
      </g>
    </svg>
  );
}

/** The company's own seal: brand mark ringed by slowly turning lettering (stops for reduced motion). */
function Seal({ className = "" }: { className?: string }) {
  const ring = "LICENSED & VERIFIED • TALENT & TRAINING PLC • ";
  return (
    <div className={`relative aspect-square ${className}`} aria-hidden>
      <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full animate-[spin_40s_linear_infinite] motion-reduce:animate-none">
        <defs>
          <path id="seal-ring" d="M60 60 m-47 0 a47 47 0 1 1 94 0 a47 47 0 1 1 -94 0" />
        </defs>
        <circle cx="60" cy="60" r="58" fill="none" stroke="#C9972B" strokeWidth="0.8" />
        <circle cx="60" cy="60" r="55" fill="none" stroke="#C9972B" strokeWidth="0.4" strokeDasharray="1.2 2" />
        <text fontSize="7.4" fontWeight="700" letterSpacing="1.6" fill="#16315C" fontFamily="var(--font-display)">
          <textPath href="#seal-ring" textLength="292">{ring}</textPath>
        </text>
        <circle cx="60" cy="60" r="38" fill="none" stroke="#C9972B" strokeWidth="0.8" />
      </svg>
      <div className="absolute inset-[30%] flex items-center justify-center rounded-full">
        <BrandMark size={44} />
      </div>
    </div>
  );
}
