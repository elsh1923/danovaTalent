"use client";

import { ArrowRight } from "lucide-react";
import { ctaBanner } from "@/data/homepage";
import { useLang } from "./LanguageProvider";

const SW = 1.5;

export function CtaBanner() {
  const { t } = useLang();
  const a = ctaBanner.employer, b = ctaBanner.seeker;
  return (
    <section id="cta" aria-label="Get started" className="paper border-t border-line bg-surface">
      <div className="container-x grid md:grid-cols-2">
        <div className="flex flex-col items-start gap-5 py-12 md:border-e md:border-line md:py-16 md:pe-12">
          <h2 className="text-2xl md:text-3xl">{t(a.q)}</h2>
          <p className="text-ink">{t(a.d)}</p>
          <a href="#pipeline" className="btn btn-navy">{t(a.cta)} <span className="btn-badge" aria-hidden><ArrowRight size={16} strokeWidth={2} /></span>
</a>
        </div>
        <div className="flex flex-col items-start gap-5 border-t border-line py-12 md:border-t-0 md:py-16 md:ps-12">
          <h2 className="text-2xl md:text-3xl">{t(b.q)}</h2>
          <p className="text-ink">{t(b.d)}</p>
          <a href="#industries" className="btn btn-gold">{t(b.cta)} <span className="btn-badge" aria-hidden><ArrowRight size={16} strokeWidth={2} /></span>
</a>
        </div>
      </div>
    </section>
  );
}
