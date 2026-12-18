"use client";

import Link from "next/link";
import { ArrowRight, BriefcaseBusiness, LogOut, Phone } from "lucide-react";
import type { L } from "@/data/homepage";
import { APPLICATION_STATUS, account, job } from "@/data/apply";
import { useLang } from "../LanguageProvider";
import { SiteFooter, SiteHeader } from "../site/SiteHeader";
import { signOutCandidate } from "@/app/account/actions";

export interface MyApplication { id: string; reference: string; title: L; jobHref: string | null; status: string; createdAt: string }

/** Pipeline steps shown as a progress track (not_selected is shown on its own). */
const TRACK = APPLICATION_STATUS.filter((s) => s.key !== "not_selected");

export function AccountView({ email, applications }: { email: string; applications: MyApplication[] }) {
  const { t, lang } = useLang();
  const date = (iso: string) =>
    new Intl.DateTimeFormat(lang === "am" ? "am-ET" : lang === "ar" ? "ar" : "en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Addis_Ababa" }).format(new Date(iso));

  return (
    <>
      <SiteHeader signedIn />
      <main id="main" className="paper min-h-[70dvh] bg-surface">
        <div className="mx-auto max-w-[880px] px-5 py-12 md:px-8 md:py-16">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
            <div className="min-w-0">
              <h1 className="text-3xl font-bold md:text-4xl">{t(job.myApplications)}</h1>
              <p className="mt-2 text-slate-600">{t(account.lead)} <span className="ltr font-medium text-navy">{email}</span></p>
            </div>
            <form action={signOutCandidate}>
              <button type="submit" className="inline-flex min-h-11 items-center gap-2 rounded-[10px] border border-line bg-white px-4 text-sm font-semibold text-navy hover:border-navy">
                <LogOut size={16} aria-hidden className="rtl:-scale-x-100" /> {t(account.signOut)}
              </button>
            </form>
          </div>

          {applications.length === 0 ? (
            <div className="mt-8 grid place-items-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
              <BriefcaseBusiness size={32} strokeWidth={1.25} aria-hidden className="text-slate-400" />
              <p className="mt-4 font-semibold text-navy">{t(account.empty)}</p>
              <Link href="/#industries" className="btn btn-gold btn-press mt-6">{t(account.browse)} <span className="btn-badge" aria-hidden><ArrowRight size={16} strokeWidth={2} className="rtl:-scale-x-100" /></span></Link>
            </div>
          ) : (
            <ul className="mt-8 grid gap-4">
              {applications.map((a) => {
                const idx = TRACK.findIndex((s) => s.key === a.status);
                const rejected = a.status === "not_selected";
                const label = APPLICATION_STATUS.find((s) => s.key === a.status)?.label;
                return (
                  <li key={a.id} className="rounded-2xl border border-line bg-white p-6 shadow-[0_1px_2px_rgba(15,36,68,0.05)]">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        {a.jobHref ? <Link href={a.jobHref} className="text-lg font-bold text-navy hover:underline">{t(a.title)}</Link> : <p className="text-lg font-bold text-navy">{t(a.title)}</p>}
                        <p className="mt-1 text-sm text-slate-500">
                          <span className="ltr font-mono font-semibold text-slate-700">{a.reference}</span> · {t(account.applied)} <span className="tabular-nums">{date(a.createdAt)}</span>
                        </p>
                      </div>
                      {label && (
                        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold ring-1 ring-inset ${rejected ? "bg-slate-100 text-slate-600 ring-slate-200" : a.status === "deployed" || a.status === "offered" ? "bg-emerald-50 text-emerald-800 ring-emerald-200" : "bg-gold/15 text-[#7A5A14] ring-gold/40"}`}>
                          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-current" /> {t(label)}
                        </span>
                      )}
                    </div>
                    {!rejected && idx >= 0 && (
                      <ol aria-label={t(job.myApplications)} className="mt-6 grid grid-cols-6 gap-1.5">
                        {TRACK.map((s, i) => (
                          <li key={s.key} className="min-w-0">
                            <span aria-hidden className={`block h-1.5 rounded-full ${i <= idx ? "bg-gold" : "bg-slate-200"}`} />
                            <span className={`mt-2 hidden truncate text-xs sm:block ${i === idx ? "font-semibold text-navy" : i < idx ? "text-slate-600" : "text-slate-400"}`}>
                              {t(s.label)}
                              {i === idx && <span className="sr-only"> (current)</span>}
                            </span>
                          </li>
                        ))}
                      </ol>
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          <p className="mt-8 flex items-center gap-2 text-sm text-slate-600">
            <Phone size={15} aria-hidden className="text-gold-600" /> {t(account.helpNote)} <a href="tel:+251910305150" className="ltr font-semibold text-navy tabular-nums">+251 910 305 150</a>
          </p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
