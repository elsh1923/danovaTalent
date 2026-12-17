"use client";

import { useCallback, useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft, ArrowRight, BadgeCheck, Building2, Check, ClipboardList, Copy, Loader2, Mail, Minus, Phone, Plus, ShieldCheck, Users, X,
} from "lucide-react";
import { company, type L } from "@/data/homepage";
import { hire } from "@/data/hire";
import { destinations, industries, type IndustryKey } from "@/data/sections";
import { EASE } from "@/lib/motion";
import { useLang } from "./LanguageProvider";
import { useSmoothScroll } from "./motion/SmoothScroll";
import { TibebBand } from "./craft/Tibeb";

/** Open the panel from anywhere: links to "#hire" or `openHireTalent()`. */
export const HIRE_EVENT = "danova:hire";
export const openHireTalent = () => window.dispatchEvent(new Event(HIRE_EVENT));

type Step = 0 | 1 | 2;
type Phase = "form" | "sending" | "done";

const STEPS: { label: L; icon: typeof Users }[] = [
  { label: hire.stepRole, icon: Users },
  { label: hire.stepReqs, icon: ClipboardList },
  { label: hire.stepCompany, icon: Building2 },
];
const LANGS: { key: string; label: L }[] = [
  { key: "Arabic", label: hire.langArabic },
  { key: "English", label: hire.langEnglish },
  { key: "Amharic", label: hire.langAmharic },
  { key: "Afaan Oromo", label: hire.langOromo },
];
const CODES = [
  { code: "+251", flag: "ET" },
  { code: "+971", flag: "AE" },
  { code: "+966", flag: "SA" },
  { code: "+974", flag: "QA" },
];
const COUNTRIES = destinations.filter((d) => d.key !== "all");

const initial = {
  role: "", industry: "" as IndustryKey | "", headcount: 10, startBy: "",
  certifications: "", languages: [] as string[], notes: "",
  company: "", contact: "", country: "", email: "", code: "+251", phone: "", consent: false,
};
type Data = typeof initial;
type Errors = Partial<Record<keyof Data, L>>;

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const fullPhone = (d: Data) => {
  const local = d.phone.replace(/[\s()-]/g, "");
  if (!local) return "";
  return local.startsWith("+") ? local : d.code + local.replace(/^0+/, "");
};

function validate(step: Step, d: Data): Errors {
  const e: Errors = {};
  if (step === 0) {
    if (d.role.trim().length < 2) e.role = hire.errRequired;
    if (!Number.isInteger(d.headcount) || d.headcount < 1 || d.headcount > 10000) e.headcount = hire.errHeadcount;
  }
  if (step === 2) {
    if (d.company.trim().length < 2) e.company = hire.errRequired;
    if (d.contact.trim().length < 2) e.contact = hire.errRequired;
    if (!d.country) e.country = hire.errRequired;
    const phone = fullPhone(d);
    if (d.email && !EMAIL.test(d.email.trim())) e.email = hire.errEmail;
    if (phone && !/^\+?\d{9,15}$/.test(phone)) e.phone = hire.errPhone;
    if (!d.email.trim() && !phone) e.email = hire.contactHint;
    if (!d.consent) e.consent = hire.errConsent;
  }
  return e;
}

export function HireTalentDialog() {
  const { t, dir, lang } = useLang();
  const { stop, start } = useSmoothScroll();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [step, setStep] = useState<Step>(0);
  const [direction, setDirection] = useState(1);
  const [phase, setPhase] = useState<Phase>("form");
  const [data, setData] = useState<Data>(initial);
  const [errors, setErrors] = useState<Errors>({});
  const [failed, setFailed] = useState(false);
  const [result, setResult] = useState<{ reference: string; demo: boolean } | null>(null);
  const [copied, setCopied] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const uid = useId();

  useEffect(() => setMounted(true), []);

  const show = useCallback(() => {
    opener.current = document.activeElement as HTMLElement | null;
    setOpen(true);
  }, []);
  const close = useCallback(() => {
    setOpen(false);
    if (location.hash === "#hire") history.replaceState(null, "", location.pathname + location.search);
  }, []);

  // Open from links to #hire, from openHireTalent(), or when the page loads at #hire
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.('a[href="#hire"]');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      e.stopPropagation();
      show();
    };
    document.addEventListener("click", onClick, true);
    window.addEventListener(HIRE_EVENT, show);
    const onHash = () => { if (location.hash === "#hire") show(); };
    onHash();
    window.addEventListener("hashchange", onHash);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener(HIRE_EVENT, show);
      window.removeEventListener("hashchange", onHash);
    };
  }, [show]);

  // While open: scroll lock, Escape, focus trap; restore focus on close
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    stop();
    const t0 = window.setTimeout(() => heading.current?.focus(), 60);
    const sel = 'a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); close(); return; }
      if (e.key !== "Tab" || !panel.current) return;
      const f = Array.from(panel.current.querySelectorAll<HTMLElement>(sel)).filter((el) => el.offsetParent !== null);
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
      opener.current?.focus?.();
    };
  }, [open, stop, start, close]);

  const set = <K extends keyof Data>(k: K, v: Data[K]) => {
    setData((d) => ({ ...d, [k]: v }));
    setErrors((e) => {
      const n = { ...e, [k]: undefined };
      // a phone number satisfies "email or phone", so clear that message too
      if ((k === "phone" || k === "email") && e.email === hire.contactHint) n.email = undefined;
      return n;
    });
  };

  const focusFirstError = (e: Errors) => {
    const k = Object.keys(e)[0];
    if (k) window.setTimeout(() => document.getElementById(`${uid}-${k}`)?.focus(), 30);
  };

  const go = (to: Step) => {
    setDirection(to > step ? 1 : -1);
    setStep(to);
    window.setTimeout(() => heading.current?.focus(), 380);
  };

  const next = () => {
    const e = validate(step, data);
    setErrors(e);
    if (Object.keys(e).length) { focusFirstError(e); return; }
    go((step + 1) as Step);
  };

  async function submit(ev: FormEvent) {
    ev.preventDefault();
    if (step < 2) { next(); return; }
    const all = { ...validate(0, data), ...validate(2, data) };
    setErrors(all);
    if (Object.keys(all).length) {
      if (all.role || all.headcount) go(0);
      else focusFirstError(all);
      return;
    }
    setPhase("sending");
    setFailed(false);
    try {
      const res = await fetch("/api/manpower", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role: data.role, industry: data.industry || null, headcount: data.headcount, startBy: data.startBy || null,
          certifications: data.certifications, languages: data.languages, notes: data.notes,
          company: data.company, contact: data.contact,
          country: COUNTRIES.find((c) => c.key === data.country)?.label.en ?? data.country,
          email: data.email, phone: fullPhone(data), consent: data.consent, locale: lang,
        }),
      });
      const json = (await res.json()) as { ok: boolean; reference?: string; demo?: boolean };
      if (!res.ok || !json.ok || !json.reference) throw new Error();
      setResult({ reference: json.reference, demo: Boolean(json.demo) });
      setPhase("done");
      window.setTimeout(() => heading.current?.focus(), 80);
    } catch {
      setPhase("form");
      setFailed(true);
    }
  }

  const reset = () => {
    setData(initial); setErrors({}); setStep(0); setPhase("form"); setResult(null); setFailed(false); setCopied(false);
    window.setTimeout(() => heading.current?.focus(), 80);
  };

  const copyRef = async () => {
    if (!result) return;
    try { await navigator.clipboard.writeText(result.reference); setCopied(true); window.setTimeout(() => setCopied(false), 1800); } catch { /* selectable anyway */ }
  };

  const err = (k: keyof Data) => (errors[k] ? t(errors[k]!) : undefined);
  const id = (k: keyof Data) => `${uid}-${k}`;
  const x = dir === "rtl" ? -1 : 1;

  if (!mounted) return null;
  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[80] flex items-stretch justify-center sm:items-center sm:p-4 lg:p-8">
          <motion.div
            aria-hidden
            className="absolute inset-0 bg-navy-900/65 backdrop-blur-[3px]"
            onClick={close}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby={`${uid}-title`}
            className="relative grid h-full w-full max-w-[1080px] overflow-hidden bg-white shadow-[0_60px_120px_-40px_rgba(15,36,68,0.7)] sm:h-auto sm:max-h-[calc(100dvh-2rem)] sm:rounded-[24px] lg:max-h-[min(780px,calc(100dvh-4rem))] lg:grid-cols-[360px_1fr]"
            initial={{ opacity: 0, y: 40, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98, transition: { duration: 0.22 } }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            {/* ── Aside: context, progress, direct contact ── */}
            <aside className="paper-navy on-navy relative hidden flex-col overflow-y-auto overflow-x-hidden bg-navy p-8 text-white lg:flex">
              <div aria-hidden className="pointer-events-none absolute -end-24 -top-24 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(230,185,84,0.22),transparent_65%)]" />
              <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.22em] text-gold-300">{t(hire.eyebrow)}</p>
              <TibebBand units={4} scale={0.5} tone="dark" stagger={80} className="mt-2" />
              <p className="mt-6 font-display text-[1.75rem] font-bold leading-tight !text-white">{t(hire.title)}</p>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">{t(hire.lead)}</p>

              {/* vertical stepper */}
              <ol className="relative mt-9 space-y-1">
                <span aria-hidden className="absolute start-[19px] top-5 bottom-5 w-px bg-white/15" />
                <motion.span
                  aria-hidden
                  className="absolute start-[19px] top-5 w-px origin-top bg-gold"
                  animate={{ height: phase === "done" ? "calc(100% - 2.5rem)" : `calc(${step * 50}% - ${step * 1.25}rem)` }}
                  transition={{ duration: 0.6, ease: EASE }}
                />
                {STEPS.map((s, i) => {
                  const done = phase === "done" || i < step;
                  const current = phase !== "done" && i === step;
                  return (
                    <li key={i} className="relative flex items-center gap-4 py-2.5">
                      <span className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors duration-500 ${done ? "border-gold bg-gold text-navy" : current ? "border-gold bg-navy text-gold-300 shadow-[0_0_0_4px_rgba(201,151,43,0.18)]" : "border-white/20 bg-navy text-slate-400"}`}>
                        {done ? <Check size={17} strokeWidth={2.5} aria-hidden /> : <s.icon size={17} strokeWidth={1.75} aria-hidden />}
                      </span>
                      <span>
                        <span className="tnum block text-[0.625rem] font-bold uppercase tracking-[0.18em] text-slate-400">{t(hire.step)} {i + 1}</span>
                        <span className={`block text-sm font-semibold ${current || done ? "text-white" : "text-slate-400"}`}>{t(s.label)}</span>
                      </span>
                    </li>
                  );
                })}
              </ol>

              <div className="mt-auto pt-10">
                <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.2em] text-slate-400">{t(hire.direct)}</p>
                <div className="mt-3 space-y-2">
                  <a href={`tel:${company.phone.replace(/\s/g, "")}`} className="tx group flex min-h-[44px] items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-3 hover:border-gold/50">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gold text-navy"><Phone size={15} strokeWidth={2} aria-hidden /></span>
                    <span className="tnum ltr text-sm font-semibold">{company.phone}</span>
                  </a>
                  <a href={`mailto:${company.email}`} className="tx group flex min-h-[44px] items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-3 hover:border-gold/50">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gold text-navy"><Mail size={15} strokeWidth={2} aria-hidden /></span>
                    <span className="ltr truncate text-sm font-semibold">{company.email}</span>
                  </a>
                </div>
                <p className="mt-5 flex items-start gap-2 text-xs leading-relaxed text-slate-400">
                  <ShieldCheck size={15} strokeWidth={1.75} aria-hidden className="mt-px shrink-0 text-gold-300" />{t(hire.privacy)}
                </p>
              </div>
            </aside>

            {/* ── Main ── */}
            <div className="paper relative flex min-h-0 flex-col bg-white">
              {/* header */}
              <div className="flex items-start justify-between gap-4 border-b border-line px-5 pb-4 pt-5 sm:px-8 sm:pt-7">
                <div className="min-w-0">
                  <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.2em] text-gold-600 lg:hidden">{t(hire.eyebrow)}</p>
                  <h2 id={`${uid}-title`} ref={heading} tabIndex={-1} className="mt-1 text-xl font-bold leading-tight outline-none sm:text-2xl lg:mt-0">
                    {phase === "done" ? t(hire.successTitle) : <><span className="lg:hidden">{t(hire.title)}</span><span className="hidden lg:inline">{t(STEPS[step].label)}</span></>}
                  </h2>
                  {phase !== "done" && (
                    <p className="tnum mt-1 text-sm text-slate-600">
                      {t(hire.step)} {step + 1} {t(hire.of)} 3 <span className="lg:hidden">· {t(STEPS[step].label)}</span>
                    </p>
                  )}
                </div>
                <button type="button" onClick={close} aria-label={t(hire.close)} className="tx -me-2 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-slate-500 hover:bg-surface hover:text-navy">
                  <X size={22} strokeWidth={1.75} aria-hidden />
                </button>
              </div>
              {/* progress (mobile & tablet) */}
              {phase !== "done" && (
                <div aria-hidden className="h-[3px] bg-line lg:hidden">
                  <motion.div className="h-full origin-left bg-gold rtl:origin-right" animate={{ scaleX: (step + 1) / 3 }} transition={{ duration: 0.5, ease: EASE }} />
                </div>
              )}

              {phase === "done" && result ? (
                <Success result={result} copied={copied} onCopy={copyRef} onAnother={reset} onDone={close} />
              ) : (
                <form noValidate onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
                  <div className="relative min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-5 py-6 sm:px-8 sm:py-7">
                    <AnimatePresence mode="wait" initial={false} custom={direction}>
                      <motion.div
                        key={step}
                        custom={direction}
                        initial={{ opacity: 0, x: 28 * direction * x }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -28 * direction * x }}
                        transition={{ duration: 0.32, ease: EASE }}
                        className="grid gap-5"
                      >
                        {step === 0 && (
                          <>
                            <Field id={id("role")} label={t(hire.role)} error={err("role")}>
                              <input id={id("role")} value={data.role} onChange={(e) => set("role", e.target.value)} placeholder={t(hire.rolePh)} autoComplete="organization-title" maxLength={160} aria-invalid={!!errors.role} aria-describedby={errors.role ? `${id("role")}-err` : undefined} className={inputCls} />
                            </Field>

                            <fieldset>
                              <legend className={legendCls}>{t(hire.sector)}</legend>
                              <div className="mt-2 flex flex-wrap gap-2">
                                {industries.items.map((it) => (
                                  <ChoiceChip key={it.key} type="radio" name={`${uid}-industry`} checked={data.industry === it.key} onChange={() => set("industry", data.industry === it.key ? "" : it.key)}>
                                    {t(it.label)}
                                  </ChoiceChip>
                                ))}
                              </div>
                            </fieldset>

                            <div className="grid gap-5 sm:grid-cols-2">
                              <Field id={id("headcount")} label={t(hire.headcount)} error={err("headcount")} bare>
                                <div className={`flex min-h-[56px] items-center rounded-xl border bg-white ${errors.headcount ? "border-red-600" : "border-slate-300"}`}>
                                  <button type="button" aria-label={t(hire.fewer)} onClick={() => set("headcount", Math.max(1, (data.headcount || 1) - 1))} className="tx flex h-[54px] w-12 items-center justify-center text-navy hover:bg-surface rounded-s-xl"><Minus size={16} strokeWidth={2} aria-hidden /></button>
                                  <input id={id("headcount")} type="number" inputMode="numeric" min={1} max={10000} value={Number.isNaN(data.headcount) ? "" : data.headcount} onChange={(e) => set("headcount", e.target.value === "" ? NaN : Math.floor(Number(e.target.value)))} aria-invalid={!!errors.headcount} aria-describedby={errors.headcount ? `${id("headcount")}-err` : undefined} className="tnum ltr min-w-0 flex-1 bg-transparent text-center font-display text-lg font-bold text-navy outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none" />
                                  <button type="button" aria-label={t(hire.more)} onClick={() => set("headcount", Math.min(10000, (data.headcount || 0) + 1))} className="tx flex h-[54px] w-12 items-center justify-center text-navy hover:bg-surface rounded-e-xl"><Plus size={16} strokeWidth={2} aria-hidden /></button>
                                </div>
                              </Field>
                              <Field id={id("startBy")} label={t(hire.startBy)}>
                                <input id={id("startBy")} type="date" value={data.startBy} min={new Date().toISOString().slice(0, 10)} onChange={(e) => set("startBy", e.target.value)} className={`${inputCls} ltr`} />
                              </Field>
                            </div>
                          </>
                        )}

                        {step === 1 && (
                          <>
                            <Field id={id("certifications")} label={t(hire.certs)}>
                              <input id={id("certifications")} value={data.certifications} onChange={(e) => set("certifications", e.target.value)} placeholder={t(hire.certsPh)} maxLength={500} className={inputCls} />
                            </Field>
                            <fieldset>
                              <legend className={legendCls}>{t(hire.languages)}</legend>
                              <div className="mt-2 flex flex-wrap gap-2">
                                {LANGS.map((l) => (
                                  <ChoiceChip key={l.key} type="checkbox" checked={data.languages.includes(l.key)} onChange={() => set("languages", data.languages.includes(l.key) ? data.languages.filter((v) => v !== l.key) : [...data.languages, l.key])}>
                                    {t(l.label)}
                                  </ChoiceChip>
                                ))}
                              </div>
                            </fieldset>
                            <Field id={id("notes")} label={t(hire.notes)}>
                              <textarea id={id("notes")} rows={5} value={data.notes} onChange={(e) => set("notes", e.target.value)} placeholder={t(hire.notesPh)} maxLength={4000} className={`${inputCls} min-h-[140px] resize-y py-2 leading-relaxed`} />
                            </Field>
                          </>
                        )}

                        {step === 2 && (
                          <>
                            <div className="grid gap-5 sm:grid-cols-2">
                              <Field id={id("company")} label={t(hire.company)} error={err("company")}>
                                <input id={id("company")} value={data.company} onChange={(e) => set("company", e.target.value)} autoComplete="organization" maxLength={160} aria-invalid={!!errors.company} aria-describedby={errors.company ? `${id("company")}-err` : undefined} className={inputCls} />
                              </Field>
                              <Field id={id("contact")} label={t(hire.contact)} error={err("contact")}>
                                <input id={id("contact")} value={data.contact} onChange={(e) => set("contact", e.target.value)} autoComplete="name" maxLength={120} aria-invalid={!!errors.contact} aria-describedby={errors.contact ? `${id("contact")}-err` : undefined} className={inputCls} />
                              </Field>
                            </div>
                            <fieldset aria-describedby={errors.country ? `${id("country")}-err` : undefined}>
                              <legend className={legendCls}>{t(hire.country)}</legend>
                              <div className="mt-2 flex flex-wrap gap-2">
                                {COUNTRIES.map((c, i) => (
                                  <ChoiceChip key={c.key} id={i === 0 ? id("country") : undefined} type="radio" name={`${uid}-country`} checked={data.country === c.key} onChange={() => set("country", c.key)}>
                                    {c.key === "other" ? t(hire.countryOther) : t(c.label)}
                                  </ChoiceChip>
                                ))}
                              </div>
                              {errors.country && <p id={`${id("country")}-err`} className="mt-1.5 text-xs font-medium text-red-700">{t(errors.country)}</p>}
                            </fieldset>
                            <div className="grid gap-5 sm:grid-cols-2">
                              <Field id={id("email")} label={t(hire.email)} error={err("email")}>
                                <input id={id("email")} type="email" dir="ltr" value={data.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" maxLength={200} aria-invalid={!!errors.email} aria-describedby={errors.email ? `${id("email")}-err` : undefined} className={`${inputCls} text-start rtl:text-right`} />
                              </Field>
                              <Field id={id("phone")} label={t(hire.phone)} error={err("phone")} bare>
                                <div dir="ltr" className={`flex min-h-[56px] items-stretch overflow-hidden rounded-xl border bg-white transition-[border-color,box-shadow] duration-300 focus-within:border-navy focus-within:shadow-[0_0_0_3px_rgba(201,151,43,0.28)] ${errors.phone ? "border-red-600" : "border-slate-300"}`}>
                                  <label htmlFor={`${uid}-code`} className="sr-only">{t(hire.code)}</label>
                                  <select id={`${uid}-code`} value={data.code} onChange={(e) => set("code", e.target.value)} className="tnum cursor-pointer border-e border-line bg-surface px-2.5 text-sm font-semibold text-navy outline-none">
                                    {CODES.map((c) => <option key={c.code} value={c.code}>{c.flag} {c.code}</option>)}
                                  </select>
                                  <input id={id("phone")} type="tel" inputMode="tel" value={data.phone} onChange={(e) => set("phone", e.target.value)} autoComplete="tel-national" placeholder="9X XXX XXXX" maxLength={20} aria-invalid={!!errors.phone} aria-describedby={errors.phone ? `${id("phone")}-err` : undefined} className="tnum min-w-0 flex-1 bg-transparent px-3 text-[0.9375rem] font-medium text-ink outline-none placeholder:font-normal placeholder:text-slate-400" />
                                </div>
                              </Field>
                            </div>
                            {errors.email !== hire.contactHint && <p className="-mt-2 text-xs text-slate-500">{t(hire.contactHint)}</p>}
                            <label className={`group flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors duration-300 ${errors.consent ? "border-red-600 bg-red-50/50" : data.consent ? "border-gold/60 bg-[#FFFBF0]" : "border-line bg-surface hover:border-slate-300"}`}>
                              <input id={id("consent")} type="checkbox" checked={data.consent} onChange={(e) => set("consent", e.target.checked)} aria-invalid={!!errors.consent} aria-describedby={errors.consent ? `${id("consent")}-err` : undefined} className="peer sr-only" />
                              <span aria-hidden className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors duration-200 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold ${data.consent ? "border-navy bg-navy text-gold-300" : "border-slate-400 bg-white"}`}>
                                {data.consent && <Check size={13} strokeWidth={3} />}
                              </span>
                              <span className="text-sm leading-snug text-ink">
                                {t(hire.consent)}
                                {errors.consent && <span id={`${id("consent")}-err`} className="mt-1 block text-xs font-medium text-red-700">{t(errors.consent)}</span>}
                              </span>
                            </label>
                          </>
                        )}
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  {/* footer */}
                  <div className="border-t border-line bg-white/90 px-5 py-4 backdrop-blur-sm sm:px-8">
                    {failed && <p role="alert" className="mb-3 text-sm font-medium text-red-700">{t(hire.failed)}</p>}
                    <div className="flex items-center justify-between gap-3">
                      {step > 0 ? (
                        <button type="button" onClick={() => go((step - 1) as Step)} className="btn btn-ghost btn-press min-h-[48px] rounded-xl">
                          <ArrowLeft size={16} strokeWidth={2} aria-hidden />{t(hire.back)}
                        </button>
                      ) : <span />}
                      <button type="submit" disabled={phase === "sending"} className="btn btn-gold btn-press min-h-[52px] rounded-xl disabled:opacity-70">
                        {phase === "sending" ? (
                          <><Loader2 size={17} strokeWidth={2} aria-hidden className="animate-spin" />{t(hire.sending)}</>
                        ) : (
                          <>{step < 2 ? t(hire.next) : t(hire.submit)} <span className="btn-badge" aria-hidden><ArrowRight size={16} strokeWidth={2} /></span></>
                        )}
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

/* ───────── pieces ───────── */

const inputCls =
  "min-h-[56px] w-full rounded-xl border border-slate-300 bg-white px-3.5 text-[0.9375rem] font-medium text-ink outline-none transition-[border-color,box-shadow] duration-300 placeholder:font-normal placeholder:text-slate-400 hover:border-slate-400 focus:border-navy focus:shadow-[0_0_0_3px_rgba(201,151,43,0.28)] aria-[invalid=true]:border-red-600";
const legendCls = "block text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-slate-600";

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: ReactNode; bare?: boolean }) {
  return (
    <div>
      <label htmlFor={id} className={legendCls}>{label}</label>
      <div className="mt-2">{children}</div>
      {error && <p id={`${id}-err`} className="mt-1.5 text-xs font-medium text-red-700">{error}</p>}
    </div>
  );
}

function ChoiceChip({ type, name, checked, onChange, children, id }: { type: "radio" | "checkbox"; name?: string; checked: boolean; onChange: () => void; children: ReactNode; id?: string }) {
  return (
    <label className={`relative inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border px-4 text-sm font-medium transition-[background-color,border-color,color,box-shadow] duration-300 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold ${
      checked ? "border-navy bg-navy text-white shadow-[0_8px_18px_-12px_rgba(15,36,68,0.8)]" : "border-line bg-white text-navy hover:border-gold/60"
    }`}>
      <input id={id} type={type} name={name} checked={checked} onChange={onChange} onClick={(e) => { if (type === "radio" && checked) { e.preventDefault(); onChange(); } }} className="sr-only" />
      <AnimatePresence initial={false}>
        {checked && (
          <motion.span initial={{ width: 0, opacity: 0 }} animate={{ width: 15, opacity: 1 }} exit={{ width: 0, opacity: 0 }} className="inline-flex overflow-hidden text-gold-300">
            <Check size={15} strokeWidth={2.5} aria-hidden />
          </motion.span>
        )}
      </AnimatePresence>
      {children}
    </label>
  );
}

function Success({ result, copied, onCopy, onAnother, onDone }: { result: { reference: string; demo: boolean }; copied: boolean; onCopy: () => void; onAnother: () => void; onDone: () => void }) {
  const { t } = useLang();
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center sm:px-10">
      <motion.span
        initial={{ scale: 0, rotate: -20 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 18, delay: 0.1 }}
        className="flex h-20 w-20 items-center justify-center rounded-full bg-[linear-gradient(135deg,#b07f22,#c9972b_45%,#e6bd62)] text-navy shadow-[0_18px_40px_-16px_rgba(201,151,43,0.9),inset_0_1px_0_rgba(255,255,255,0.4)]"
      >
        <BadgeCheck size={38} strokeWidth={1.75} aria-hidden />
      </motion.span>
      <p role="status" className="mt-7 max-w-[44ch] text-[0.9375rem] leading-relaxed text-slate-600">{t(hire.successText)}</p>
      <div className="mt-5 flex items-center gap-1 rounded-2xl border border-gold/50 bg-[#FFFBF0] py-1.5 pe-1.5 ps-5">
        <span className="tnum ltr font-display text-xl font-bold tracking-[0.08em] text-navy">{result.reference}</span>
        <button type="button" onClick={onCopy} aria-label={t(copied ? hire.copied : hire.copy)} className="tx inline-flex h-11 w-11 items-center justify-center rounded-xl text-slate-500 hover:bg-gold/15 hover:text-navy">
          {copied ? <Check size={17} strokeWidth={2.25} className="text-gold-600" aria-hidden /> : <Copy size={16} strokeWidth={1.75} aria-hidden />}
        </button>
      </div>
      {result.demo && <p className="mt-3 text-xs font-medium text-slate-500">{t(hire.demoNote)}</p>}
      <div className="mt-9 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={onDone} className="btn btn-navy btn-press min-h-[52px] rounded-xl">{t(hire.done)}</button>
        <button type="button" onClick={onAnother} className="btn btn-ghost btn-press min-h-[52px] rounded-xl">{t(hire.another)}</button>
      </div>
    </div>
  );
}
