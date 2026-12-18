"use client";

import { useActionState, useState } from "react";
import { CheckCircle2, ExternalLink, FileText, Globe2, Loader2, MapPin } from "lucide-react";
import { saveVacancy, type FormState } from "@/app/staff/actions";
import { DESTINATION_OPTIONS, INDUSTRY_OPTIONS, destinationLabel, industryLabel } from "@/lib/staff-shared";
import { Card, staffInput, staffLabel } from "./ui";

const KEYS = [
  "title_en", "title_am", "title_ar", "industry", "destination",
  "location_en", "location_am", "location_ar", "contract_en", "contract_am", "contract_ar",
  "description", "apply_url", "closes_on", "status",
] as const;
type Key = (typeof KEYS)[number];
export type VacancyDraft = Partial<Record<Key, string | null | undefined>>;

const LANGS = [
  { code: "en", label: "English", optional: false },
  { code: "am", label: "Amharic · አማርኛ", optional: false },
  { code: "ar", label: "Arabic · العربية", optional: true },
] as const;

export function VacancyForm({
  id, draft, source, saved,
}: {
  id?: string;
  draft: VacancyDraft;
  source?: { id: string; ref: string; company: string };
  saved?: string;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveVacancy, undefined);
  // Controlled values: keep what staff typed when the server returns an error
  const [v, setV] = useState<Record<Key, string>>(() => Object.fromEntries(KEYS.map((k) => [k, draft[k] ?? ""])) as Record<Key, string>);
  const [preview, setPreview] = useState<"en" | "am" | "ar">("en");
  const set = (k: Key) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setV((s) => ({ ...s, [k]: e.target.value }));
  const err = (k: Key) => state?.fields?.[k];
  const status = v.status || "draft";
  const live = status === "published";

  const field = (k: Key, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => ({
    id: k, name: k, value: v[k], onChange: set(k),
    "aria-invalid": err(k) ? true : undefined,
    "aria-describedby": err(k) ? `${k}-err` : undefined,
    className: staffInput,
    ...extra,
  });
  const errMsg = (k: Key) => (err(k) ? <p id={`${k}-err`} className="mt-1.5 text-xs font-medium text-red-700">{err(k)}</p> : null);

  const trio = ({ base, legend, hint, placeholder }: { base: "title" | "location" | "contract"; legend: string; hint?: string; placeholder: string }) => (
    <fieldset>
      <legend className="text-base font-semibold text-ink">{legend}</legend>
      {hint && <p className="mt-0.5 text-sm text-slate-500">{hint}</p>}
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        {LANGS.map((l) => {
          const k = `${base}_${l.code}` as Key;
          return (
            <div key={k}>
              <label htmlFor={k} className={staffLabel}>{l.label}{l.optional && <span className="ms-1 font-normal normal-case tracking-normal text-slate-400">(optional)</span>}</label>
              <input {...field(k, { lang: l.code, dir: l.code === "ar" ? "rtl" : "ltr", placeholder: l.code === "en" ? placeholder : undefined, maxLength: base === "title" ? 160 : 120 })} />
              {errMsg(k)}
            </div>
          );
        })}
      </div>
    </fieldset>
  );

  const pv = (base: "title" | "location" | "contract") => v[`${base}_${preview}` as Key] || v[`${base}_en` as Key] || "—";

  return (
    <form action={action} noValidate className="mt-8 grid gap-6 lg:grid-cols-[1fr_340px] lg:items-start">
      {id && <input type="hidden" name="id" value={id} />}
      {source && <input type="hidden" name="source_request_id" value={source.id} />}
      <input type="hidden" name="status" value={status} />

      <div className="grid gap-6">
        {saved && !state && (
          <p role="status" className={`flex items-start gap-3 rounded-2xl border p-4 text-sm ${saved === "published" ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-line bg-white text-slate-700"}`}>
            <CheckCircle2 size={18} aria-hidden className={`mt-0.5 shrink-0 ${saved === "published" ? "text-emerald-700" : "text-slate-500"}`} />
            <span>
              {saved === "published" ? <>Published. It&apos;s now listed under Find Jobs on the website. </> : saved === "closed" ? "Saved as closed. It's no longer on the website. " : "Saved as a draft. It isn't visible on the website yet. "}
              {saved === "published" && <a href="/#industries" target="_blank" rel="noopener" className="inline-flex items-center gap-1 font-semibold underline underline-offset-2">See it live <ExternalLink size={13} aria-hidden /></a>}
            </span>
          </p>
        )}
        {source && (
          <p className="rounded-2xl border border-gold/40 bg-gold/10 p-4 text-sm text-slate-800">
            Drafted from employer request <strong className="ltr font-mono">{source.ref}</strong> ({source.company}). Only the role details were copied; the company name and contact details are not shown on the website.
          </p>
        )}

        <Card className="grid gap-8 p-6 md:p-8">
          {trio({ base: "title", legend: "Job title", placeholder: "e.g. Hotel housekeeping attendant" })}

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="industry" className={staffLabel}>Sector</label>
              <select {...(field("industry") as object)} className={staffInput}>
                <option value="">Choose a sector…</option>
                {INDUSTRY_OPTIONS.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}
              </select>
              {errMsg("industry")}
            </div>
            <div>
              <label htmlFor="destination" className={staffLabel}>Destination</label>
              <select {...(field("destination") as object)} className={staffInput}>
                <option value="">Choose a destination…</option>
                {DESTINATION_OPTIONS.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}
              </select>
              {errMsg("destination")}
            </div>
          </div>

          {trio({ base: "location", legend: "Location", hint: "City and country, as candidates should read it.", placeholder: "e.g. Dubai, UAE" })}
          {trio({ base: "contract", legend: "Contract", hint: "Length and type of contract.", placeholder: "e.g. 2-year contract" })}
        </Card>

        <Card className="grid gap-5 p-6 md:p-8">
          <div>
            <label htmlFor="description" className={staffLabel}>Requirements and details <span className="font-normal normal-case tracking-normal text-slate-400">(shown on the job page)</span></label>
            <textarea id="description" name="description" value={v.description} onChange={set("description")} rows={6} maxLength={4000} className={`${staffInput} min-h-[140px] py-3`} placeholder="Requirements, salary range, accommodation, interview dates…" />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="closes_on" className={staffLabel}>Closing date <span className="font-normal normal-case tracking-normal text-slate-400">(optional)</span></label>
              <input {...field("closes_on", { type: "date" })} />
              <p className="mt-1.5 text-xs text-slate-500">Hidden from the website after this day.</p>
            </div>
            <div>
              <label htmlFor="apply_url" className={staffLabel}>Apply link <span className="font-normal normal-case tracking-normal text-slate-400">(optional)</span></label>
              <input {...field("apply_url", { type: "text", inputMode: "url", placeholder: "Leave empty to use Danova's application form", dir: "ltr" })} />
              {errMsg("apply_url")}
            </div>
          </div>
        </Card>
      </div>

      <div className="grid gap-6 lg:sticky lg:top-8">
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Website preview</p>
            <div role="group" aria-label="Preview language" className="flex rounded-lg bg-slate-100 p-0.5">
              {(["en", "am", "ar"] as const).map((c) => (
                <button key={c} type="button" onClick={() => setPreview(c)} aria-pressed={preview === c}
                  className={`min-h-9 min-w-10 rounded-md px-2 text-xs font-semibold uppercase ${preview === c ? "bg-white text-navy shadow-sm" : "text-slate-500 hover:text-navy"}`}>{c}</button>
              ))}
            </div>
          </div>
          <div dir={preview === "ar" ? "rtl" : "ltr"} lang={preview} className="p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-gold-600">{industryLabel(v.industry || null)}</p>
            <p className="mt-1.5 text-lg font-bold leading-snug text-navy">{pv("title")}</p>
            <p className="mt-3 flex items-center gap-2 text-sm text-slate-600"><MapPin size={15} aria-hidden className="shrink-0 text-slate-400" /> {pv("location")}</p>
            <p className="mt-1.5 flex items-center gap-2 text-sm text-slate-600"><FileText size={15} aria-hidden className="shrink-0 text-slate-400" /> {pv("contract")}</p>
            <p className="mt-1.5 flex items-center gap-2 text-sm text-slate-600"><Globe2 size={15} aria-hidden className="shrink-0 text-slate-400" /> {destinationLabel(v.destination || null)}</p>
          </div>
        </Card>

        <Card className="grid gap-3 p-5">
          {state?.error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{state.error}</p>}
          <p className="text-sm text-slate-600">
            {live ? "This vacancy is live on the website." : "Publishing shows it under Find Jobs, in its sector."}
          </p>
          {live ? (
            <>
              <button type="submit" name="intent" value="save" disabled={pending} className="btn btn-navy btn-press min-h-12 w-full rounded-xl disabled:opacity-70">
                {pending && <Loader2 size={16} className="animate-spin" aria-hidden />} Save changes
              </button>
              <button type="submit" name="intent" value="draft" disabled={pending} className="min-h-11 w-full rounded-xl border border-line bg-white text-sm font-medium text-slate-700 hover:border-slate-300 disabled:opacity-70">
                Unpublish (back to draft)
              </button>
            </>
          ) : (
            <>
              <button type="submit" name="intent" value="publish" disabled={pending} className="btn btn-gold btn-press min-h-12 w-full rounded-xl disabled:opacity-70">
                {pending && <Loader2 size={16} className="animate-spin" aria-hidden />} Publish
              </button>
              <button type="submit" name="intent" value="draft" disabled={pending} className="min-h-11 w-full rounded-xl border border-line bg-white text-sm font-medium text-slate-700 hover:border-slate-300 disabled:opacity-70">
                Save as draft
              </button>
            </>
          )}
          {id && status !== "closed" && (
            <button type="submit" name="intent" value="close" disabled={pending} className="min-h-11 w-full rounded-xl text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-70">
              Close vacancy
            </button>
          )}
        </Card>
      </div>
    </form>
  );
}
