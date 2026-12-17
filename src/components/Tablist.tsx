"use client";

import { useRef, type KeyboardEvent, type ReactNode } from "react";
import { motion } from "motion/react";

export interface TabDef { key: string; label: string; icon?: ReactNode }
type Variant = "underline" | "pill" | "lang" | "segment";

interface Props {
  tabs: TabDef[];
  value: string;
  onChange: (key: string) => void;
  idPrefix: string;
  label: string;
  variant?: Variant;
  className?: string;
}

const base = "tx relative inline-flex min-h-[44px] items-center justify-center text-center font-semibold";
const styles: Record<Variant, { on: string; off: string; list: string }> = {
  underline: {
    list: "flex gap-1 border-b border-line",
    on: "whitespace-nowrap px-4 text-sm text-navy after:absolute after:inset-x-3 after:-bottom-px after:h-[3px] after:bg-gold",
    off: "whitespace-nowrap px-4 text-sm text-slate-600 hover:text-navy",
  },
  pill: {
    list: "inline-flex flex-wrap gap-1 rounded-xl border border-line bg-white p-1 shadow-[0_8px_20px_-16px_rgba(22,49,92,0.5)]",
    on: "rounded-lg bg-navy px-4 py-2 text-sm text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]",
    off: "rounded-lg px-4 py-2 text-sm text-ink hover:bg-surface",
  },
  segment: {
    list: "relative inline-flex gap-1 rounded-xl bg-[#EEF1F6] p-1 shadow-[inset_0_1px_2px_rgba(15,36,68,0.08)]",
    on: "z-0 gap-2 whitespace-nowrap rounded-lg px-4 text-sm text-white",
    off: "z-0 gap-2 whitespace-nowrap rounded-lg px-4 text-sm text-slate-600 hover:text-navy",
  },
  lang: {
    list: "inline-flex",
    on: "whitespace-nowrap min-w-[44px] px-2.5 text-xs text-white after:absolute after:inset-x-2 after:bottom-1.5 after:h-0.5 after:bg-gold",
    off: "min-w-[44px] px-2.5 text-xs text-slate-300 hover:text-white",
  },
};

export function Tablist({ tabs, value, onChange, idPrefix, label, variant = "underline", className = "" }: Props) {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const s = styles[variant];

  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    const i = tabs.findIndex((t) => t.key === value);
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const next = rtl ? "ArrowLeft" : "ArrowRight";
    const prev = rtl ? "ArrowRight" : "ArrowLeft";
    let n = i;
    if (e.key === next || e.key === "ArrowDown") n = (i + 1) % tabs.length;
    else if (e.key === prev || e.key === "ArrowUp") n = (i - 1 + tabs.length) % tabs.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = tabs.length - 1;
    else return;
    e.preventDefault();
    onChange(tabs[n].key);
    refs.current[tabs[n].key]?.focus();
  }

  return (
    <div role="tablist" aria-label={label} onKeyDown={onKey} className={`${s.list} ${className}`}>
      {tabs.map((t) => {
        const active = t.key === value;
        return (
          <button
            key={t.key}
            ref={(el) => { refs.current[t.key] = el; }}
            role="tab"
            type="button"
            id={`${idPrefix}-tab-${t.key}`}
            aria-selected={active}
            aria-controls={`${idPrefix}-panel`}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(t.key)}
            className={`${base} ${active ? s.on : s.off}`}
          >
            {variant === "segment" && active && (
              <motion.span
                layoutId={`${idPrefix}-seg`}
                aria-hidden
                className="absolute inset-0 -z-10 rounded-lg bg-[linear-gradient(135deg,#244a85,#16315c_55%,#0f2444)] shadow-[0_6px_14px_-8px_rgba(15,36,68,0.8),inset_0_1px_0_rgba(255,255,255,0.14)]"
                transition={{ type: "spring", stiffness: 420, damping: 36 }}
              />
            )}
            {t.icon}
            {t.label}
          </button>
        );
      })}
    </div>
  );
}
