"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { BrandMark } from "./Logo";
import { useLang } from "./LanguageProvider";
import { ui } from "@/data/sections";
import { EASE_IN_OUT, EASE } from "@/lib/motion";
import { introDone } from "@/lib/intro";

const HOLD_MS = 2100;

/**
 * Brand introduction: draws the Danova mark, reveals the wordmark, then lifts away
 * and hands off to the hero. Plays on every page load; never for reduced motion
 * (an inline script in <head> adds `intro-seen` before first paint).
 */
export function IntroOverlay() {
  const { t } = useLang();
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const html = document.documentElement;
    if (html.classList.contains("intro-seen")) { setVisible(false); introDone(); return; }
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const finish = () => { setVisible(false); introDone(); };
    const timer = window.setTimeout(finish, HOLD_MS);
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" || e.key === "Enter" || e.key === " ") finish(); };
    window.addEventListener("keydown", onKey);
    return () => { window.clearTimeout(timer); window.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, []);

  const skip = () => { setVisible(false); introDone(); };
  const letters = "DANOVA".split("");

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="intro-overlay paper-navy on-navy fixed inset-0 z-[100] flex flex-col items-center justify-center bg-navy"
          exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
          transition={{ duration: 0.9, ease: EASE_IN_OUT }}
          onClick={skip}
        >
          <motion.div aria-hidden="true" className="flex flex-col items-center" exit={{ y: -40, opacity: 0 }} transition={{ duration: 0.6, ease: EASE }}>
            <BrandMark tone="dark" draw size={112} />
            <div className="mt-7 flex overflow-hidden" dir="ltr">
              {letters.map((l, i) => (
                <motion.span
                  key={i}
                  className="wordmark font-display text-3xl font-bold text-white"
                  initial={{ y: "110%" }}
                  animate={{ y: "0%" }}
                  transition={{ delay: 1.1 + i * 0.05, duration: 0.7, ease: EASE }}
                >
                  {l}
                </motion.span>
              ))}
            </div>
            <motion.span
              className="mt-3 text-[0.6875rem] font-semibold uppercase tracking-[0.3em] text-slate-300"
              dir="ltr"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5, duration: 0.6 }}
            >
              Talent and Training PLC
            </motion.span>
          </motion.div>
          <button
            type="button"
            onClick={skip}
            className="absolute bottom-8 end-8 min-h-[44px] px-3 text-xs font-semibold uppercase tracking-[0.18em] text-slate-300 transition-colors hover:text-white"
          >
            {t(ui.skipIntro)}
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
