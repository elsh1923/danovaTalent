"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, Loader2, MailCheck, Mail } from "lucide-react";
import { account, apply } from "@/data/apply";
import type { L } from "@/data/homepage";
import { createClient } from "@/lib/supabase/client";
import { EASE } from "@/lib/motion";
import { useLang } from "../LanguageProvider";
import { EMAIL, inputCls, legendCls } from "../form/fields";
import { SiteFooter, SiteHeader } from "../site/SiteHeader";
import { TibebBand } from "../craft/Tibeb";

export function SignInView({ next, linkError }: { next: string; linkError: boolean }) {
  const { t } = useLang();
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState<L | null>(linkError ? account.linkFailed : null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const value = email.trim().toLowerCase();
    if (!EMAIL.test(value)) {
      setError(apply.badEmail);
      document.getElementById("signin-email")?.focus();
      return;
    }
    setSending(true);
    setError(null);
    const { error } = await createClient().auth.signInWithOtp({
      email: value,
      options: { emailRedirectTo: `${location.origin}/auth/callback?next=${encodeURIComponent(next)}`, shouldCreateUser: true },
    });
    setSending(false);
    if (error) {
      setError(error.status === 429 ? account.tooMany : apply.failed);
      return;
    }
    setSentTo(value);
  }

  return (
    <>
      <SiteHeader signedIn={false} back={false} />
      <main id="main" className="paper grid min-h-[calc(100dvh-72px-80px)] place-items-center bg-surface px-5 py-16">
        <div className="w-full max-w-[440px]">
          <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-[0_30px_70px_-40px_rgba(15,36,68,0.55)]">
            <div className="paper-navy on-navy bg-navy px-7 pb-7 pt-8 text-white">
              <TibebBand units={4} scale={0.5} tone="dark" stagger={80} />
              <h1 className="mt-4 text-2xl font-bold !text-white">{t(account.signInTitle)}</h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">{t(account.signInLead)}</p>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              {sentTo ? (
                <motion.div key="sent" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: EASE }} className="p-7 text-center">
                  <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-gold/15 text-[#8A661B]"><MailCheck size={26} strokeWidth={1.75} aria-hidden /></span>
                  <h2 className="mt-4 text-xl font-bold" role="status">{t(account.sentTitle)}</h2>
                  <p className="mt-2 text-sm text-slate-600">{t(account.sentBody)} <strong className="ltr text-navy">{sentTo}</strong></p>
                  <p className="mt-3 text-xs text-slate-500">{t(account.sentHint)}</p>
                  <button type="button" onClick={() => { setSentTo(null); setEmail(""); }} className="mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-navy hover:underline">
                    <ArrowLeft size={16} aria-hidden className="rtl:-scale-x-100" /> {t(account.other)}
                  </button>
                </motion.div>
              ) : (
                <motion.form key="form" exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }} onSubmit={submit} noValidate className="grid gap-5 p-7">
                  <div>
                    <label htmlFor="signin-email" className={legendCls}>{t(account.emailLabel)}</label>
                    <div className="relative mt-2">
                      <Mail size={18} aria-hidden className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input id="signin-email" type="email" dir="ltr" autoComplete="email" inputMode="email" value={email} onChange={(e) => { setEmail(e.target.value); setError(null); }}
                        aria-invalid={error ? true : undefined} aria-describedby={error ? "signin-err" : undefined} className={`${inputCls} ps-11`} />
                    </div>
                    {error && <p id="signin-err" role="alert" className="mt-2 text-sm font-medium text-red-700">{t(error)}</p>}
                  </div>
                  <button type="submit" disabled={sending} className="btn btn-gold btn-press min-h-[56px] w-full disabled:opacity-70">
                    {sending ? <Loader2 size={18} className="animate-spin" aria-hidden /> : null}
                    {t(account.send)}
                    {!sending && <span className="btn-badge" aria-hidden><ArrowRight size={16} strokeWidth={2} className="rtl:-scale-x-100" /></span>}
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
          <p className="mt-6 text-center text-sm"><Link href="/" className="inline-flex min-h-11 items-center gap-1.5 text-slate-600 hover:text-navy"><ArrowLeft size={15} aria-hidden className="rtl:-scale-x-100" /> {t(account.backHome)}</Link></p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
