"use client";

import { motion, type Transition } from "motion/react";

/**
 * Danova brand mark, rebuilt as vector from the official logo:
 * a navy "D" carrying a talent network, with a gold line rising to a gold star.
 * `tone="dark"` renders the reversed version for navy backgrounds.
 * `draw` animates the strokes in sequence (used by the intro).
 */
const STAR = "M680 165 L728 300 L872 302 L757 388 L798 525 L680 444 L562 525 L603 388 L488 302 L632 300 Z";
const ease = [0.22, 1, 0.36, 1] as const;

export function BrandMark({ tone = "light", draw = false, size = 40, className = "" }: { tone?: "light" | "dark"; draw?: boolean; size?: number; className?: string }) {
  const navy = tone === "dark" ? "#FFFFFF" : "#16315C";
  const gold = tone === "dark" ? "#E6B954" : "#C9972B";
  const ground = tone === "dark" ? "#16315C" : "#FFFFFF";

  const line = (delay: number, duration = 0.7) =>
    draw
      ? { initial: { pathLength: 0, opacity: 0 }, animate: { pathLength: 1, opacity: 1 }, transition: { pathLength: { delay, duration, ease }, opacity: { delay, duration: 0.01 } } as Transition }
      : {};
  const node = (delay: number) =>
    draw ? { initial: { scale: 0 }, animate: { scale: 1 }, transition: { delay, duration: 0.45, ease } as Transition, style: { transformBox: "fill-box" as const, transformOrigin: "center" } } : {};

  return (
    <svg viewBox="140 120 780 780" width={size} height={size} aria-hidden="true" className={`shrink-0 ${className}`}>
      <g fill="none">
        <motion.path d="M208 182 H520 A 315 315 0 0 1 520 834 H208 Z" stroke={navy} strokeWidth={56} {...line(0, 1.0)} />
        <motion.path d="M372 470 V330 H450" stroke={navy} strokeWidth={40} {...line(0.55, 0.5)} />
        <motion.path d="M345 500 L236 590" stroke={navy} strokeWidth={40} {...line(0.6, 0.4)} />
        <motion.path d="M400 500 L470 545" stroke={navy} strokeWidth={40} {...line(0.6, 0.4)} />
        <motion.path d="M700 490 V520 C700 600 660 660 600 680" stroke={navy} strokeWidth={40} {...line(0.65, 0.5)} />
        <motion.path d="M565 645 L540 610" stroke={navy} strokeWidth={40} {...line(0.75, 0.3)} />
        <motion.path d="M405 690 H560" stroke={navy} strokeWidth={40} {...line(0.7, 0.4)} />
        <motion.path d="M200 830 L690 420" stroke={ground} strokeWidth={80} {...line(0.95, 0.6)} />
        <motion.path d="M200 830 L690 420" stroke={gold} strokeWidth={36} {...line(0.95, 0.6)} />
        <motion.path d="M372 520 V650" stroke={gold} strokeWidth={36} {...line(0.85, 0.35)} />
        <motion.circle cx={372} cy={480} r={42} fill={ground} stroke={navy} strokeWidth={26} {...node(0.8)} />
        <motion.circle cx={372} cy={690} r={42} fill={ground} stroke={gold} strokeWidth={26} {...node(0.9)} />
        <motion.circle cx={600} cy={680} r={42} fill={ground} stroke={navy} strokeWidth={26} {...node(0.95)} />
        <motion.path d={STAR} stroke={ground} strokeWidth={70} {...line(1.3, 0.6)} />
        <motion.path d={STAR} fill={ground} stroke={gold} strokeWidth={32} strokeLinejoin="miter" {...line(1.3, 0.6)} />
      </g>
    </svg>
  );
}

export function Logo({ inverted = false, compact = false }: { inverted?: boolean; compact?: boolean }) {
  return (
    <span className="flex items-center gap-3">
      <BrandMark tone={inverted ? "dark" : "light"} size={compact ? 34 : 42} className={inverted ? "rounded-sm" : ""} />
      <span className="flex flex-col whitespace-nowrap leading-none">
        <span className={`wordmark font-display text-[1.375rem] font-bold leading-none ${inverted ? "!text-white" : "text-navy"}`}>DANOVA</span>
        <span className={`wordmark mt-1.5 whitespace-nowrap text-[0.625rem] font-bold uppercase !tracking-[0.2em] ${inverted ? "text-gold-300" : "text-[#8A661B]"}`}>Talent &amp; Training PLC</span>
      </span>
    </span>
  );
}
