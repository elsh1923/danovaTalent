"use client";

import { createContext, useCallback, useContext, useEffect, useRef, type ReactNode } from "react";
import Lenis from "lenis";
import { MotionConfig } from "motion/react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

type ScrollTo = (target: string | HTMLElement | number, opts?: { offset?: number }) => void;
const ScrollCtx = createContext<{ scrollTo: ScrollTo; stop: () => void; start: () => void }>({
  scrollTo: () => {},
  stop: () => {},
  start: () => {},
});

/** Compact sticky header height (published by the Navbar as --header-h), used as the anchor offset. */
export const headerH = () =>
  typeof window === "undefined" ? 68 : parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 68;
const anchorOffset = () => -(headerH() + 8);

/**
 * One smooth-scroll system for the whole site:
 * Lenis drives the scroll position, GSAP's ticker drives Lenis (single rAF loop),
 * and every Lenis frame updates ScrollTrigger. Disabled for reduced motion and touch,
 * where native scrolling is better.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;

    let lenis: Lenis | null = null;
    let tick: ((time: number) => void) | null = null;

    if (!reduced && !coarse) {
      lenis = new Lenis({ duration: 1.1, easing: (t) => 1 - Math.pow(1 - t, 4), autoRaf: false });
      lenisRef.current = lenis;
      lenis.on("scroll", ScrollTrigger.update);
      tick = (time: number) => lenis!.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      document.documentElement.classList.add("lenis-on");
    }

    // In-page anchors: glide with Lenis and land just below the sticky header.
    const onClick = (e: MouseEvent) => {
      if (!lenis || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
      const id = a?.getAttribute("href");
      if (!a || !id || id === "#") return;
      const target = document.querySelector<HTMLElement>(id);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(id === "#main" ? 0 : target, { offset: anchorOffset() });
      history.replaceState(null, "", id);
      if (id === "#main") target.focus({ preventScroll: true });
    };
    document.addEventListener("click", onClick);

    // Pause non-essential motion while the tab is hidden.
    const onVisibility = () => {
      if (document.hidden) { gsap.globalTimeline.pause(); lenis?.stop(); }
      else { gsap.globalTimeline.resume(); lenis?.start(); }
    };
    document.addEventListener("visibilitychange", onVisibility);

    // Fonts and images change layout after load: refresh trigger positions once settled.
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    document.fonts?.ready.then(refresh).catch(() => {});

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      document.removeEventListener("click", onClick);
      window.removeEventListener("load", refresh);
      if (tick) gsap.ticker.remove(tick);
      lenis?.destroy();
      lenisRef.current = null;
      document.documentElement.classList.remove("lenis-on");
    };
  }, []);

  const scrollTo = useCallback<ScrollTo>((target, opts) => {
    const offset = opts?.offset ?? anchorOffset();
    if (lenisRef.current) { lenisRef.current.scrollTo(target, { offset }); return; }
    const el = typeof target === "string" ? document.querySelector<HTMLElement>(target) : typeof target === "number" ? null : target;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const top = typeof target === "number" ? target : el ? el.getBoundingClientRect().top + window.scrollY + offset : null;
    if (top !== null) window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
  }, []);
  const stop = useCallback(() => lenisRef.current?.stop(), []);
  const start = useCallback(() => lenisRef.current?.start(), []);

  return (
    <ScrollCtx.Provider value={{ scrollTo, stop, start }}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </ScrollCtx.Provider>
  );
}

export const useSmoothScroll = () => useContext(ScrollCtx);
