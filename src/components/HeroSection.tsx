"use client";

import { useRef, useState, type DragEvent, type FormEvent, type ReactNode } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { ArrowRight, Check, ChevronDown, MapPin, Search, ShieldCheck, BadgeCheck, BriefcaseBusiness, GraduationCap, LayoutGrid, FileCheck2, Upload, ConciergeBell, HeartPulse, HardHat, Laptop, type LucideIcon } from "lucide-react";
import { cta } from "@/data/homepage";
import { academy, destinations, hero, industries, ui, type DestinationKey, type IndustryKey, type ProgrammeKey } from "@/data/sections";
import { EASE, useMedia, BP } from "@/lib/motion";
import { useIntroDone } from "@/lib/intro";
import { useLang } from "./LanguageProvider";
import { Tablist } from "./Tablist";
import { MaskImage, MaskLines } from "./motion/primitives";
import { useSmoothScroll } from "./motion/SmoothScroll";
import { TibebBand } from "./craft/Tibeb";
import { deckle } from "./craft/Paper";

const PRINT_EDGE = deckle(9, 4);

const SW = 1.5;
type Intent = "seeker" | "employer";
type Dock = "jobs" | "courses";

const CHIP_ICONS: Record<string, LucideIcon> = { hospitality: ConciergeBell, caregiving: HeartPulse, construction: HardHat, corporate: Laptop };

/** Choreography (seconds after the intro hands off). */
const T = { tabs: 0, headline: 0.1, sub: 0.55, ctas: 0.7, image: 0.2, image2: 0.75, badges: 1.05, dock: 0.9 };

export function HeroSection() {
  const { t, dir } = useLang();
  const ready = useIntroDone();
  const { scrollTo } = useSmoothScroll();
  const desktop = useMedia(BP.desktop);
  const [intent, setIntent] = useState<Intent>("seeker");
  const [dock, setDock] = useState<Dock>("jobs");
  const [keyword, setKeyword] = useState("");
  const [sector, setSector] = useState<IndustryKey | "all">("all");
  const [destination, setDestination] = useState<DestinationKey>("all");
  const [programme, setProgramme] = useState<ProgrammeKey | "all">("all");
  const [cv, setCv] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const cvInput = useRef<HTMLInputElement>(null);
  function onDrop(e: DragEvent<HTMLLabelElement>) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (!file || !/\.(pdf|docx?)$/i.test(file.name)) return;
    if (cvInput.current) cvInput.current.files = e.dataTransfer.files;
    setCv(file.name);
  }
  const c = hero.content[intent];

  // Subtle depth: the copy column drifts slower than the page on desktop
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  const copyY = useTransform(scrollYProgress, [0, 1], [0, desktop ? 60 : 0]);
  const cueOpacity = useTransform(scrollYProgress, [0, 0.15], [1, 0]);

  const rise = (delay: number, y = 18) => ({
    initial: { opacity: 0, y },
    animate: ready ? { opacity: 1, y: 0 } : { opacity: 0, y },
    transition: { duration: 0.9, ease: EASE, delay },
  });

  function submit(e: FormEvent) {
    e.preventDefault();
    if (dock === "jobs") {
      window.dispatchEvent(new CustomEvent("danova:industry", { detail: { industry: sector, destination, q: keyword } }));
      scrollTo("#industries");
    } else {
      window.dispatchEvent(new CustomEvent("danova:programme", { detail: { programme } }));
      scrollTo("#academy");
    }
  }

  return (
    <section ref={sectionRef} aria-labelledby="hero-title" className="paper relative overflow-hidden border-b border-line bg-white">
      {/* Architectural backdrop: faint vertical grid lines */}
      <div aria-hidden className="pointer-events-none absolute inset-0 hidden lg:block">
        <div className="container-x grid h-full grid-cols-12">
          {Array.from({ length: 12 }).map((_, i) => (
            <motion.span key={i} className="h-full border-s border-line/60" initial={{ scaleY: 0 }} animate={{ scaleY: ready ? 1 : 0 }} style={{ originY: 0 }} transition={{ duration: 1.4, ease: EASE, delay: i * 0.03 }} />
          ))}
        </div>
      </div>

      <div className="container-x relative grid gap-12 pb-16 pt-10 md:pt-14 lg:grid-cols-12 lg:gap-10 lg:pb-24 lg:pt-16">
        <motion.div className="lg:col-span-7" style={{ y: copyY }}>
          <motion.div {...rise(T.tabs, 10)}>
            <Tablist
              tabs={hero.intent.map((i) => ({ key: i.key, label: t(i.label) }))}
              value={intent}
              onChange={(k) => setIntent(k as Intent)}
              idPrefix="intent"
              label="I want to"
              variant="pill"
            />
          </motion.div>

          <div id="intent-panel" role="tabpanel" aria-labelledby={`intent-tab-${intent}`} className="mt-9 min-h-[300px] sm:min-h-[340px] lg:min-h-[360px]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={intent} exit={{ opacity: 0, y: -14, transition: { duration: 0.25, ease: EASE } }}>
                <motion.p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.16em] text-navy" {...rise(T.headline, 8)}>
                  <motion.span className="h-[2px] w-10 origin-left bg-gold rtl:origin-right" initial={{ scaleX: 0 }} animate={{ scaleX: ready ? 1 : 0 }} transition={{ duration: 0.9, ease: EASE, delay: T.headline + 0.1 }} />
                  {t(c.eyebrow)}
                </motion.p>
                <MaskLines
                  as="h1"
                  id="hero-title"
                  play={ready}
                  delay={T.headline}
                  stagger={0.12}
                  className="mt-6 text-[2.5rem] leading-[1.04] sm:text-6xl lg:text-[3.25rem] xl:text-[3.75rem] 2xl:text-[4.25rem]"
                  lines={c.lines.map((l, i) =>
                    l.accent ? (
                      <span key={i} className="relative isolate inline-block">
                        {t(l.text)}
                        <motion.span
                          aria-hidden
                          className="absolute inset-x-0 bottom-[0.06em] -z-10 h-[0.16em] origin-left bg-gold/80 rtl:origin-right"
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: ready ? 1 : 0 }}
                          transition={{ duration: 1.0, ease: EASE, delay: T.headline + 0.65 }}
                        />
                      </span>
                    ) : (
                      t(l.text)
                    ),
                  )}
                />
                <motion.p className="mt-7 text-lg leading-relaxed text-ink" {...rise(T.sub)}>{t(c.sub)}</motion.p>
              </motion.div>
            </AnimatePresence>
          </div>

          <motion.div className="mt-2 flex flex-wrap gap-3" {...rise(T.ctas, 14)}>
            <a href="#industries" className="btn btn-gold btn-press btn-arrow group/b">
              {t(cta.findJobs)} <span className="btn-badge" aria-hidden><ArrowRight size={16} strokeWidth={2} /></span>
</a>
            <a href="#pipeline" className="btn btn-navy btn-press group/b">
              {t(cta.hireTalent)} <span className="btn-badge" aria-hidden><ArrowRight size={16} strokeWidth={2} /></span>
</a>
          </motion.div>

          {/* Search & discovery console */}
          <motion.div
            className="relative mt-10 rounded-[22px] border border-white/80 bg-white/85 p-2 shadow-[0_40px_70px_-45px_rgba(22,49,92,0.6),0_2px_6px_rgba(15,36,68,0.05)] ring-1 ring-line backdrop-blur-sm sm:p-2.5"
            {...rise(T.dock, 24)}
          >
            {/* gold hairline glinting along the top edge */}
            <span aria-hidden className="pointer-events-none absolute inset-x-10 -top-px h-px bg-[linear-gradient(90deg,transparent,#C9972B_30%,#E6BD62_50%,#C9972B_70%,transparent)]" />

            <div className="flex flex-wrap items-center justify-between gap-3 px-1 pb-2.5 pt-1">
              <Tablist
                variant="segment"
                tabs={hero.tabs.map((x) => ({
                  key: x.key,
                  label: t(x.label),
                  icon: x.key === "jobs"
                    ? <BriefcaseBusiness size={16} strokeWidth={1.75} aria-hidden className={dock === "jobs" ? "text-gold-300" : ""} />
                    : <GraduationCap size={17} strokeWidth={1.75} aria-hidden className={dock === "courses" ? "text-gold-300" : ""} />,
                }))}
                value={dock}
                onChange={(k) => setDock(k as Dock)}
                idPrefix="dock"
                label="Search type"
              />
              <p className="hidden items-center gap-2 pe-2 text-xs font-medium text-slate-600 md:flex">
                <ShieldCheck size={15} strokeWidth={1.75} aria-hidden className="text-gold-600" />{t(hero.trust)}
              </p>
            </div>

            <form
              id="dock-panel"
              role="tabpanel"
              aria-labelledby={`dock-tab-${dock}`}
              onSubmit={submit}
              className="grid rounded-2xl border border-line bg-white p-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,1)] md:grid-cols-[1fr_1fr_auto] md:items-stretch"
            >
              <Segment htmlFor="hero-kw" className="md:col-span-3" label={t(hero.keywordLabel)} icon={<Search size={17} strokeWidth={1.75} aria-hidden />}>
                <input
                  id="hero-kw"
                  type="search"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder={t(hero.keyword[dock])}
                  className="w-full min-w-0 bg-transparent text-[0.9375rem] font-medium text-ink outline-none placeholder:font-normal placeholder:text-slate-400"
                />
              </Segment>
              <AnimatePresence mode="popLayout" initial={false}>
                {dock === "jobs" ? (
                  [
                    <SelectField key="sector" id="hero-sector" label={t(hero.sectorLabel)} value={sector} onChange={(v) => setSector(v as IndustryKey | "all")}
                      icon={<LayoutGrid size={16} strokeWidth={1.75} aria-hidden />}
                      options={[{ value: "all", label: t(ui.allSectors) }, ...industries.items.map((i) => ({ value: i.key, label: t(i.label) }))]} />,
                    <SelectField key="dest" id="hero-dest" rule="side" label={t(hero.destinationLabel)} value={destination} onChange={(v) => setDestination(v as DestinationKey)}
                      icon={<MapPin size={16} strokeWidth={1.75} aria-hidden />}
                      options={destinations.map((d) => ({ value: d.key, label: t(d.label) }))} />,
                  ]
                ) : (
                  <SelectField key="prog" id="hero-prog" className="md:col-span-2" label={t(hero.programmeLabel)} value={programme} onChange={(v) => setProgramme(v as ProgrammeKey | "all")}
                    icon={<GraduationCap size={17} strokeWidth={1.75} aria-hidden />}
                    options={[{ value: "all", label: t(ui.allProgrammes) }, ...academy.programmes.map((p) => ({ value: p.key, label: t(p.label) }))]} />
                )}
              </AnimatePresence>
              <div className="flex pt-1.5 md:border-t md:border-line md:py-1.5 md:ps-1.5">
                <button type="submit" className="btn btn-navy btn-press min-h-[56px] w-full rounded-xl md:w-auto md:px-6">
                  <Search size={18} strokeWidth={2} aria-hidden className="text-gold-300" />
                  {t(hero.search)}
                </button>
              </div>
            </form>
          </motion.div>

          {/* Popular sectors + CV upload */}
          <motion.div className="mt-6 flex flex-col gap-4" {...rise(T.dock + 0.15, 10)}>
            <div className="flex flex-wrap items-center gap-2">
              <span className="me-1 text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-slate-500">{t(hero.popular)}</span>
              <ul className="contents" aria-label="Quick filters">
                {industries.items.slice(0, 4).map((chip) => {
                  const active = dock === "jobs" && sector === chip.key;
                  const Icon = CHIP_ICONS[chip.key] ?? BriefcaseBusiness;
                  return (
                    <li key={chip.key}>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        aria-pressed={active}
                        onClick={() => { setDock("jobs"); setSector(active ? "all" : chip.key); }}
                        className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border ps-2 pe-4 text-sm font-medium transition-[background-color,border-color,color,box-shadow,transform] duration-300 ${
                          active
                            ? "border-navy bg-navy text-white shadow-[0_10px_20px_-12px_rgba(15,36,68,0.8)]"
                            : "border-line bg-white text-navy shadow-[0_1px_2px_rgba(15,36,68,0.06)] hover:-translate-y-0.5 hover:border-gold/60 hover:shadow-[0_10px_20px_-14px_rgba(15,36,68,0.5)]"
                        }`}
                      >
                        <span className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors duration-300 ${active ? "bg-white/10 text-gold-300" : "bg-[#FBF5E6] text-gold-600"}`}>
                          {active ? <Check size={15} strokeWidth={2.25} aria-hidden /> : <Icon size={15} strokeWidth={1.75} aria-hidden />}
                        </span>
                        {t(chip.label)}
                      </motion.button>
                    </li>
                  );
                })}
              </ul>
            </div>

            <label
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
              className={`group/u relative inline-flex min-h-[64px] w-full cursor-pointer items-center gap-3.5 self-start rounded-2xl border border-dashed py-2.5 ps-2.5 pe-4 transition-[background-color,border-color,box-shadow] duration-300 sm:w-auto sm:min-w-[340px] focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-gold ${
                dragging ? "border-gold bg-gold/15 shadow-[0_0_0_4px_rgba(201,151,43,0.15)]" : cv ? "border-gold/70 border-solid bg-[#FFFBF0]" : "border-gold/60 bg-[#FFFBF0]/80 hover:border-gold hover:bg-[#FFF7E3]"
              }`}
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[linear-gradient(135deg,#b07f22,#c9972b_45%,#e6bd62)] text-navy shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_6px_14px_-8px_rgba(201,151,43,0.9)]">
                {cv ? <FileCheck2 size={20} strokeWidth={1.75} aria-hidden /> : <Upload size={19} strokeWidth={1.75} aria-hidden />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block max-w-[26ch] truncate text-sm font-bold text-navy">{cv ?? t(hero.upload)}</span>
                <span className="block text-xs text-slate-500">{cv ? t(ui.selected) : t(hero.uploadHint)}</span>
              </span>
              <span aria-hidden className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gold/60 text-gold-600 transition-colors duration-300 group-hover/u:border-gold group-hover/u:bg-gold group-hover/u:text-navy">
                {cv ? <Check size={15} strokeWidth={2.25} /> : <ArrowRight size={15} strokeWidth={2} />}
              </span>
              <input ref={cvInput} id="hero-cv" type="file" accept=".pdf,.doc,.docx" className="sr-only" onChange={(e) => setCv(e.target.files?.[0]?.name ?? null)} />
            </label>
          </motion.div>
        </motion.div>

        {/* Layered editorial image composition */}
        <div className="relative lg:col-span-5">
          <div className="relative ms-auto w-full max-w-[560px] lg:mt-4">
            <MaskImage
              src={hero.image}
              alt={t(hero.imageAlt)}
              priority
              play={ready}
              delay={T.image}
              parallax={desktop ? 5 : 0}
              sizes="(min-width:1024px) 40vw, 100vw"
              className="aspect-[4/5] w-[88%] lg:ms-auto"
              deckle={3}
            />
            {/* netela border: a vertical tibeb stitched in beside the portrait */}
            <TibebBand orientation="vertical" play={ready} delay={900} stagger={45} className="absolute start-[2.5%] top-6 h-[58%]" />
            {/* a small print on torn paper, laid slightly askew */}
            <motion.div
              className="absolute -bottom-10 start-0 w-[46%] [filter:drop-shadow(0_18px_22px_rgba(22,49,92,0.32))] sm:-bottom-12"
              initial={{ rotate: 0 }}
              animate={{ rotate: ready ? (dir === "rtl" ? 2.5 : -2.5) : 0 }}
              transition={{ duration: 1.2, ease: EASE, delay: T.image2 + 0.3 }}
            >
              <div className="paper bg-white p-[7px]" style={{ clipPath: PRINT_EDGE }}>
                <MaskImage src={hero.image2} alt={t(hero.image2Alt)} play={ready} delay={T.image2} from={dir === "rtl" ? "right" : "left"} sizes="(min-width:1024px) 18vw, 45vw" className="aspect-[4/3]" />
              </div>
            </motion.div>
            {/* Real credentials, not statistics */}
            <div className="absolute end-0 top-8 flex flex-col gap-3 sm:-end-4 lg:-end-6">
              {hero.badges.map((b, i) => (
                <motion.div
                  key={b.title.en}
                  className={`flex max-w-[236px] items-center gap-3 rounded-xl border py-2.5 ps-2.5 pe-4 shadow-[0_22px_44px_-22px_rgba(22,49,92,0.65)] ${
                    i === 0
                      ? "on-navy border-gold/40 bg-[linear-gradient(135deg,#244a85,#16315c_55%,#0f2444)] text-white"
                      : "border-[rgba(255,236,190,0.6)] bg-[linear-gradient(120deg,#b07f22,#c9972b_40%,#e6bd62)] text-navy"
                  }`}
                  initial={{ opacity: 0, y: 16 }}
                  animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
                  transition={{ duration: 0.8, ease: EASE, delay: T.badges + i * 0.12 }}
                >
                  <span aria-hidden className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${i === 0 ? "border border-gold/70 text-gold-300" : "bg-navy/15 text-navy"}`}>
                    {i === 0 ? <ShieldCheck size={17} strokeWidth={1.75} /> : <BadgeCheck size={17} strokeWidth={1.75} />}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-bold leading-tight">{t(b.title)}</span>
                    <span className={`mt-0.5 block text-xs leading-snug ${i === 0 ? "text-slate-300" : "text-navy/80"}`}>{t(b.text)}</span>
                  </span>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Scroll cue */}
      <motion.div aria-hidden className="pointer-events-none absolute bottom-6 start-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 lg:flex rtl:translate-x-1/2" style={{ opacity: cueOpacity }}>
        <motion.span className="text-[0.6875rem] font-semibold uppercase tracking-[0.2em] text-slate-500" initial={{ opacity: 0 }} animate={{ opacity: ready ? 1 : 0 }} transition={{ delay: 1.6 }}>{t(ui.scroll)}</motion.span>
        <span className="scroll-cue relative block h-10 w-px overflow-hidden bg-line"><span className="absolute inset-x-0 top-0 h-1/2 bg-gold" /></span>
      </motion.div>
    </section>
  );
}

/** One labelled section of the search bar: label on top, control beneath, hairline divider between sections. */
function Segment({ htmlFor, label, icon, children, rule, className = "" }: { htmlFor: string; label: string; icon: ReactNode; children: ReactNode; rule?: "top" | "side"; className?: string }) {
  return (
    <div className={`group/f relative flex min-h-[60px] items-center gap-3 rounded-xl px-3.5 py-2 transition-[background-color,box-shadow] duration-300 hover:bg-[#F6F8FB] focus-within:bg-white focus-within:shadow-[0_0_0_2px_rgba(201,151,43,0.55),0_10px_24px_-16px_rgba(22,49,92,0.55)] ${rule === "top" ? "border-t border-line" : rule === "side" ? "border-t border-line md:border-t-0 md:before:absolute md:before:inset-y-3 md:before:start-0 md:before:w-px md:before:bg-line focus-within:before:opacity-0" : ""} ${className}`}>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F1F4F9] text-slate-500 transition-colors duration-300 group-focus-within/f:bg-navy group-focus-within/f:text-gold-300">
        {icon}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <label htmlFor={htmlFor} className="text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-slate-500 transition-colors duration-300 group-focus-within/f:text-gold-600">{label}</label>
        {children}
      </span>
    </div>
  );
}

function SelectField({
  id, label, value, onChange, options, icon, rule = "top", className = "",
}: { id: string; label: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[]; icon: ReactNode; rule?: "top" | "side"; className?: string }) {
  return (
    <motion.div
      layout="position"
      className={className}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.35, ease: EASE }}
    >
      <Segment htmlFor={id} label={label} icon={icon} rule={rule}>
        <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className="w-full min-w-0 cursor-pointer appearance-none bg-transparent pe-6 text-[0.9375rem] font-medium text-ink outline-none">
          {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <ChevronDown size={16} strokeWidth={1.75} aria-hidden className="pointer-events-none absolute end-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition-transform duration-300 group-focus-within/f:rotate-180" />
      </Segment>
    </motion.div>
  );
}
