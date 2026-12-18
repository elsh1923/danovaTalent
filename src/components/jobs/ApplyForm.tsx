"use client";

import { useId, useRef, useState, type DragEvent, type FormEvent } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, BadgeCheck, Copy, ExternalLink, FileText, Loader2, Mail, ShieldCheck, Upload, UserRound, X } from "lucide-react";
import type { L } from "@/data/homepage";
import { APPLICATION_STATUS, apply as copy, job as jobCopy } from "@/data/apply";
import { hire } from "@/data/hire";
import { EASE } from "@/lib/motion";
import { useLang } from "../LanguageProvider";
import { CODES, ChoiceChip, EMAIL, Field, inputCls, joinPhone, legendCls } from "../form/fields";
import type { PublicJob } from "./JobView";

const LANGS: { key: string; label: L }[] = [
  { key: "Amharic", label: hire.langAmharic },
  { key: "Afaan Oromo", label: hire.langOromo },
  { key: "English", label: hire.langEnglish },
  { key: "Arabic", label: hire.langArabic },
];
const EXPERIENCE: { key: string; label: L }[] = [
  { key: "lt1", label: copy.expLt1 },
  { key: "1to2", label: copy.exp1to2 },
  { key: "3to5", label: copy.exp3to5 },
  { key: "6plus", label: copy.exp6plus },
];
const PASSPORT: { key: string; label: L }[] = [
  { key: "yes", label: copy.passYes },
  { key: "in_progress", label: copy.passInProgress },
  { key: "no", label: copy.passNo },
];
const CV_TYPES = ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
const MAX_CV = 5 * 1024 * 1024;

type Errors = Partial<Record<"name" | "phone" | "email" | "cv" | "consent" | "form", L>>;
type Result = { reference: string; cvAttached: boolean; tracked: boolean };

export function ApplyForm({ job, userEmail, existing }: { job: PublicJob; userEmail: string | null; existing: { reference: string; status: string } | null }) {
  const { t, lang } = useLang();
  const uid = useId();
  const id = (k: string) => `${uid}-${k}`;
  const fileInput = useRef<HTMLInputElement>(null);

  const [name, setName] = useState("");
  const [code, setCode] = useState("+251");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState(userEmail ?? "");
  const [place, setPlace] = useState("");
  const [experience, setExperience] = useState("");
  const [passport, setPassport] = useState("");
  const [languages, setLanguages] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [consent, setConsent] = useState(false);
  const [drag, setDrag] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [copied, setCopied] = useState(false);

  const next = `/jobs/${job.id}`;
  const signInHref = `/account/sign-in?next=${encodeURIComponent(next)}`;

  const clear = (k: keyof Errors) => errors[k] && setErrors((e) => ({ ...e, [k]: undefined, form: undefined }));
  const err = (k: keyof Errors) => ({ "aria-invalid": errors[k] ? true : undefined, "aria-describedby": errors[k] ? `${id(k)}-err` : undefined });

  function pick(f: File | undefined | null) {
    if (!f) return;
    if (!CV_TYPES.includes(f.type)) return setErrors((e) => ({ ...e, cv: copy.badFile }));
    if (f.size > MAX_CV) return setErrors((e) => ({ ...e, cv: copy.bigFile }));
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
    if (name.trim().length < 2) next.name = copy.required;
    if (!phone.trim()) next.phone = copy.required;
    else if (!/^\+?[0-9]{9,15}$/.test(full)) next.phone = copy.badPhone;
    if (email.trim() && !EMAIL.test(email.trim())) next.email = copy.badEmail;
    if (!consent) next.consent = copy.needConsent;
    setErrors(next);
    const first = (["name", "phone", "email", "consent"] as const).find((k) => next[k]);
    if (first) {
      document.getElementById(id(first))?.focus();
      return;
    }

    const body = new FormData();
    body.set("vacancy_id", job.id);
    body.set("full_name", name.trim());
    body.set("phone", full);
    body.set("email", email.trim());
    body.set("current_location", place.trim());
    body.set("experience", experience);
    body.set("passport", passport);
    body.set("languages", languages.join(", "));
    body.set("cover_note", note.trim());
    body.set("consent", String(consent));
    body.set("locale", lang);
    if (file) body.set("cv", file);

    setSending(true);
    try {
      const res = await fetch("/api/applications", { method: "POST", body });
      const data = (await res.json().catch(() => ({}))) as Partial<Result> & { ok?: boolean; error?: string };
      if (res.ok && data.ok && data.reference) {
        setResult({ reference: data.reference, cvAttached: !!data.cvAttached, tracked: !!data.tracked });
        requestAnimationFrame(() => document.getElementById(id("done"))?.focus());
      } else {
        const map: Record<string, L> = { duplicate: copy.duplicate, closed: copy.closedNow, file: copy.badFile, consent: copy.needConsent };
        setErrors({ form: map[data.error ?? ""] ?? copy.failed });
      }
    } catch {
      setErrors({ form: copy.failed });
    } finally {
      setSending(false);
    }
  }

  const card = "overflow-hidden rounded-2xl border border-line bg-white shadow-[0_30px_70px_-40px_rgba(15,36,68,0.55)]";

  // Signed in and already applied: show where it stands instead of a second form
  if (existing) {
    const status = APPLICATION_STATUS.find((s) => s.key === existing.status)?.label;
    return (
      <div className={`${card} p-6 md:p-8`}>
        <BadgeCheck size={32} strokeWidth={1.5} aria-hidden className="text-gold-600" />
        <h2 className="mt-4 text-xl font-bold">{t(copy.alreadyApplied)}</h2>
        <p className="mt-2 text-sm text-slate-600"><span className="ltr font-mono font-semibold text-navy">{existing.reference}</span>{status && <> · {t(status)}</>}</p>
        <Link href="/account" className="btn btn-navy btn-press mt-6">{t(copy.viewStatus)} <span className="btn-badge" aria-hidden><ArrowRight size={16} strokeWidth={2} className="rtl:-scale-x-100" /></span></Link>
      </div>
    );
  }

  if (job.applyUrl) {
    return (
      <div className={`${card} p-6 md:p-8`}>
        <h2 className="text-xl font-bold">{t(copy.title)}</h2>
        <a href={job.applyUrl} target="_blank" rel="noopener noreferrer" className="btn btn-gold btn-press mt-6 w-full">{t(jobCopy.external)} <ExternalLink size={16} aria-hidden /></a>
      </div>
    );
  }

  return (
    <div className={card}>
      <AnimatePresence mode="wait" initial={false}>
        {result ? (
          <motion.div key="done" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE }} className="p-6 text-center md:p-8">
            <motion.span initial={{ scale: 0.6, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 260, damping: 16 }}
              className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[linear-gradient(135deg,#e6b954,#c9972b)] text-navy shadow-[0_14px_30px_-12px_rgba(201,151,43,0.9)]">
              <BadgeCheck size={30} strokeWidth={1.75} aria-hidden />
            </motion.span>
            <h2 id={id("done")} tabIndex={-1} className="mt-5 text-2xl font-bold outline-none">{t(copy.doneTitle)}</h2>
            <p className="mt-2 text-slate-600">{t(copy.doneBody)}</p>
            <p className="mt-6 text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">{t(copy.reference)}</p>
            <button type="button" onClick={() => { navigator.clipboard?.writeText(result.reference); setCopied(true); setTimeout(() => setCopied(false), 1800); }}
              className="mt-2 inline-flex min-h-12 items-center gap-3 rounded-xl border border-gold/50 bg-gold/10 px-5 font-mono text-lg font-bold tracking-wider text-navy ltr">
              {result.reference} <Copy size={16} aria-hidden className="text-slate-500" />
              <span className="sr-only">{t(copy.copy)}</span>
            </button>
            <p role="status" className="mt-1 h-5 text-xs text-emerald-700">{copied ? t(copy.copied) : ""}</p>
            {!result.cvAttached && <p className="mt-3 rounded-xl border border-gold/40 bg-gold/10 p-3 text-sm text-slate-700">{t(copy.cvFailed)}</p>}
            <div className="mt-6 grid gap-3">
              {result.tracked
                ? <Link href="/account" className="btn btn-navy btn-press">{t(copy.trackSigned)} <span className="btn-badge" aria-hidden><ArrowRight size={16} strokeWidth={2} className="rtl:-scale-x-100" /></span></Link>
                : <p className="text-sm text-slate-600">{t(copy.trackGuest)}</p>}
              <Link href="/#industries" className="inline-flex min-h-11 items-center justify-center gap-2 text-sm font-semibold text-navy hover:underline">{t(copy.more)}</Link>
            </div>
          </motion.div>
        ) : (
          <motion.form key="form" exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }} onSubmit={submit} noValidate>
            <div className="border-b border-line p-6 md:px-8">
              <h2 className="text-xl font-bold">{t(copy.title)}</h2>
              <p className="mt-1 text-sm text-slate-600">{t(copy.lead)}</p>

              {userEmail ? (
                <p className="mt-4 flex items-center gap-2.5 rounded-xl bg-surface px-3.5 py-2.5 text-sm text-slate-700">
                  <UserRound size={16} aria-hidden className="shrink-0 text-gold-600" />
                  <span className="min-w-0 truncate">{t(copy.signedInAs)} <strong className="ltr text-navy">{userEmail}</strong></span>
                </p>
              ) : (
                <div className="mt-4 rounded-xl border border-navy/15 bg-navy/[0.04] p-4">
                  <p className="text-sm font-medium text-ink">{t(copy.signInPrompt)}</p>
                  <Link href={signInHref} className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-[10px] bg-navy px-4 text-sm font-semibold text-white transition-colors hover:bg-navy-900">
                    <Mail size={16} aria-hidden className="text-gold-300" /> {t(copy.signInButton)}
                  </Link>
                  <p className="mt-3 text-xs text-slate-500">{t(copy.orGuest)}</p>
                </div>
              )}
            </div>

            <div className="grid gap-6 p-6 md:px-8">
              <Field id={id("name")} label={t(copy.fullName)} error={errors.name && t(errors.name)}>
                <input id={id("name")} value={name} onChange={(e) => { setName(e.target.value); clear("name"); }} autoComplete="name" className={inputCls} {...err("name")} />
              </Field>

              <Field id={id("phone")} label={t(copy.phone)} error={errors.phone && t(errors.phone)}>
                <div dir="ltr" className="flex">
                  <label htmlFor={id("code")} className="sr-only">Country code</label>
                  <select id={id("code")} value={code} onChange={(e) => setCode(e.target.value)} className={`${inputCls} w-[112px] shrink-0 rounded-e-none border-e-0 pe-2 text-sm`}>
                    {CODES.map((c) => <option key={c.code} value={c.code}>{c.flag} {c.code}</option>)}
                  </select>
                  <input id={id("phone")} type="tel" inputMode="tel" autoComplete="tel-national" placeholder="9X XXX XXXX" value={phone}
                    onChange={(e) => { setPhone(e.target.value); clear("phone"); }} className={`${inputCls} rounded-s-none tabular-nums`} {...err("phone")} />
                </div>
              </Field>

              <Field id={id("email")} label={t(copy.email)} error={errors.email && t(errors.email)}>
                <input id={id("email")} type="email" dir="ltr" autoComplete="email" value={email} readOnly={!!userEmail}
                  onChange={(e) => { setEmail(e.target.value); clear("email"); }} className={`${inputCls} read-only:bg-surface read-only:text-slate-600`} {...err("email")} />
              </Field>

              <Field id={id("place")} label={t(copy.location)}>
                <input id={id("place")} value={place} onChange={(e) => setPlace(e.target.value)} placeholder={t(copy.locationPh)} autoComplete="address-level2" className={inputCls} />
              </Field>

              <fieldset>
                <legend className={legendCls}>{t(copy.experience)}</legend>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {EXPERIENCE.map((o) => <ChoiceChip key={o.key} type="radio" name="experience" checked={experience === o.key} onChange={() => setExperience((v) => (v === o.key ? "" : o.key))}>{t(o.label)}</ChoiceChip>)}
                </div>
              </fieldset>

              <fieldset>
                <legend className={legendCls}>{t(copy.passport)}</legend>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {PASSPORT.map((o) => <ChoiceChip key={o.key} type="radio" name="passport" checked={passport === o.key} onChange={() => setPassport((v) => (v === o.key ? "" : o.key))}>{t(o.label)}</ChoiceChip>)}
                </div>
              </fieldset>

              <fieldset>
                <legend className={legendCls}>{t(copy.languages)}</legend>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {LANGS.map((o) => (
                    <ChoiceChip key={o.key} type="checkbox" checked={languages.includes(o.key)}
                      onChange={() => setLanguages((l) => (l.includes(o.key) ? l.filter((x) => x !== o.key) : [...l, o.key]))}>{t(o.label)}</ChoiceChip>
                  ))}
                </div>
              </fieldset>

              <div>
                <p className={legendCls} id={id("cv-label")}>{t(copy.cv)}</p>
                {file ? (
                  <div className="mt-2 flex items-center gap-3 rounded-xl border border-navy/20 bg-navy/[0.04] p-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-navy text-gold-300"><FileText size={18} aria-hidden /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-ink">{file.name}</span>
                      <span className="block text-xs text-slate-500 tabular-nums ltr">{(file.size / 1024 / 1024).toFixed(1)} MB</span>
                    </span>
                    <button type="button" onClick={() => { setFile(null); if (fileInput.current) fileInput.current.value = ""; }} aria-label={t(copy.cvRemove)}
                      className="grid h-11 w-11 place-items-center rounded-lg text-slate-500 hover:bg-white hover:text-red-700"><X size={18} aria-hidden /></button>
                  </div>
                ) : (
                  <label onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)} onDrop={onDrop}
                    className={`mt-2 flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed px-4 py-6 text-center transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold ${
                      drag ? "border-gold bg-gold/10" : errors.cv ? "border-red-400 bg-red-50/40" : "border-slate-300 bg-surface hover:border-gold/70"}`}>
                    <Upload size={22} strokeWidth={1.75} aria-hidden className="text-gold-600" />
                    <span className="text-sm font-semibold text-navy">{t(copy.cvDrop)}</span>
                    <span className="text-xs text-slate-500">{t(copy.cvHint)}</span>
                    <input ref={fileInput} type="file" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                      aria-labelledby={id("cv-label")} aria-describedby={errors.cv ? `${id("cv")}-err` : undefined} className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
                  </label>
                )}
                {errors.cv && <p id={`${id("cv")}-err`} className="mt-1.5 text-xs font-medium text-red-700">{t(errors.cv)}</p>}
              </div>

              <Field id={id("note")} label={t(copy.note)}>
                <textarea id={id("note")} value={note} onChange={(e) => setNote(e.target.value)} rows={3} maxLength={2000} className={`${inputCls} min-h-[96px] py-3`} />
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
                {sending ? <><Loader2 size={18} className="animate-spin" aria-hidden /> {t(copy.sending)}</> : <>{t(copy.submit)} <span className="btn-badge" aria-hidden><ArrowRight size={16} strokeWidth={2} className="rtl:-scale-x-100" /></span></>}
              </button>
              <p className="flex items-start gap-2 text-xs text-slate-500"><ShieldCheck size={15} aria-hidden className="mt-px shrink-0 text-gold-600" /> {t(copy.privacy)}</p>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}

