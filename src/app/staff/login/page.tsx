import type { Metadata } from "next";
import { LoginForm } from "@/components/staff/LoginForm";
import { BrandMark } from "@/components/Logo";
import { supabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = { title: "Staff sign in | Danova", robots: { index: false, follow: false } };

export default function StaffLoginPage() {
  return (
    <main dir="ltr" lang="en" className="grid min-h-dvh lg:grid-cols-[1.1fr_1fr]">
      <section className="paper-navy on-navy relative hidden overflow-hidden bg-navy p-12 text-white lg:flex lg:flex-col">
        <div aria-hidden className="pointer-events-none absolute -end-40 -top-40 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(230,185,84,0.18),transparent_65%)]" />
        <div className="flex items-center gap-3">
          <BrandMark tone="dark" size={44} />
          <span>
            <span className="wordmark block font-display text-xl font-bold !text-white">DANOVA</span>
            <span className="block text-[0.625rem] font-bold uppercase tracking-[0.2em] text-gold-300">Talent &amp; Training PLC</span>
          </span>
        </div>
        <div className="mt-auto max-w-md">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-300">Staff console</p>
          <p className="mt-4 font-display text-4xl font-bold leading-tight !text-white">Review employer requests and publish verified vacancies.</p>
          <p className="mt-4 text-slate-300">Only published vacancies appear on the public website. Everything else stays private to the Danova team.</p>
        </div>
      </section>

      <section className="paper flex items-center justify-center bg-surface px-5 py-12">
        <div className="w-full max-w-[400px]">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <BrandMark size={40} />
            <span className="wordmark font-display text-lg font-bold text-navy">DANOVA</span>
          </div>
          <h1 className="text-2xl font-bold">Staff sign in</h1>
          <p className="mt-2 text-sm text-slate-600">Use the email and password your administrator set up for you.</p>
          {supabaseConfigured ? <LoginForm /> : (
            <p role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">Supabase isn&apos;t configured. Add the keys to .env.local.</p>
          )}
          <p className="mt-8 text-xs text-slate-500"><a href="/" className="underline-offset-2 hover:text-navy hover:underline">← Back to the website</a></p>
        </div>
      </section>
    </main>
  );
}
