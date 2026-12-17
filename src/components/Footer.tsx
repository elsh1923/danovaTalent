"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, MapPin, Mail, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import { company, footer, utility } from "@/data/homepage";
import { useLang } from "./LanguageProvider";
import { Logo } from "./Logo";
import { TibebBand } from "./craft/Tibeb";

const SW = 1.5;

export function Footer() {
  const { t } = useLang();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "ok" | "error">("idle");
  const n = footer.newsletter;

  function submit(e: FormEvent) {
    e.preventDefault();
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setState("ok"); setEmail(""); } else setState("error");
  }

  return (
    <footer id="contact" className="paper-navy on-navy relative bg-navy text-slate-300">
      <TibebBand tone="dark" />
      <div className="container-x py-14 md:py-16">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Logo inverted />
            <p className="mt-6 text-sm text-slate-300">{t(footer.overview)}</p>
            <address className="mt-6 space-y-3 text-sm not-italic">
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-white">{t(footer.officeTitle)}</p>
              <p className="flex gap-3"><MapPin size={16} strokeWidth={SW} aria-hidden className="mt-1 shrink-0 text-gold-300" />{t(company.address)}</p>
              <p className="flex items-center gap-3">
                <Phone size={16} strokeWidth={SW} aria-hidden className="shrink-0 text-gold-300" />
                <span className="sr-only">{t(footer.whatsapp)}: </span>
                {[company.phone, company.phone2].map((p, i) => (
                  <span key={p} className="flex items-center gap-3">
                    {i > 0 && <span aria-hidden className="text-slate-500">/</span>}
                    <a href={`tel:${p.replace(/\s/g, "")}`} className="tx tnum ltr inline-flex min-h-[44px] items-center hover:text-gold-300">{p}</a>
                  </span>
                ))}
              </p>
              <p>
                <a href={`https://wa.me/${company.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="tx flex min-h-[44px] items-center gap-3 hover:text-gold-300">
                  <MessageCircle size={16} strokeWidth={SW} aria-hidden className="text-gold-300" />WhatsApp
                </a>
              </p>
              <p><a href={`mailto:${company.email}`} className="tx flex min-h-[44px] items-center gap-3 hover:text-gold-300"><Mail size={16} strokeWidth={SW} aria-hidden className="text-gold-300" /><span className="ltr">{company.email}</span></a></p>
            </address>
          </div>

          <div className="grid grid-cols-2 gap-8 lg:col-span-8 lg:grid-cols-4">
            {footer.columns.map((c) => (
              <nav key={c.title.en} aria-label={c.title.en}>
                <h2 className="!text-white text-sm font-semibold">{t(c.title)}</h2>
                <span className="mt-2 block h-0.5 w-8 bg-gold" aria-hidden />
                <ul className="mt-4">
                  {c.links.map((l) => (
                    <li key={l.en}><a href="#" className="tx inline-flex min-h-[44px] items-center text-sm hover:text-gold-300 hover:underline hover:decoration-gold hover:underline-offset-4">{t(l)}</a></li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="mt-12 grid gap-6 border-t border-white/20 pt-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-5">
            <h2 className="!text-white text-lg">{t(n.title)}</h2>
          </div>
          <form onSubmit={submit} noValidate className="lg:col-span-7">
            <label htmlFor="news-email" className="sr-only">{t(n.placeholder)}</label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                id="news-email"
                type="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setState("idle"); }}
                placeholder={t(n.placeholder)}
                aria-invalid={state === "error"}
                aria-describedby="news-msg"
                className="min-h-[48px] flex-1 border border-white/30 bg-white/5 px-4 text-sm text-white outline-none placeholder:text-slate-400 focus:border-gold"
              />
              <button type="submit" className="btn btn-gold min-h-[48px]">{t(n.submit)} <span className="btn-badge" aria-hidden><ArrowRight size={16} strokeWidth={2} /></span>
</button>
            </div>
            <p id="news-msg" role="status" aria-live="polite" className={`mt-2 min-h-[1.25rem] text-sm ${state === "error" ? "text-red-300" : "text-gold-300"}`}>
              {state === "ok" ? t(n.thanks) : state === "error" ? t(n.invalid) : ""}
            </p>
          </form>
        </div>
      </div>

      {/* Address & registration strip (moved down from the old top bar) */}
      <div className="border-t border-white/15 bg-navy-900/40">
        <div className="container-x flex flex-col gap-x-6 gap-y-2 py-4 text-xs text-slate-300 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="flex items-center gap-1.5"><MapPin size={14} strokeWidth={SW} aria-hidden className="text-gold-300" />{t(company.address)}</span>
            <a href={`tel:${company.phone.replace(/\s/g, "")}`} className="tx flex min-h-[32px] items-center gap-1.5 hover:text-gold-300">
              <Phone size={14} strokeWidth={SW} aria-hidden className="text-gold-300" /><span className="tnum ltr">{company.phone}</span>
            </a>
            <span className="tnum">{t(utility.tin)}: <span className="ltr">{company.tin}</span></span>
          </div>
          <nav aria-label="Portals" className="flex flex-wrap items-center gap-x-5">
            {utility.portals.map((p) => (
              <a key={p.label.en} href={p.href} className="tx inline-flex min-h-[32px] items-center hover:text-gold-300">{t(p.label)}</a>
            ))}
          </nav>
        </div>
      </div>

      <div className="border-t border-white/15">
        <div className="container-x flex flex-col gap-2 py-5 text-xs text-slate-400 md:flex-row md:items-center md:justify-between">
          <p className="max-w-none">{t(footer.copyright)}</p>
          <a href="#credentials" className="group/reg tnum ltr flex flex-wrap items-center gap-2 text-slate-300" aria-label="Registration details">
            <ShieldCheck size={15} strokeWidth={1.5} aria-hidden className="text-gold-300" />
            {[["TIN", company.tin], ["VAT", company.vat], ["REG", "MT/AA/2/0065889/2019"]].map(([k, v]) => (
              <span key={k} className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-2.5 py-1 transition-colors duration-300 group-hover/reg:border-gold/40">
                <span className="text-[0.625rem] font-bold tracking-[0.14em] text-gold-300">{k}</span>{v}
              </span>
            ))}
          </a>
        </div>
      </div>
    </footer>
  );
}
