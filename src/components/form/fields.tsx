"use client";

import type { ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check } from "lucide-react";

/** Shared form pieces for the public forms (Hire Talent, job applications). */
export const CODES = [
  { code: "+251", flag: "ET" },
  { code: "+971", flag: "AE" },
  { code: "+966", flag: "SA" },
  { code: "+974", flag: "QA" },
];

export const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

/** Local number + country code → +2519…; keeps a number already typed with "+". */
export const joinPhone = (code: string, phone: string) => {
  const local = phone.replace(/[\s()-]/g, "");
  if (!local) return "";
  return local.startsWith("+") ? local : code + local.replace(/^0+/, "");
};

export const inputCls =
  "min-h-[56px] w-full rounded-xl border border-slate-300 bg-white px-3.5 text-[0.9375rem] font-medium text-ink outline-none transition-[border-color,box-shadow] duration-300 placeholder:font-normal placeholder:text-slate-400 hover:border-slate-400 focus:border-navy focus:shadow-[0_0_0_3px_rgba(201,151,43,0.28)] aria-[invalid=true]:border-red-600";
export const legendCls = "block text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-slate-600";

export function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: ReactNode; bare?: boolean }) {
  return (
    <div>
      <label htmlFor={id} className={legendCls}>{label}</label>
      <div className="mt-2">{children}</div>
      {error && <p id={`${id}-err`} className="mt-1.5 text-xs font-medium text-red-700">{error}</p>}
    </div>
  );
}

export function ChoiceChip({ type, name, checked, onChange, children, id }: { type: "radio" | "checkbox"; name?: string; checked: boolean; onChange: () => void; children: ReactNode; id?: string }) {
  return (
    <label className={`relative inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border px-4 text-sm font-medium transition-[background-color,border-color,color,box-shadow] duration-300 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold ${
      checked ? "border-navy bg-navy text-white shadow-[0_8px_18px_-12px_rgba(15,36,68,0.8)]" : "border-line bg-white text-navy hover:border-gold/60"
    }`}>
      <input id={id} type={type} name={name} checked={checked} onChange={onChange} onClick={(e) => { if (type === "radio" && checked) { e.preventDefault(); onChange(); } }} className="sr-only" />
      <AnimatePresence initial={false}>
        {checked && (
          <motion.span initial={{ width: 0, opacity: 0 }} animate={{ width: 15, opacity: 1 }} exit={{ width: 0, opacity: 0 }} className="inline-flex overflow-hidden text-gold-300">
            <Check size={15} strokeWidth={2.5} aria-hidden />
          </motion.span>
        )}
      </AnimatePresence>
      {children}
    </label>
  );
}
