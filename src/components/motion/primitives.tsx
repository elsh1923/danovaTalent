"use client";

import { useRef, type ReactNode } from "react";
import Image from "next/image";
import { motion, useInView, useReducedMotion, useScroll, useTransform, type Variants } from "motion/react";
import { EASE, useMedia, BP } from "@/lib/motion";
import { deckle as deckleClip } from "../craft/Paper";
import { TibebBand } from "../craft/Tibeb";

/* ───────── Reveal: one element rising into place when it enters the viewport ───────── */
export function Reveal({
  children, delay = 0, y = 28, className = "", as = "div", amount = 0.35,
}: { children: ReactNode; delay?: number; y?: number; className?: string; as?: "div" | "li" | "p" | "span"; amount?: number }) {
  const M = motion[as] as typeof motion.div;
  return (
    <M
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount }}
      transition={{ duration: 0.8, ease: EASE, delay }}
    >
      {children}
    </M>
  );
}

/* ───────── Stagger: children reveal one after another ───────── */
export const staggerParent = (stagger = 0.08, delayChildren = 0): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: stagger, delayChildren } },
});
export const riseChild: Variants = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
};

export function Stagger({
  children, className = "", stagger = 0.08, delay = 0, as = "div", amount = 0.25,
}: { children: ReactNode; className?: string; stagger?: number; delay?: number; as?: "div" | "ul" | "ol" | "dl"; amount?: number }) {
  const M = motion[as] as typeof motion.div;
  return (
    <M className={className} variants={staggerParent(stagger, delay)} initial="hidden" whileInView="show" viewport={{ once: true, amount }}>
      {children}
    </M>
  );
}
export function StaggerItem({ children, className = "", as = "div" }: { children: ReactNode; className?: string; as?: "div" | "li" | "dt" | "dd" }) {
  const M = motion[as] as typeof motion.div;
  return <M className={className} variants={riseChild}>{children}</M>;
}

/* ───────── MaskLines: editorial heading where each line rises out of a mask ─────────
   The in-view trigger sits on the heading itself: the clipped lines are invisible to IntersectionObserver. */
export function MaskLines({
  lines, as = "h2", className = "", lineClassName = "", delay = 0, stagger = 0.1, play, id,
}: {
  lines: ReactNode[]; as?: "h1" | "h2" | "h3" | "p"; className?: string; lineClassName?: string;
  delay?: number; stagger?: number; /** controlled mode (hero): animate when true; otherwise animates in view */ play?: boolean; id?: string;
}) {
  const Tag = motion[as] as typeof motion.h2;
  const controlled = play !== undefined;
  return (
    <Tag
      className={className}
      id={id}
      initial="hidden"
      {...(controlled ? { animate: play ? "show" : "hidden" } : { whileInView: "show", viewport: { once: true, amount: 0.5 } })}
      variants={{ hidden: {}, show: { transition: { staggerChildren: stagger, delayChildren: delay } } }}
    >
      {lines.map((line, i) => (
        <span key={i} className={`block overflow-hidden pb-[0.12em] -mb-[0.12em] ${lineClassName}`}>
          <motion.span
            className="block will-change-transform"
            variants={{ hidden: { y: "110%" }, show: { y: "0%", transition: { duration: 1.0, ease: EASE } } }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

/* ───────── MaskImage: clip-path reveal → optional parallax → optional hover zoom ───────── */
export function MaskImage({
  src, alt, className = "", sizes = "100vw", priority = false, parallax = 0, zoomOnHover = false,
  from = "bottom", play, delay = 0, imgClassName = "", deckle,
}: {
  src: string; alt: string; className?: string; sizes?: string; priority?: boolean;
  /** max parallax travel in % of the frame (desktop only) */ parallax?: number;
  zoomOnHover?: boolean; from?: "bottom" | "left" | "right" | "center";
  /** controlled reveal (hero); otherwise reveals in view */ play?: boolean; delay?: number; imgClassName?: string;
  /** seed for a hand-torn (deckled) paper edge */ deckle?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const desktop = useMedia(BP.desktop);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [`${-parallax}%`, `${parallax}%`]);

  const hidden = { bottom: "inset(100% 0% 0% 0%)", left: "inset(0% 100% 0% 0%)", right: "inset(0% 0% 0% 100%)", center: "inset(18% 18% 18% 18%)" }[from];
  const shown = "inset(0% 0% 0% 0%)";
  // Observe an unclipped wrapper: IntersectionObserver ignores an element hidden by its own clip-path
  const inView = useInView(ref, { once: true, amount: 0.25 });
  const on = play !== undefined ? play : inView;
  const reveal = reduced
    ? {}
    : { initial: { clipPath: hidden }, animate: { clipPath: on ? shown : hidden }, transition: { duration: 1.3, ease: EASE, delay } };
  const settle = reduced
    ? {}
    : { initial: { scale: 1.18 }, animate: { scale: on ? 1 : 1.18 }, transition: { duration: 1.8, ease: EASE, delay } };

  return (
    <div ref={ref} className={`relative ${className}`}>
      <motion.div className={`absolute inset-0 overflow-hidden ${deckle ? "" : "bg-surface"}`} {...reveal}>
        <div className={`absolute inset-0 overflow-hidden ${deckle ? "bg-surface" : ""}`} style={deckle ? { clipPath: deckleClip(deckle, 6) } : undefined}>
          <motion.div className="absolute inset-[-8%]" style={parallax && desktop && !reduced ? { y } : undefined}>
            <motion.div className="absolute inset-0" {...settle}>
              <div className={`absolute inset-0 ${zoomOnHover ? "transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05]" : ""}`}>
                <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={`object-cover ${imgClassName}`} />
              </div>
            </motion.div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}

/* ───────── AccentRule: a gold line that draws itself in ───────── */
export function AccentRule({ className = "", delay = 0, vertical = false }: { className?: string; delay?: number; vertical?: boolean }) {
  return (
    <motion.span
      aria-hidden
      className={`block bg-gold ${vertical ? "origin-top" : "origin-left rtl:origin-right"} ${className}`}
      initial={vertical ? { scaleY: 0 } : { scaleX: 0 }}
      whileInView={vertical ? { scaleY: 1 } : { scaleX: 1 }}
      viewport={{ once: true, amount: 0.8 }}
      transition={{ duration: 0.9, ease: EASE, delay }}
    />
  );
}

/* ───────── Eyebrow with self-drawing underline ───────── */
export function Eyebrow({ children, tone = "light", className = "" }: { children: ReactNode; tone?: "light" | "dark"; className?: string }) {
  return (
    <span className={`inline-flex flex-col gap-2 ${className}`}>
      <span className={`text-xs font-semibold uppercase tracking-[0.16em] ${tone === "dark" ? "text-gold-300" : "text-navy"}`}>{children}</span>
      <TibebBand units={3} scale={0.5} tone={tone} stagger={90} />
    </span>
  );
}
