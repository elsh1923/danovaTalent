"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from "motion/react";
import { ArrowRight, Check, ChevronDown, Menu, X } from "lucide-react";
import { company, cta, findJobsMenu, nav, utility, type Lang, type NavItem } from "@/data/homepage";
import { industries } from "@/data/sections";
import { EASE } from "@/lib/motion";
import { useLang } from "./LanguageProvider";
import { Logo } from "./Logo";
import { useSmoothScroll } from "./motion/SmoothScroll";

const SW = 1.5;

const LANGS: { key: Lang; code: string; name: string }[] = [
  { key: "en", code: "EN", name: "English" },
  { key: "am", code: "AM", name: "አማርኛ" },
  { key: "ar", code: "AR", name: "العربية" },
];

/** Ethiopian flag, drawn (no emoji) so it renders the same on every platform. */
function EthiopiaFlag({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 30 20" aria-hidden className={`h-[14px] w-[21px] shrink-0 rounded-[2px] shadow-[0_0_0_1px_rgba(15,36,68,0.12)] ${className}`}>
      <rect width="30" height="6.67" fill="#078930" />
      <rect y="6.67" width="30" height="6.67" fill="#FCDD09" />
      <rect y="13.33" width="30" height="6.67" fill="#DA121A" />
      <circle cx="15" cy="10" r="4.6" fill="#0F47AF" />
      <path d="M15 6.6 L16 9.4 L18.9 9.4 L16.6 11.1 L17.4 13.9 L15 12.2 L12.6 13.9 L13.4 11.1 L11.1 9.4 L14 9.4 Z" fill="none" stroke="#FCDD09" strokeWidth="0.7" strokeLinejoin="round" />
    </svg>
  );
}

/** Industries menu items come straight from the industry explorer, so they open the right sector. */
const menu: NavItem[] = nav.map((it) =>
  it.key === "industries" ? { ...it, children: industries.items.map((i) => ({ label: i.label, href: "#industries", industry: i.key })) } : it,
);

const openIndustry = (industry?: string) => {
  if (industry) window.dispatchEvent(new CustomEvent("danova:industry", { detail: { industry, destination: "all", q: "" } }));
};
const openCvPicker = () => document.querySelector<HTMLInputElement>("#hero-cv")?.click();

export function Navbar() {
  const { lang, dir, setLang, t } = useLang();
  const { stop, start, scrollTo } = useSmoothScroll();
  const [open, setOpen] = useState<string | null>(null);
  const [drawer, setDrawer] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [compact, setCompact] = useState(false);
  const drawerRef = useRef<HTMLDivElement>(null);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | null>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // Publish the sticky bar's height so pinned sections and anchor jumps sit right below it
  useEffect(() => {
    const el = barRef.current;
    if (!el) return;
    const set = () => document.documentElement.style.setProperty("--header-h", `${Math.round(el.offsetHeight)}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Compact header + reading progress
  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 });
  useMotionValueEvent(scrollY, "change", (v) => setCompact(v > 40));

  // Drawer: focus trap, Escape, scroll lock, focus return
  useEffect(() => {
    if (!drawer) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    stop();
    const root = drawerRef.current;
    const sel = 'a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])';
    const t0 = window.setTimeout(() => root?.querySelector<HTMLElement>(sel)?.focus(), 50);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setDrawer(false); return; }
      if (e.key !== "Tab" || !root) return;
      const f = Array.from(root.querySelectorAll<HTMLElement>(sel));
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t0);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
      start();
      menuBtn.current?.focus();
    };
  }, [drawer, stop, start]);

  // Menus: close on Escape / outside click
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(null); };
    const onDown = (e: MouseEvent) => { if (!barRef.current?.contains(e.target as Node)) setOpen(null); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("mousedown", onDown); };
  }, [open]);

  // Hover intent: a short delay before closing so diagonal mouse paths don't flicker the menu
  const hoverAt = useRef(0);
  const enter = (key: string) => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    setOpen((o) => { if (o !== key) hoverAt.current = Date.now(); return key; });
  };
  // only close the menu the pointer actually left
  const leave = (key: string) => { closeTimer.current = window.setTimeout(() => setOpen((o) => (o === key ? null : o)), 160); };
  // a click that lands right after hover opened the menu keeps it open instead of toggling it shut
  const toggle = (key: string) => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    setOpen((o) => (o === key && Date.now() - hoverAt.current > 400 ? null : key));
  };
  const blurClose = (key: string) => (e: React.FocusEvent<HTMLElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen((o) => (o === key ? null : o));
  };

  const current = LANGS.find((l) => l.key === lang)!;
  const linkCls =
    "relative inline-flex min-h-[48px] items-center gap-1 whitespace-nowrap px-3 text-[0.9375rem] font-medium text-slate-700 transition-colors duration-200 hover:text-navy aria-expanded:text-navy " +
    "after:absolute after:inset-x-3 after:bottom-2.5 after:h-[2px] after:origin-left after:scale-x-0 after:rounded-full after:bg-gold after:transition-transform after:duration-300 after:ease-[cubic-bezier(0.22,1,0.36,1)] hover:after:scale-x-100 rtl:after:origin-right aria-expanded:after:scale-x-100";
  const chip =
    "inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-[10px] border border-line bg-white px-4 text-[0.9375rem] font-semibold text-navy shadow-[0_1px_2px_rgba(15,36,68,0.06)] transition-[border-color,box-shadow] duration-200 hover:border-navy/40 hover:shadow-[0_6px_16px_-10px_rgba(15,36,68,0.4)] aria-expanded:border-navy/50";

  return (
    <header className="sticky top-0 z-50">
      <div
        ref={barRef}
        className={`paper relative border-b bg-[#F3F5F8] transition-[box-shadow,border-color] duration-300 ${compact ? "border-line shadow-[0_10px_28px_-20px_rgba(22,49,92,0.55)]" : "border-transparent"}`}
      >
        <div className={`container-x flex items-center justify-between gap-6 transition-[min-height] duration-300 ${compact ? "min-h-[66px]" : "min-h-[84px]"}`}>
          <a href="#main" aria-label="Danova Talent and Training PLC — home" className="inline-flex shrink-0 items-center">
            <motion.span className="inline-flex origin-left rtl:origin-right" animate={{ scale: compact ? 0.92 : 1 }} transition={{ duration: 0.4, ease: EASE }}>
              <Logo />
            </motion.span>
          </a>

          {/* Primary navigation */}
          <nav aria-label="Primary" className="hidden xl:block">
            <ul className="flex items-center">
              {menu.map((item) => (
                <li key={item.key} className="relative" onMouseEnter={() => item.children && enter(item.key)} onMouseLeave={() => leave(item.key)} onBlur={blurClose(item.key)}>
                  {item.children ? (
                    <>
                      <button type="button" aria-expanded={open === item.key} aria-haspopup="true" onClick={() => toggle(item.key)} className={linkCls}>
                        {t(item.label)}
                        <ChevronDown size={15} strokeWidth={SW} aria-hidden className={`text-slate-400 transition-transform duration-300 ${open === item.key ? "rotate-180" : ""}`} />
                      </button>
                      <Panel show={open === item.key} width="w-[290px]">
                        {item.children.map((c) => (
                          <PanelLink key={c.label.en} href={c.href} dir={dir} onClick={() => { openIndustry(c.industry); setOpen(null); }}>
                            {t(c.label)}
                          </PanelLink>
                        ))}
                      </Panel>
                    </>
                  ) : (
                    <a href={item.href} className={linkCls}>{t(item.label)}</a>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          {/* Actions */}
          <div className="flex shrink-0 items-center gap-2.5">
            {/* Find Jobs ▾ */}
            <div className="relative hidden sm:block" onMouseEnter={() => enter("jobs")} onMouseLeave={() => leave("jobs")} onBlur={blurClose("jobs")}>
              <button type="button" aria-expanded={open === "jobs"} aria-haspopup="true" onClick={() => toggle("jobs")} className={chip}>
                {t(cta.findJobs)}
                <ChevronDown size={16} strokeWidth={2.25} aria-hidden className={`transition-transform duration-300 ${open === "jobs" ? "rotate-180" : ""}`} />
              </button>
              <Panel show={open === "jobs"} width="w-[240px]" align="end">
                <PanelLink href="#industries" dir={dir} onClick={() => setOpen(null)}>{t(findJobsMenu.search)}</PanelLink>
                <PanelLink href="#main" dir={dir} onClick={(e) => { e.preventDefault(); setOpen(null); scrollTo(0); window.setTimeout(openCvPicker, 400); }}>{t(findJobsMenu.upload)}</PanelLink>
                <PanelLink href="#academy" dir={dir} onClick={() => setOpen(null)}>{t(findJobsMenu.courses)}</PanelLink>
                <PanelLink href="#" dir={dir} onClick={() => setOpen(null)}>{t(findJobsMenu.login)}</PanelLink>
              </Panel>
            </div>

            <a href="#pipeline" className="btn btn-gold btn-press hidden min-h-[44px] rounded-[10px] px-5 md:inline-flex">{t(cta.hireTalent)}</a>

            {/* Language ▾ */}
            <div className="relative hidden sm:block" onBlur={blurClose("lang")}>
              <button
                type="button"
                aria-expanded={open === "lang"}
                aria-haspopup="true"
                aria-label={`${t(utility.language)}: ${current.name}`}
                onClick={() => toggle("lang")}
                className={chip}
              >
                <EthiopiaFlag />
                <span className="tnum ltr">{current.code} / ET</span>
                <ChevronDown size={16} strokeWidth={2.25} aria-hidden className={`transition-transform duration-300 ${open === "lang" ? "rotate-180" : ""}`} />
              </button>
              <Panel show={open === "lang"} width="w-[200px]" align="end">
                {LANGS.map((l) => (
                  <button
                    key={l.key}
                    type="button"
                    lang={l.key}
                    aria-pressed={lang === l.key}
                    onClick={() => { setLang(l.key); setOpen(null); }}
                    className="flex min-h-[44px] w-full items-center justify-between gap-3 rounded-lg px-3 text-start text-sm font-medium text-navy transition-colors duration-200 hover:bg-surface"
                  >
                    <span className="flex items-center gap-2.5"><span className="tnum w-6 text-xs font-bold text-slate-500">{l.code}</span>{l.name}</span>
                    {lang === l.key && <Check size={16} strokeWidth={2.25} aria-hidden className="text-gold-600" />}
                  </button>
                ))}
              </Panel>
            </div>

            <button
              ref={menuBtn}
              type="button"
              className="tx inline-flex h-11 w-11 items-center justify-center rounded-[10px] border border-line bg-white text-navy hover:border-navy xl:hidden"
              aria-label={t(cta.menu)}
              aria-expanded={drawer}
              aria-controls="mobile-drawer"
              onClick={() => setDrawer(true)}
            >
              <Menu size={22} strokeWidth={SW} aria-hidden />
            </button>
          </div>
        </div>

        {/* Reading progress */}
        <motion.span aria-hidden className="absolute inset-x-0 -bottom-px h-[2px] origin-left bg-gold rtl:origin-right" style={{ scaleX: progress }} />
      </div>

      {/* Mobile drawer, portalled to <body> */}
      {mounted && createPortal(
        <AnimatePresence>
          {drawer && (
            <div className="fixed inset-0 z-[60] xl:hidden">
              <motion.div className="absolute inset-0 bg-navy-900/60" onClick={() => setDrawer(false)} aria-hidden initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} />
              <motion.div
                ref={drawerRef}
                id="mobile-drawer"
                role="dialog"
                aria-modal="true"
                aria-label={t(cta.menu)}
                className="paper absolute end-0 top-0 flex h-full w-[min(400px,100%)] flex-col overflow-y-auto bg-white"
                initial={{ x: dir === "rtl" ? "-100%" : "100%" }}
                animate={{ x: 0 }}
                exit={{ x: dir === "rtl" ? "-100%" : "100%" }}
                transition={{ duration: 0.5, ease: EASE }}
              >
                <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-line px-5">
                  <Logo compact />
                  <button type="button" onClick={() => setDrawer(false)} aria-label={t(cta.close)} className="tx inline-flex h-11 w-11 items-center justify-center rounded-[10px] border border-line text-navy hover:border-navy">
                    <X size={22} strokeWidth={SW} aria-hidden />
                  </button>
                </div>
                <nav aria-label="Mobile" className="flex-1 px-5 py-4">
                  <motion.ul className="divide-y divide-line" initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05, delayChildren: 0.15 } } }}>
                    {menu.map((item) => (
                      <motion.li key={item.key} variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE } } }}>
                        {item.children ? (
                          <>
                            <button type="button" aria-expanded={expanded === item.key} onClick={() => setExpanded(expanded === item.key ? null : item.key)} className="flex min-h-[52px] w-full items-center justify-between text-start text-base font-semibold text-navy">
                              {t(item.label)}
                              <ChevronDown size={18} strokeWidth={SW} aria-hidden className={`transition-transform duration-300 ${expanded === item.key ? "rotate-180" : ""}`} />
                            </button>
                            <AnimatePresence initial={false}>
                              {expanded === item.key && (
                                <motion.ul className="overflow-hidden border-s-2 border-gold ps-4" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: EASE }}>
                                  {item.children.map((c) => (
                                    <li key={c.label.en}>
                                      <a href={c.href} onClick={() => { openIndustry(c.industry); setDrawer(false); }} className="flex min-h-[44px] items-center text-sm text-ink hover:text-navy">{t(c.label)}</a>
                                    </li>
                                  ))}
                                  <li className="h-3" aria-hidden />
                                </motion.ul>
                              )}
                            </AnimatePresence>
                          </>
                        ) : (
                          <a href={item.href} onClick={() => setDrawer(false)} className="flex min-h-[52px] items-center text-base font-semibold text-navy">{t(item.label)}</a>
                        )}
                      </motion.li>
                    ))}
                  </motion.ul>

                  <motion.div className="mt-6 flex flex-col gap-3" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45, duration: 0.5, ease: EASE }}>
                    <a href="#industries" onClick={() => setDrawer(false)} className="btn btn-navy btn-press">{t(cta.findJobs)} <span className="btn-badge" aria-hidden><ArrowRight size={16} strokeWidth={2} /></span></a>
                    <a href="#pipeline" onClick={() => setDrawer(false)} className="btn btn-gold btn-press">{t(cta.hireTalent)} <span className="btn-badge" aria-hidden><ArrowRight size={16} strokeWidth={2} /></span></a>
                  </motion.div>

                  <div className="mt-6 border-t border-line pt-5">
                    <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate-600"><EthiopiaFlag />{t(utility.language)}</p>
                    <div className="mt-3 grid grid-cols-3 gap-2">
                      {LANGS.map((l) => (
                        <button key={l.key} type="button" lang={l.key} aria-pressed={lang === l.key} onClick={() => setLang(l.key)} className={`min-h-[44px] rounded-[10px] border text-sm font-semibold transition-colors ${lang === l.key ? "border-navy bg-navy text-white" : "border-line bg-white text-navy hover:border-navy"}`}>
                          {l.name}
                        </button>
                      ))}
                    </div>
                    <div className="mt-5 flex flex-col text-sm">
                      {utility.portals.map((p) => (
                        <a key={p.label.en} href={p.href} className="flex min-h-[44px] items-center text-slate-600 hover:text-navy">{t(p.label)}</a>
                      ))}
                      <p className="tnum mt-2 text-xs text-slate-600">{t(utility.tin)}: <span className="ltr">{company.tin}</span></p>
                    </div>
                  </div>
                </nav>
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </header>
  );
}

/* ───────── Dropdown panel + item ───────── */
function Panel({ show, children, width, align = "start" }: { show: boolean; children: ReactNode; width: string; align?: "start" | "end" }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className={`absolute top-[calc(100%+6px)] z-10 ${align === "end" ? "end-0" : "start-0"} ${width} rounded-xl border border-line bg-white p-1.5 shadow-[0_24px_48px_-24px_rgba(22,49,92,0.45)]`}
          initial={{ opacity: 0, y: -6, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -4, scale: 0.98, transition: { duration: 0.15 } }}
          transition={{ duration: 0.3, ease: EASE }}
          style={{ transformOrigin: align === "end" ? "top right" : "top left" }}
        >
          {/* bridge so the pointer can travel from trigger to panel without closing it */}
          <span aria-hidden className="absolute inset-x-0 -top-2 h-2" />
          <motion.div initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.035, delayChildren: 0.05 } } }}>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function PanelLink({ href, children, onClick, dir }: { href: string; children: ReactNode; onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void; dir: "ltr" | "rtl" }) {
  return (
    <motion.div variants={{ hidden: { opacity: 0, x: dir === "rtl" ? 8 : -8 }, show: { opacity: 1, x: 0, transition: { duration: 0.3, ease: EASE } } }}>
      <a href={href} onClick={onClick} className="group/mi relative flex min-h-[44px] items-center justify-between gap-3 rounded-lg px-3 text-sm font-medium text-navy transition-colors duration-200 hover:bg-surface">
        <span className="absolute inset-y-2.5 start-0 w-[2px] origin-top scale-y-0 rounded-full bg-gold transition-transform duration-300 group-hover/mi:scale-y-100" aria-hidden />
        {children}
        <ArrowRight size={15} strokeWidth={SW} aria-hidden className="-translate-x-1 opacity-0 transition-all duration-300 group-hover/mi:translate-x-0 group-hover/mi:opacity-100" />
      </a>
    </motion.div>
  );
}
