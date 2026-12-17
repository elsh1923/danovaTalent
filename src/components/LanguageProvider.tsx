"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { L, Lang } from "@/data/homepage";
import arDict from "@/data/ar.json";

const ar = arDict as Record<string, string>;

interface Ctx { lang: Lang; dir: "ltr" | "rtl"; setLang: (l: Lang) => void; t: (v: L) => string }
const LanguageContext = createContext<Ctx | null>(null);

const isLang = (v: unknown): v is Lang => v === "en" || v === "am" || v === "ar";

/** Arabic copy lives in ar.json, keyed by the English string, so the bilingual data file stays readable. */
function translate(v: L, lang: Lang): string {
  if (lang !== "ar") return v[lang];
  const hit = v.ar || ar[v.en];
  if (hit === undefined && process.env.NODE_ENV !== "production") console.warn(`[i18n] Missing Arabic for: "${v.en}"`);
  return hit ?? v.en;
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");
  const dir = lang === "ar" ? "rtl" : "ltr";

  useEffect(() => {
    const saved = window.localStorage.getItem("danova-lang");
    if (isLang(saved)) setLangState(saved);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang, dir]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try { window.localStorage.setItem("danova-lang", l); } catch { /* storage unavailable */ }
  }, []);

  const value = useMemo<Ctx>(() => ({ lang, dir, setLang, t: (v) => translate(v, lang) }), [lang, dir, setLang]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLang(): Ctx {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLang must be used within LanguageProvider");
  return ctx;
}
