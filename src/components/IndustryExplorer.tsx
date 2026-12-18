"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { ArrowRight, Briefcase, MapPin, RotateCw, SearchX } from "lucide-react";
import { destinations, industries, type DestinationKey, type IndustryKey } from "@/data/sections";
import type { Vacancy } from "@/data/vacancies";
import { EASE } from "@/lib/motion";
import { useLang } from "./LanguageProvider";
import { Eyebrow, MaskLines, Reveal } from "./motion/primitives";
import { deckle } from "./craft/Paper";

const SW = 1.5;
const FRAME = deckle(17, 6);
type Status = "loading" | "ready" | "error";

export function IndustryExplorer() {
  const { t, dir } = useLang();
  const [industry, setIndustry] = useState<IndustryKey>("hospitality");
  const [destination, setDestination] = useState<DestinationKey>("all");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<Status>("loading");
  const [results, setResults] = useState<Vacancy[]>([]);
  const [direction, setDirection] = useState(1);
  const req = useRef(0);
  const item = industries.items.find((i) => i.key === industry)!;
  const idx = industries.items.findIndex((i) => i.key === industry);

  const load = useCallback(async () => {
    const id = ++req.current;
    setStatus("loading");
    try {
      const params = new URLSearchParams({ industry, destination, q });
      const res = await fetch(`/api/vacancies?${params}`, { cache: "no-store" });
      if (!res.ok) throw new Error(String(res.status));
      const data = (await res.json()) as { results: Vacancy[] };
      if (id !== req.current) return; // a newer request superseded this one
      setResults(data.results);
      setStatus("ready");
    } catch {
      if (id === req.current) setStatus("error");
    }
  }, [industry, destination, q]);

  useEffect(() => { load(); }, [load]);

  // Hero search hands off its filters here
  useEffect(() => {
    const h = (e: Event) => {
      const d = (e as CustomEvent<{ industry: IndustryKey | "all"; destination: DestinationKey; q: string }>).detail;
      if (d.industry !== "all") select(d.industry);
      setDestination(d.destination);
      setQ(d.q);
    };
    window.addEventListener("danova:industry", h);
    return () => window.removeEventListener("danova:industry", h);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const select = (k: IndustryKey) => {
    const n = industries.items.findIndex((i) => i.key === k);
    setDirection(n >= idx ? 1 : -1);
    setIndustry(k);
  };

  const onKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const next = dir === "rtl" ? "ArrowLeft" : "ArrowRight";
    const prev = dir === "rtl" ? "ArrowRight" : "ArrowLeft";
    const len = industries.items.length;
    let n = idx;
    if (e.key === next) n = (idx + 1) % len;
    else if (e.key === prev) n = (idx - 1 + len) % len;
    else return;
    e.preventDefault();
    select(industries.items[n].key);
    document.getElementById(`ind-tab-${industries.items[n].key}`)?.focus();
  };

  const slide = (d: number) => (dir === "rtl" ? -d : d) * 60;

  return (
    <section id="industries" aria-labelledby="ind-title" className="paper relative border-y border-line bg-surface py-20 md:py-28">
      <div className="container-x">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Eyebrow>{t(industries.eyebrow)}</Eyebrow>
            <MaskLines as="h2" id="ind-title" className="mt-5 text-4xl leading-[1.08] md:text-5xl" lines={[t(industries.heading)]} />
          </div>
          <Reveal className="lg:col-span-4 lg:col-start-9" delay={0.15}><p className="text-ink">{t(industries.lead)}</p></Reveal>
        </div>

        {/* Horizontal category selector */}
        <LayoutGroup id="industries">
          <div
            role="tablist"
            aria-label={t(industries.eyebrow)}
            onKeyDown={onKey}
            className="relative -mx-5 mt-12 flex snap-x overflow-x-auto border-b border-line px-5 [scrollbar-width:none] md:mx-0 md:px-0"
          >
            {industries.items.map((it) => {
              const active = it.key === industry;
              return (
                <button
                  key={it.key}
                  id={`ind-tab-${it.key}`}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  aria-controls="ind-panel"
                  tabIndex={active ? 0 : -1}
                  onClick={() => select(it.key)}
                  className={`relative min-h-[56px] shrink-0 snap-start whitespace-nowrap px-5 text-[0.9375rem] font-semibold transition-colors duration-300 md:flex-1 ${active ? "text-navy" : "text-slate-500 hover:text-navy"}`}
                >
                  {t(it.label)}
                  {active && <motion.span layoutId="ind-indicator" className="absolute inset-x-3 -bottom-px h-[3px] bg-gold" transition={{ type: "spring", stiffness: 400, damping: 36 }} />}
                </button>
              );
            })}
          </div>
        </LayoutGroup>

        <div id="ind-panel" role="tabpanel" aria-labelledby={`ind-tab-${industry}`} className="mt-10 grid gap-10 lg:grid-cols-12">
          {/* Image */}
          <div className="relative aspect-[4/3] overflow-hidden bg-white lg:col-span-5 lg:aspect-auto lg:min-h-[480px]" style={{ clipPath: FRAME }}>
            <AnimatePresence initial={false} custom={direction}>
              <motion.div
                key={industry}
                custom={direction}
                className="absolute inset-0"
                variants={{
                  enter: (d: number) => ({ x: slide(d) + "%", opacity: 0.4 }),
                  center: { x: "0%", opacity: 1 },
                  exit: (d: number) => ({ x: slide(-d) / 3 + "%", opacity: 0 }),
                }}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.8, ease: EASE }}
              >
                <Image src={item.image} alt={t(item.alt)} fill sizes="(min-width:1024px) 40vw, 100vw" className="object-cover" />
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Copy, roles and live openings */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={industry}
                initial={{ opacity: 0, x: (dir === "rtl" ? -1 : 1) * 24 * direction }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: (dir === "rtl" ? 1 : -1) * 16 * direction }}
                transition={{ duration: 0.45, ease: EASE }}
              >
                <h3 className="text-3xl">{t(item.label)}</h3>
                <p className="mt-4 text-ink">{t(item.desc)}</p>
                <p className="mt-8 text-xs font-semibold uppercase tracking-[0.16em] text-slate-600">{t(industries.rolesTitle)}</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {item.roles.map((r, i) => (
                    <motion.li
                      key={r.en}
                      className="flex items-center gap-2 border border-line bg-white px-3.5 py-2 text-sm text-navy"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.12 + i * 0.05, duration: 0.4, ease: EASE }}
                    >
                      <Briefcase size={14} strokeWidth={SW} aria-hidden className="text-gold-600" />
                      {t(r)}
                    </motion.li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>

            {/* Openings */}
            <div className="mt-10 border-t border-line pt-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-600">{t(industries.openingsTitle)}</p>
                <div role="group" aria-label={t(industries.destinationLabel)} className="flex flex-wrap gap-1.5">
                  {destinations.map((d) => {
                    const on = d.key === destination;
                    return (
                      <motion.button
                        key={d.key}
                        type="button"
                        aria-pressed={on}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setDestination(d.key)}
                        className={`min-h-[36px] px-3 text-xs font-semibold transition-colors duration-300 ${on ? "bg-navy text-white" : "border border-line bg-white text-navy hover:border-navy"}`}
                      >
                        {t(d.label)}
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              <div className="relative mt-5 min-h-[168px]" aria-live="polite" aria-busy={status === "loading"}>
                <AnimatePresence mode="wait" initial={false}>
                  {status === "loading" && (
                    <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
                      <span className="sr-only">{t(industries.loading)}</span>
                      {[0, 1].map((i) => (
                        <div key={i} className="mb-3 flex items-center gap-4 border border-line bg-white p-4">
                          <div className="skeleton h-4 w-1/2" />
                          <div className="skeleton ms-auto h-4 w-20" />
                        </div>
                      ))}
                    </motion.div>
                  )}
                  {status === "error" && (
                    <motion.div key="error" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex flex-wrap items-center gap-4 border border-line bg-white p-5">
                      <p className="text-sm text-ink">{t(industries.error)}</p>
                      <button type="button" onClick={load} className="btn btn-ghost btn-press ms-auto min-h-[40px] text-sm">
                        <RotateCw size={15} strokeWidth={SW} aria-hidden /> {t(industries.retry)}
                      </button>
                    </motion.div>
                  )}
                  {status === "ready" && results.length > 0 && (
                    <motion.ul key={`r-${industry}-${destination}`} initial="hidden" animate="show" exit={{ opacity: 0 }} variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }} className="space-y-2">
                      {results.map((v) => (
                        <motion.li key={v.id} variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }}>
                          <a href={v.href} className="group/v flex items-center gap-4 border border-line bg-white p-4 transition-colors duration-300 hover:border-navy">
                            <span className="flex-1">
                              <span className="block font-semibold text-navy">{t(v.title)}</span>
                              <span className="mt-0.5 flex items-center gap-1.5 text-sm text-slate-600"><MapPin size={14} strokeWidth={SW} aria-hidden />{t(v.location)} · {t(v.contract)}</span>
                            </span>
                            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy">
                              {t(industries.apply)} <ArrowRight size={16} strokeWidth={SW} aria-hidden className="transition-transform duration-300 group-hover/v:translate-x-1" />
                            </span>
                          </a>
                        </motion.li>
                      ))}
                    </motion.ul>
                  )}
                  {status === "ready" && results.length === 0 && (
                    <motion.div key={`empty-${industry}-${destination}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease: EASE }} className="flex flex-col gap-4 border border-dashed border-slate-300 bg-white p-6 sm:flex-row sm:items-center">
                      <SearchX size={28} strokeWidth={1.25} aria-hidden className="shrink-0 text-slate-400" />
                      <div className="flex-1">
                        <p className="font-semibold text-navy">{t(industries.empty)}</p>
                        <p className="mt-1 text-sm text-slate-600">{t(industries.emptyHint)}</p>
                      </div>
                      <Link href={`/register?${new URLSearchParams({ sector: industry, ...(destination !== "all" ? { destination } : {}) })}`} className="btn btn-gold btn-press group/b shrink-0">
                        {t(industries.register)} <ArrowRight size={16} strokeWidth={SW} aria-hidden className="transition-transform duration-300 group-hover/b:translate-x-1" />
                      </Link>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <a href="#contact" className="group/e mt-6 inline-flex min-h-[44px] items-center gap-2 font-semibold text-navy">
                <span className="relative">
                  {t(industries.explore)}
                  <span aria-hidden className="absolute inset-x-0 -bottom-0.5 h-[2px] origin-left bg-gold transition-transform duration-500 group-hover/e:scale-x-100 rtl:origin-right" />
                </span>
                <ArrowRight size={18} strokeWidth={SW} aria-hidden className="transition-transform duration-300 group-hover/e:translate-x-1" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
