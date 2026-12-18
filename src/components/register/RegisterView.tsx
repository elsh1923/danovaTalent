"use client";

import { useId, useRef, useState, type DragEvent, type FormEvent } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight, BadgeCheck, BriefcaseBusiness, Copy, FileText, Loader2, Mail, ShieldCheck, Upload, UserRound, X,
} from "lucide-react";
import type { L } from "@/data/homepage";
import { apply as applyCopy, job as jobCopy } from "@/data/apply";
import { hire } from "@/data/hire";
import { registerCopy as copy } from "@/data/register";
import { destinations, industries } from "@/data/sections";
import { EASE } from "@/lib/motion";
import { useLang } from "../LanguageProvider";
import { SiteFooter, SiteHeader } from "../site/SiteHeader";
import { TibebBand } from "../craft/Tibeb";
import { CODES, ChoiceChip, EMAIL, Field, inputCls, joinPhone, legendCls } from "../form/fields";

const LANGS: { key: string; label: L }[] = [
  { key: "Amharic", label: hire.langAmharic },
  { key: "Afaan Oromo", label: hire.langOromo },
  { key: "English", label: hire.langEnglish },
  { key: "Arabic", label: hire.langArabic },
];
const EXPERIENCE: { key: string; label: L }[] = [
  { key: "lt1", label: applyCopy.expLt1 },
  { key: "1to2", label: applyCopy.exp1to2 },
  { key: "3to5", label: applyCopy.exp3to5 },
  { key: "6plus", label: applyCopy.exp6plus },
];
const PASSPORT: { key: string; label: L }[] = [
  { key: "yes", label: applyCopy.passYes },
  { key: "in_progress", label: applyCopy.passInProgress },
  { key: "no", label: applyCopy.passNo },
];
const DESTINATIONS = destinations.filter((d) => d.key !== "all");
const CV_TYPES = ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
const MAX_CV = 5 * 1024 * 1024;

type Errors = Partial<Record<"name" | "phone" | "email" | "cv" | "consent" | "form", L>>;
type Result = { reference: string; cvAttached: boolean; demo: boolean };

export function RegisterView({
  userEmail,
  signedIn,
  initialSector = "",
  initialDestination = "",
}: {
  userEmail: string | null;
  signedIn: boolean;
  initialSector?: string;
  initialDestination?: string;
}) {
  const { t, lang } = useLang();
  const uid = useId();
  const id = (k: string) => `${uid}-${k}`;
  const fileInput = useRef<HTMLInputElement>(null);

  const [name, setName] = useState("");
  const [code, setCode] = useState("+251");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState(userEmail ?? "");
  const [place, setPlace] = useState("");
  const [sector, setSector] = useState(industries.items.some((i) => i.key === initialSector) ? initialSector : "");
  const [destination, setDestination] = useState(DESTINATIONS.some((d) => d.key === initialDestination) ? initialDestination : "");
  const [desiredRole, setDesiredRole] = useState("");
  const [experience, setExperience] = useState("");
  const [passport, setPassport] = useState("");
  const [languages, setLanguages] = useState<string[]>([]);
  const [summary, setSummary] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [consent, setConsent] = useState(false);
  const [drag, setDrag] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [copied, setCopied] = useState(false);

  const signInHref = `/account/sign-in?next=${encodeURIComponent("/register")}`;
  const clear = (k: keyof Errors) => errors[k] && setErrors((e) => ({ ...e, [k]: undefined, form: undefined }));
  const err = (k: keyof Errors) => ({ "aria-invalid": errors[k] ? true : undefined, "aria-describedby": errors[k] ? `${id(k)}-err` : undefined });

  function pick(f: File | undefined | null) {
    if (!f) return;
    if (!CV_TYPES.includes(f.type)) return setErrors((e) => ({ ...e, cv: applyCopy.badFile }));
    if (f.size > MAX_CV) return setErrors((e) => ({ ...e, cv: applyCopy.bigFile }));
    setErrors((e) => ({ ...e, cv: undefined }));
    setFile(f);
  }
  function onDrop(e: DragEvent<HTMLLabelElement>) {
    e.preventDefault();
    setDrag(false);
    pick(e.dataTransfer.files?.[0]);
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    const full = joinPhone(code, phone);
    const next: Errors = {};
    if (name.trim().length < 2) next.name = applyCopy.required;
    if (!phone.trim()) next.phone = applyCopy.required;
    else if (!/^\+?[0-9]{9,15}$/.test(full)) next.phone = applyCopy.badPhone;
    if (email.trim() && !EMAIL.test(email.trim())) next.email = applyCopy.badEmail;
    if (!consent) next.consent = applyCopy.needConsent;
    setErrors(next);
    const first = (["name", "phone", "email", "consent"] as const).find((k) => next[k]);
    if (first) {
      document.getElementById(id(first))?.focus();
      return;
    }

    const body = new FormData();
    body.set("full_name", name.trim());
    body.set("phone", full);
    body.set("email", email.trim());
    body.set("current_location", place.trim());
    body.set("preferred_industry", sector);
    body.set("preferred_destination", destination);
    body.set("desired_role", desiredRole.trim());
    body.set("experience", experience);
    body.set("passport", passport);
    body.set("languages", languages.join(", "));
    body.set("summary", summary.trim());
    body.set("consent", String(consent));
    body.set("locale", lang);
    if (file) body.set("cv", file);

    setSending(true);
    try {
      const res = await fetch("/api/register", { method: "POST", body });
      const data = (await res.json().catch(() => ({}))) as Partial<Result> & { ok?: boolean; error?: string };
      if (res.ok && data.ok && data.reference) {
        setResult({ reference: data.reference, cvAttached: !!data.cvAttached, demo: !!data.demo });
        requestAnimationFrame(() => document.getElementById(id("done"))?.focus());
      } else {
        const map: Record<string, L> = { duplicate: copy.duplicate, file: applyCopy.badFile, consent: applyCopy.needConsent };
        setErrors({ form: map[data.error ?? ""] ?? applyCopy.failed });
      }
    } catch {
      setErrors({ form: applyCopy.failed });
    } finally {
      setSending(false);
    }
  }

  function reset() {
    setResult(null);
    setName("");
    setPhone("");
    setPlace("");
    setDesiredRole("");
    setExperience("");
    setPassport("");
    setLanguages([]);
    setSummary("");
    setFile(null);
    setConsent(false);
    setErrors({});
    setCopied(false);
  }

  return (
    <>
      <SiteHeader signedIn={signedIn} />
      <main id="main" className="paper bg-surface">
        <section className="paper-navy on-navy relative overflow-hidden bg-navy text-white">
          <div aria-hidden className="pointer-events-none absolute -end-40 -top-48 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(230,185,84,0.16),transparent_65%)]" />
          <div className="relative mx-auto max-w-[1200px] px-5 pb-28 pt-12 md:px-8 md:pb-32 md:pt-16">
            <p className="eyebrow !text-gold-300">{t(copy.eyebrow)}</p>
            <TibebBand units={5} scale={0.55} tone="dark" stagger={70} className="mt-3" />
            <h1 className="mt-5 max-w-3xl font-display text-4xl font-bold leading-[1.08] !text-white md:text-5xl">{t(copy.title)}</h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-200 md:text-lg">{t(copy.lead)}</p>
            <p className="mt-5 inline-flex items-center gap-2 text-sm text-slate-300">
              <ShieldCheck size={17} aria-hidden className="text-gold-300" /> {t(jobCopy.trust)}
            </p>
          </div>
        </section>

        <div className="relative mx-auto -mt-16 grid max-w-[1200px] gap-8 px-5 pb-20 md:px-8 lg:grid-cols-[1fr_380px] lg:items-start">
          <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-[0_30px_70px_-40px_rgba(15,36,68,0.55)]">
            <AnimatePresence mode="wait" initial={false}>
              {result ? (
                <motion.div key="done" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE }} className="p-6 text-center md:p-10">
                  <motion.span initial={{ scale: 0.6, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 260, damping: 16 }}
                    className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[linear-gradient(135deg,#e6b954,#c9972b)] text-navy shadow-[0_14px_30px_-12px_rgba(201,151,43,0.9)]">
                    <BadgeCheck size={30} strokeWidth={1.75} aria-hidden />
                  </motion.span>
                  <h2 id={id("done")} tabIndex={-1} className="mt-5 text-2xl font-bold outline-none">{t(copy.doneTitle)}</h2>
                  <p className="mx-auto mt-2 max-w-md text-slate-600">{t(copy.doneBody)}</p>
                  <p className="mt-6 text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">{t(applyCopy.reference)}</p>
                  <button type="button" onClick={() => { navigator.clipboard?.writeText(result.reference); setCopied(true); setTimeout(() => setCopied(false), 1800); }}
                    className="mt-2 inline-flex min-h-12 items-center gap-3 rounded-xl border border-gold/50 bg-gold/10 px-5 font-mono text-lg font-bold tracking-wider text-navy ltr">
                    {result.reference} <Copy size={16} aria-hidden className="text-slate-500" />
                    <span className="sr-only">{t(applyCopy.copy)}</span>
                  </button>
                  <p role="status" className="mt-1 h-5 text-xs text-emerald-700">{copied ? t(applyCopy.copied) : ""}</p>
                  {result.demo && <p className="mt-2 text-xs font-medium text-slate-500">{t(copy.demoNote)}</p>}
                  {!result.cvAttached && <p className="mt-3 rounded-xl border border-gold/40 bg-gold/10 p-3 text-sm text-slate-700">{t(applyCopy.cvFailed)}</p>}
                  <div className="mt-7 flex flex-wrap justify-center gap-3">
                    <Link href="/#industries" className="btn btn-navy btn-press">
                      {t(copy.browseOpenings)} <span className="btn-badge" aria-hidden><ArrowRight size={16} strokeWidth={2} className="rtl:-scale-x-100" /></span>
                    </Link>
                    <button type="button" onClick={reset} className="btn btn-ghost btn-press rounded-xl">{t(copy.registerAnother)}</button>
                  </div>
                </motion.div>
              ) : (
                <motion.form key="form" exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }} onSubmit={submit} noValidate>
                  <div className="border-b border-line p-6 md:px-8">
                    <h2 className="text-xl font-bold">{t(copy.formTitle)}</h2>
                    <p className="mt-1 text-sm text-slate-600">{t(copy.formLead)}</p>

                    {userEmail ? (
                      <p className="mt-4 flex items-center gap-2.5 rounded-xl bg-surface px-3.5 py-2.5 text-sm text-slate-700">
                        <UserRound size={16} aria-hidden className="shrink-0 text-gold-600" />
                        <span className="min-w-0 truncate">{t(applyCopy.signedInAs)} <strong className="ltr text-navy">{userEmail}</strong></span>
                      </p>
                    ) : (
                      <div className="mt-4 rounded-xl border border-navy/15 bg-navy/[0.04] p-4">
                        <p className="text-sm font-medium text-ink">{t(copy.signInPrompt)}</p>
                        <Link href={signInHref} className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-[10px] bg-navy px-4 text-sm font-semibold text-white transition-colors hover:bg-navy-900">
                          <Mail size={16} aria-hidden className="text-gold-300" /> {t(applyCopy.signInButton)}
                        </Link>
                        <p className="mt-3 text-xs text-slate-500">{t(applyCopy.orGuest)}</p>
                      </div>
                    )}
                  </div>

                  <div className="grid gap-6 p-6 md:px-8">
                    <div className="grid gap-6 sm:grid-cols-2">
                      <Field id={id("name")} label={t(applyCopy.fullName)} error={errors.name && t(errors.name)}>
                        <input id={id("name")} value={name} onChange={(e) => { setName(e.target.value); clear("name"); }} autoComplete="name" className={inputCls} {...err("name")} />
                      </Field>

                      <Field id={id("phone")} label={t(applyCopy.phone)} error={errors.phone && t(errors.phone)}>
                        <div dir="ltr" className="flex">
                          <label htmlFor={id("code")} className="sr-only">{t(hire.code)}</label>
                          <select id={id("code")} value={code} onChange={(e) => setCode(e.target.value)} className={`${inputCls} w-[112px] shrink-0 rounded-e-none border-e-0 pe-2 text-sm`}>
                            {CODES.map((c) => <option key={c.code} value={c.code}>{c.flag} {c.code}</option>)}
                          </select>
                          <input id={id("phone")} type="tel" inputMode="tel" autoComplete="tel-national" placeholder="9X XXX XXXX" value={phone}
                            onChange={(e) => { setPhone(e.target.value); clear("phone"); }} className={`${inputCls} rounded-s-none tabular-nums`} {...err("phone")} />
                        </div>
                      </Field>
                    </div>

                    <div className="grid gap-6 sm:grid-cols-2">
                      <Field id={id("email")} label={t(applyCopy.email)} error={errors.email && t(errors.email)}>
                        <input id={id("email")} type="email" dir="ltr" autoComplete="email" value={email} readOnly={!!userEmail}
                          onChange={(e) => { setEmail(e.target.value); clear("email"); }} className={`${inputCls} read-only:bg-surface read-only:text-slate-600`} {...err("email")} />
                      </Field>

                      <Field id={id("place")} label={t(applyCopy.location)}>
                        <input id={id("place")} value={place} onChange={(e) => setPlace(e.target.value)} placeholder={t(applyCopy.locationPh)} autoComplete="address-level2" className={inputCls} />
                      </Field>
                    </div>

                    <fieldset>
                      <legend className={legendCls}>{t(copy.sector)}</legend>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {industries.items.map((o) => (
                          <ChoiceChip key={o.key} type="radio" name="sector" checked={sector === o.key} onChange={() => setSector((v) => (v === o.key ? "" : o.key))}>
                            {t(o.label)}
                          </ChoiceChip>
                        ))}
                      </div>
                    </fieldset>

                    <fieldset>
                      <legend className={legendCls}>{t(copy.destination)}</legend>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {DESTINATIONS.map((o) => (
                          <ChoiceChip key={o.key} type="radio" name="destination" checked={destination === o.key} onChange={() => setDestination((v) => (v === o.key ? "" : o.key))}>
                            {t(o.label)}
                          </ChoiceChip>
                        ))}
                      </div>
                    </fieldset>

                    <Field id={id("desiredRole")} label={t(copy.desiredRole)}>
                      <input id={id("desiredRole")} value={desiredRole} onChange={(e) => setDesiredRole(e.target.value)} placeholder={t(copy.desiredRolePh)} maxLength={160} className={inputCls} />
                    </Field>

                    <div className="grid gap-6 sm:grid-cols-2">
                      <fieldset>
                        <legend className={legendCls}>{t(applyCopy.experience)}</legend>
                        <div className="mt-2.5 flex flex-wrap gap-2">
                          {EXPERIENCE.map((o) => (
                            <ChoiceChip key={o.key} type="radio" name="experience" checked={experience === o.key} onChange={() => setExperience((v) => (v === o.key ? "" : o.key))}>
                              {t(o.label)}
                            </ChoiceChip>
                          ))}
                        </div>
                      </fieldset>

                      <fieldset>
                        <legend className={legendCls}>{t(applyCopy.passport)}</legend>
                        <div className="mt-2.5 flex flex-wrap gap-2">
                          {PASSPORT.map((o) => (
                            <ChoiceChip key={o.key} type="radio" name="passport" checked={passport === o.key} onChange={() => setPassport((v) => (v === o.key ? "" : o.key))}>
                              {t(o.label)}
                            </ChoiceChip>
                          ))}
                        </div>
                      </fieldset>
                    </div>

                    <fieldset>
                      <legend className={legendCls}>{t(applyCopy.languages)}</legend>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {LANGS.map((o) => (
                          <ChoiceChip key={o.key} type="checkbox" checked={languages.includes(o.key)}
                            onChange={() => setLanguages((l) => (l.includes(o.key) ? l.filter((x) => x !== o.key) : [...l, o.key]))}>
                            {t(o.label)}
                          </ChoiceChip>
                        ))}
                      </div>
                    </fieldset>

                    <div>
                      <p className={legendCls} id={id("cv-label")}>{t(applyCopy.cv)}</p>
                      {file ? (
                        <div className="mt-2 flex items-center gap-3 rounded-xl border border-navy/20 bg-navy/[0.04] p-3">
                          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-navy text-gold-300"><FileText size={18} aria-hidden /></span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold text-ink">{file.name}</span>
                            <span className="block text-xs text-slate-500 tabular-nums ltr">{(file.size / 1024 / 1024).toFixed(1)} MB</span>
                          </span>
                          <button type="button" onClick={() => { setFile(null); if (fileInput.current) fileInput.current.value = ""; }} aria-label={t(applyCopy.cvRemove)}
                            className="grid h-11 w-11 place-items-center rounded-lg text-slate-500 hover:bg-white hover:text-red-700"><X size={18} aria-hidden /></button>
                        </div>
                      ) : (
                        <label onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)} onDrop={onDrop}
                          className={`mt-2 flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed px-4 py-7 text-center transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold ${
                            drag ? "border-gold bg-gold/10" : errors.cv ? "border-red-400 bg-red-50/40" : "border-slate-300 bg-surface hover:border-gold/70"}`}>
                          <Upload size={22} strokeWidth={1.75} aria-hidden className="text-gold-600" />
                          <span className="text-sm font-semibold text-navy">{t(applyCopy.cvDrop)}</span>
                          <span className="text-xs text-slate-500">{t(applyCopy.cvHint)}</span>
                          <input ref={fileInput} type="file" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                            aria-labelledby={id("cv-label")} aria-describedby={errors.cv ? `${id("cv")}-err` : undefined} className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
                        </label>
                      )}
                      {errors.cv && <p id={`${id("cv")}-err`} className="mt-1.5 text-xs font-medium text-red-700">{t(errors.cv)}</p>}
                    </div>

                    <Field id={id("summary")} label={t(copy.summary)}>
                      <textarea id={id("summary")} value={summary} onChange={(e) => setSummary(e.target.value)} rows={3} maxLength={2000} className={`${inputCls} min-h-[96px] py-3`} />
                    </Field>

                    <div>
                      <label className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 text-sm transition-colors ${errors.consent ? "border-red-400 bg-red-50/40" : consent ? "border-gold/60 bg-gold/10" : "border-line bg-white"}`}>
                        <input id={id("consent")} type="checkbox" checked={consent} onChange={(e) => { setConsent(e.target.checked); clear("consent"); }}
                          className="mt-0.5 h-5 w-5 shrink-0 accent-navy" {...err("consent")} />
                        <span className="text-slate-700">{t(copy.consent)}</span>
                      </label>
                      {errors.consent && <p id={`${id("consent")}-err`} className="mt-1.5 text-xs font-medium text-red-700">{t(errors.consent)}</p>}
                    </div>

                    {errors.form && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{t(errors.form)}</p>}

                    <button type="submit" disabled={sending} className="btn btn-gold btn-press min-h-[56px] w-full disabled:opacity-70">
                      {sending ? <><Loader2 size={18} className="animate-spin" aria-hidden /> {t(applyCopy.sending)}</> : <>{t(copy.submit)} <span className="btn-badge" aria-hidden><ArrowRight size={16} strokeWidth={2} className="rtl:-scale-x-100" /></span></>}
                    </button>
                    <p className="flex items-start gap-2 text-xs text-slate-500"><ShieldCheck size={15} aria-hidden className="mt-px shrink-0 text-gold-600" /> {t(applyCopy.privacy)}</p>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>

          <aside className="grid gap-6 lg:sticky lg:top-24">
            <section aria-labelledby="how" className="rounded-2xl border border-line bg-white p-6 shadow-[0_24px_60px_-32px_rgba(15,36,68,0.35)]">
              <h2 id="how" className="text-lg font-bold">{t(copy.howTitle)}</h2>
              <ol className="mt-5 grid gap-4">
                {[copy.how1, copy.how2, copy.how3].map((s, i) => (
                  <li key={s.en} className="flex gap-3.5">
                    <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-navy font-display text-xs font-bold text-gold-300 tabular-nums">{i + 1}</span>
                    <p className="pt-1 text-sm leading-relaxed text-slate-700">{t(s)}</p>
                  </li>
                ))}
              </ol>
            </section>

            <section className="rounded-2xl border border-line bg-white p-6">
              <BriefcaseBusiness size={22} strokeWidth={1.75} aria-hidden className="text-gold-600" />
              <h2 className="mt-3 text-lg font-bold">{t(copy.openRolesCardTitle)}</h2>
              <p className="mt-1.5 text-sm text-slate-600">{t(copy.openRolesCardBody)}</p>
              <Link href="/#industries" className="btn btn-navy btn-press mt-5 w-full">
                {t(copy.browseOpenings)} <span className="btn-badge" aria-hidden><ArrowRight size={16} strokeWidth={2} className="rtl:-scale-x-100" /></span>
              </Link>
            </section>

            <section className="rounded-2xl border border-line bg-white p-6">
              <h2 className="text-base font-bold">{t(copy.accountCardTitle)}</h2>
              <p className="mt-1.5 text-sm text-slate-600">{t(copy.accountCardBody)}</p>
              <Link href={signedIn ? "/account" : "/account/sign-in"} className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-navy hover:underline">
                {signedIn ? t(jobCopy.myApplications) : t(jobCopy.signIn)} <ArrowRight size={15} aria-hidden className="rtl:-scale-x-100" />
              </Link>
            </section>
          </aside>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
