"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useAnimationFrame, useMotionValue, useScroll, useSpring, useTransform, useVelocity } from "motion/react";
import { destinations } from "@/data/sections";
import { useLang } from "../LanguageProvider";
import { TibebBand } from "./Tibeb";
import { TornEdge } from "./Paper";

/*
 * Woven ribbon: a navy strip edged with tibeb that drifts sideways and speeds up with scroll velocity.
 * Velocity row adapted from Magic UI "Scroll Based Velocity" (MIT, magicui.design), restyled for Danova
 * and made direction-aware for Arabic.
 */

const wrap = (min: number, max: number, v: number) => {
  const range = max - min;
  return ((((v - min) % range) + range) % range) + min;
};

function VelocityRow({ children, baseVelocity = 2.2, reverse = false }: { children: ReactNode; baseVelocity?: number; reverse?: boolean }) {
  const container = useRef<HTMLDivElement>(null);
  const block = useRef<HTMLDivElement>(null);
  const [copies, setCopies] = useState(3);
  const baseX = useMotionValue(0);
  const unit = useMotionValue(0);
  const dirRef = useRef(reverse ? -1 : 1);
  const visible = useRef(true);
  const reduced = useRef(false);

  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const factor = useTransform(velocity, (v) => Math.sign(v) * Math.min(4, (Math.abs(v) / 1000) * 4));

  useEffect(() => {
    const c = container.current, b = block.current;
    if (!c || !b) return;
    const measure = () => {
      unit.set(b.scrollWidth);
      setCopies(b.scrollWidth > 0 ? Math.max(3, Math.ceil(c.offsetWidth / b.scrollWidth) + 2) : 3);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(c); ro.observe(b);
    const io = new IntersectionObserver(([e]) => { visible.current = e.isIntersecting && !document.hidden; });
    io.observe(c);
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reduced.current = mq.matches;
    return () => { ro.disconnect(); io.disconnect(); };
  }, [unit]);

  const x = useTransform([baseX, unit], ([v, w]) => `${-wrap(0, Number(w) || 1, Number(v) || 0)}px`);

  useAnimationFrame((_, delta) => {
    if (!visible.current || reduced.current) return;
    const w = unit.get();
    if (w <= 0) return;
    const f = factor.get();
    if (Math.abs(f) > 0.1) dirRef.current = (reverse ? -1 : 1) * Math.sign(f);
    baseX.set(baseX.get() + dirRef.current * ((w * baseVelocity) / 100) * (1 + Math.abs(f)) * (delta / 1000));
  });

  return (
    <div ref={container} className="w-full overflow-hidden whitespace-nowrap" dir="ltr">
      <motion.div className="inline-flex items-center will-change-transform" style={{ x }}>
        {Array.from({ length: copies }).map((_, i) => (
          <div key={i} ref={i === 0 ? block : null} aria-hidden={i !== 0} className="inline-flex shrink-0 items-center">
            {children}
          </div>
        ))}
      </motion.div>
    </div>
  );
}

const Diamond = () => (
  <svg aria-hidden viewBox="0 0 20 20" className="mx-6 h-4 w-4 shrink-0 md:mx-9">
    <path d="M10 1 L19 10 L10 19 L1 10 Z" fill="none" stroke="#E6B954" strokeWidth="1.6" />
    <path d="M10 6 L14 10 L10 14 L6 10 Z" fill="#E6B954" />
  </svg>
);

export function WovenRibbon() {
  const { t, dir } = useLang();
  const places = destinations.filter((d) => d.key !== "all" && d.key !== "other");
  return (
    <div aria-hidden className="paper-navy relative bg-navy py-5">
      <TornEdge color="#16315C" side="top" seed={11} height={22} />
      <TibebBand tone="dark" className="opacity-90" />
      <div className="py-5 md:py-7" dir={dir}>
        <VelocityRow reverse={dir === "rtl"}>
          {places.map((p) => (
            <span key={p.key} className="flex items-center">
              <span className="font-display text-3xl font-bold uppercase tracking-[0.06em] text-white md:text-5xl">{t(p.label)}</span>
              <Diamond />
              <span className="font-display text-3xl font-bold uppercase tracking-[0.06em] text-transparent [-webkit-text-stroke:1px_rgba(230,185,84,0.9)] md:text-5xl">{t(p.label)}</span>
              <Diamond />
            </span>
          ))}
        </VelocityRow>
      </div>
      <TibebBand tone="dark" className="opacity-90" delay={200} />
    </div>
  );
}
