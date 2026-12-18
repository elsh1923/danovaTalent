"use client";

import Link from "next/link";
import { ArrowRight, CalendarClock, FileText, Globe2, MapPin, SearchX, ShieldCheck } from "lucide-react";
import type { L } from "@/data/homepage";
import { job as copy } from "@/data/apply";
import { destinations, industries } from "@/data/sections";
import { useLang } from "../LanguageProvider";
import { SiteFooter, SiteHeader } from "../site/SiteHeader";
import { TibebBand } from "../craft/Tibeb";
import { ApplyForm } from "./ApplyForm";

export interface PublicJob {
  id: string;
  title: L;
  location: L;
  contract: L;
  industry: string;
  destination: string;
  description: string | null;
  applyUrl: string | null;
  closesOn: string | null;
}

export function JobView({ job, userEmail, signedIn, existing }: { job: PublicJob | null; userEmail: string | null; signedIn: boolean; existing: { reference: string; status: string } | null }) {
  const { t, lang } = useLang();

  if (!job) {
    return (
      <>
        <SiteHeader signedIn={signedIn} />
        <main id="main" className="paper grid min-h-[70dvh] place-items-center bg-surface px-5 py-20">
          <div className="max-w-md text-center">
            <SearchX size={40} strokeWidth={1.25} aria-hidden className="mx-auto text-slate-400" />
            <h1 className="mt-5 text-3xl font-bold">{t(copy.closedTitle)}</h1>
            <p className="mt-3 text-slate-600">{t(copy.closedBody)}</p>
            <Link href="/#industries" className="btn btn-navy btn-press mt-8">
              {t(copy.allJobs)} <span className="btn-badge" aria-hidden><ArrowRight size={16} strokeWidth={2} className="rtl:-scale-x-100" /></span>
            </Link>
          </div>
        </main>
        <SiteFooter />
      </>
    );
  }

  const sector = industries.items.find((i) => i.key === job.industry)?.label;
  const dest = destinations.find((d) => d.key === job.destination)?.label;
  const closes = job.closesOn
    ? new Intl.DateTimeFormat(lang === "am" ? "am-ET" : lang === "ar" ? "ar" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(job.closesOn))
    : null;

  const facts: { icon: typeof MapPin; label: L; value: string }[] = [
    { icon: MapPin, label: copy.location, value: t(job.location) },
    { icon: FileText, label: copy.contract, value: t(job.contract) },
    ...(dest ? [{ icon: Globe2, label: copy.destination, value: t(dest) }] : []),
    ...(closes ? [{ icon: CalendarClock, label: copy.closes, value: closes }] : []),
  ];

  return (
    <>
      <SiteHeader signedIn={signedIn} />
      <main id="main" className="paper bg-surface">
        <section className="paper-navy on-navy relative overflow-hidden bg-navy text-white">
          <div aria-hidden className="pointer-events-none absolute -end-40 -top-48 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(230,185,84,0.16),transparent_65%)]" />
          <div className="relative mx-auto max-w-[1200px] px-5 pb-28 pt-12 md:px-8 md:pb-32 md:pt-16">
            {sector && <p className="eyebrow !text-gold-300">{t(sector)}</p>}
            <TibebBand units={5} scale={0.55} tone="dark" stagger={70} className="mt-3" />
            <h1 className="mt-5 max-w-3xl font-display text-4xl font-bold leading-[1.08] !text-white md:text-5xl">{t(job.title)}</h1>
            <p className="mt-5 inline-flex items-center gap-2 text-sm text-slate-300">
              <ShieldCheck size={17} aria-hidden className="text-gold-300" /> {t(copy.trust)}
            </p>
          </div>
        </section>

        <div className="relative mx-auto -mt-16 grid max-w-[1200px] gap-8 px-5 pb-20 md:px-8 lg:grid-cols-[1fr_460px] lg:items-start">
          <div className="grid gap-6">
            <dl className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line shadow-[0_24px_60px_-32px_rgba(15,36,68,0.45)] sm:grid-cols-2">
              {facts.map(({ icon: Icon, label, value }) => (
                <div key={label.en} className="flex items-start gap-3 bg-white p-5">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gold/12 text-[#8A661B]"><Icon size={18} strokeWidth={1.75} aria-hidden /></span>
                  <span className="min-w-0">
                    <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">{t(label)}</dt>
                    <dd className="mt-1 font-semibold text-ink">{value}</dd>
                  </span>
                </div>
              ))}
            </dl>

            <section aria-labelledby="about" className="rounded-2xl border border-line bg-white p-6 md:p-8">
              <h2 id="about" className="text-xl font-bold">{t(copy.about)}</h2>
              {job.description
                ? <p dir="auto" className="mt-4 whitespace-pre-line leading-relaxed text-slate-700">{job.description}</p>
                : <p className="mt-4 text-slate-600">{t(copy.noDetails)}</p>}
            </section>

            <section aria-labelledby="next" className="rounded-2xl border border-line bg-white p-6 md:p-8">
              <h2 id="next" className="text-xl font-bold">{t(copy.nextTitle)}</h2>
              <ol className="mt-5 grid gap-5">
                {[copy.next1, copy.next2, copy.next3].map((s, i) => (
                  <li key={s.en} className="flex gap-4">
                    <span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-navy font-display text-sm font-bold text-gold-300 tabular-nums">{i + 1}</span>
                    <p className="pt-1.5 text-slate-700">{t(s)}</p>
                  </li>
                ))}
              </ol>
            </section>
          </div>

          <div className="lg:sticky lg:top-24">
            <ApplyForm job={job} userEmail={userEmail} existing={existing} />
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
