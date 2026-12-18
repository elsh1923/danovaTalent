"use client";

import Link from "next/link";
import { ArrowLeft, UserRound } from "lucide-react";
import type { Lang } from "@/data/homepage";
import { job } from "@/data/apply";
import { Logo } from "../Logo";
import { useLang } from "../LanguageProvider";

const LANGS: { key: Lang; code: string; name: string }[] = [
  { key: "en", code: "EN", name: "English" },
  { key: "am", code: "አማ", name: "አማርኛ" },
  { key: "ar", code: "ع", name: "العربية" },
];

/** Slim header for pages outside the homepage (job pages, candidate account). */
export function SiteHeader({ signedIn, back = true }: { signedIn: boolean; back?: boolean }) {
  const { lang, setLang, t } = useLang();
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-[72px] max-w-[1200px] items-center gap-4 px-5 md:px-8">
        <Link href="/" aria-label="Danova Talent and Training PLC — home" className="shrink-0"><Logo compact /></Link>
        {back && (
          <Link href="/#industries" className="ms-2 hidden min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-navy hover:bg-surface sm:inline-flex">
            <ArrowLeft size={16} aria-hidden className="rtl:-scale-x-100" /> {t(job.allJobs)}
          </Link>
        )}
        <div className="ms-auto flex items-center gap-2">
          <div role="group" aria-label={t(job.language)} className="flex rounded-[10px] border border-line bg-white p-0.5">
            {LANGS.map((l) => (
              <button key={l.key} type="button" lang={l.key} aria-label={l.name} aria-pressed={lang === l.key} onClick={() => setLang(l.key)}
                className={`min-h-10 min-w-10 rounded-lg px-2 text-xs font-bold transition-colors ${lang === l.key ? "bg-navy text-white" : "text-navy hover:bg-surface"}`}>
                {l.code}
              </button>
            ))}
          </div>
          <Link href="/account" className="inline-flex min-h-11 items-center gap-2 rounded-[10px] border border-line bg-white px-3 text-sm font-semibold text-navy hover:border-navy">
            <UserRound size={17} aria-hidden className="text-gold-600" />
            <span className="hidden sm:inline">{signedIn ? t(job.myApplications) : t(job.signIn)}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-white">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 px-5 py-6 text-sm text-slate-600 md:px-8">
        <span className="ltr">© {new Date().getFullYear()} Danova Talent and Training PLC</span>
        <span className="flex flex-wrap gap-x-5 gap-y-1">
          <a href="tel:+251910305150" className="ltr tabular-nums hover:text-navy">+251 910 305 150</a>
          <a href="mailto:danovatalent@gmail.com" className="hover:text-navy">danovatalent@gmail.com</a>
        </span>
      </div>
    </footer>
  );
}
