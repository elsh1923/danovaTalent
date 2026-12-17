"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { insights, ui } from "@/data/sections";
import { EASE } from "@/lib/motion";
import { useLang } from "./LanguageProvider";
import { Eyebrow, MaskLines } from "./motion/primitives";
import { deckle } from "./craft/Paper";

const SW = 1.5;
const EDGES = [41, 42, 43, 44, 45, 46].map((s) => deckle(s, 4));

/**
 * Editorial carousel: native horizontal scroll-snap (touch/trackpad), mouse drag with momentum,
 * prev/next arrows and pagination dots. Direction-aware for Arabic.
 */
export function InsightsCarousel() {
  const { t, dir } = useLang();
  const track = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const [dragging, setDragging] = useState(false);
  const drag = useRef({ down: false, x: 0, left: 0, moved: 0, v: 0, lastX: 0, lastT: 0 });
  const n = insights.items.length;

  const cards = () => Array.from(track.current?.children ?? []) as HTMLElement[];

  // Which card is nearest the start edge
  const update = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const pos = Math.abs(el.scrollLeft); // RTL scrollLeft is negative in modern browsers
    setAtStart(pos < 4);
    setAtEnd(pos > max - 4);
    const cs = cards();
    const w = cs[0]?.offsetWidth ?? 1;
    const gap = cs[1] ? Math.abs(cs[1].offsetLeft - cs[0].offsetLeft) - w : 0;
    setPage(pos > max - 4 ? n - 1 : Math.round(pos / (w + gap)));
  }, [n]);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => { el.removeEventListener("scroll", update); window.removeEventListener("resize", update); };
  }, [update, dir]);

  const goTo = (i: number) => {
    const el = track.current;
    const c = cards()[Math.max(0, Math.min(n - 1, i))];
    if (!el || !c) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // offset of the card relative to the track's start edge, sign-adjusted for RTL
    const start = dir === "rtl" ? el.getBoundingClientRect().right - c.getBoundingClientRect().right : c.getBoundingClientRect().left - el.getBoundingClientRect().left;
    const target = Math.abs(el.scrollLeft) + start;
    el.scrollTo({ left: dir === "rtl" ? -target : target, behavior: reduced ? "auto" : "smooth" });
  };

  // Mouse drag (touch uses native scrolling)
  const onDown = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !track.current) return;
    drag.current = { down: true, x: e.clientX, left: track.current.scrollLeft, moved: 0, v: 0, lastX: e.clientX, lastT: performance.now() };
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    const el = track.current;
    if (!d.down || !el) return;
    const dx = e.clientX - d.x;
    d.moved = Math.max(d.moved, Math.abs(dx));
    if (d.moved > 5 && !dragging) { setDragging(true); el.setPointerCapture(e.pointerId); }
    el.scrollLeft = d.left - dx;
    const now = performance.now();
    d.v = (e.clientX - d.lastX) / Math.max(1, now - d.lastT);
    d.lastX = e.clientX; d.lastT = now;
  };
  const onUp = () => {
    const d = drag.current;
    if (!d.down) return;
    d.down = false;
    if (!dragging) return;
    setDragging(false);
    // fling: project velocity forward, then snap to nearest card
    const el = track.current!;
    const projected = Math.abs(el.scrollLeft) - d.v * 220 * (dir === "rtl" ? -1 : 1);
    const cs = cards();
    const w = (cs[1]?.offsetLeft ?? 0) - (cs[0]?.offsetLeft ?? 0);
    goTo(Math.round(projected / Math.abs(w || 1)));
  };

  const Prev = dir === "rtl" ? ArrowRight : ArrowLeft;
  const Next = dir === "rtl" ? ArrowLeft : ArrowRight;

  return (
    <section id="insights" aria-labelledby="ins-title" aria-roledescription="carousel" className="paper overflow-hidden border-t border-line bg-white py-20 md:py-28">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <Eyebrow>{t(insights.eyebrow)}</Eyebrow>
            <MaskLines as="h2" id="ins-title" className="mt-5 max-w-[24ch] text-4xl leading-[1.08] md:text-5xl" lines={[t(insights.heading)]} />
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => goTo(page - 1)} disabled={atStart} aria-label={t(ui.previous)} className="carousel-btn">
              <Prev size={20} strokeWidth={SW} aria-hidden className="no-flip" />
            </button>
            <button type="button" onClick={() => goTo(page + 1)} disabled={atEnd} aria-label={t(ui.next)} className="carousel-btn">
              <Next size={20} strokeWidth={SW} aria-hidden className="no-flip" />
            </button>
          </div>
        </div>
      </div>

      {/* Track bleeds to the viewport edge on the end side */}
      <div
        ref={track}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onPointerLeave={onUp}
        onClickCapture={(e) => { if (drag.current.moved > 5) { e.preventDefault(); e.stopPropagation(); drag.current.moved = 0; } }}
        className={`insights-track mt-12 flex gap-6 overflow-x-auto pb-4 [scrollbar-width:none] ${dragging ? "cursor-grabbing select-none [scroll-snap-type:none]" : "cursor-grab snap-x snap-mandatory"}`}
      >
        {insights.items.map((it, i) => (
          <motion.article
            key={it.title.en}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} / ${n}`}
            className="group relative w-[84vw] shrink-0 snap-start sm:w-[380px] lg:w-[420px]"
            initial={{ opacity: 0, x: dir === "rtl" ? -40 : 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.8, ease: EASE, delay: Math.min(i, 3) * 0.08 }}
          >
            <a href="#contact" draggable={false} className="block">
              <div className="relative aspect-[4/3] overflow-hidden bg-surface" style={{ clipPath: EDGES[i % EDGES.length] }}>
                <Image src={it.image} alt="" fill draggable={false} sizes="(min-width:1024px) 420px, 84vw" className="object-cover transition-transform duration-[1000ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]" />
                <span aria-hidden className="absolute inset-0 bg-navy/0 transition-colors duration-500 group-hover:bg-navy/15" />
                <span className="absolute start-0 top-0 bg-white px-3 py-1.5 text-xs font-semibold text-navy">{t(it.category)}</span>
              </div>
              <div className="relative border-b border-line pb-6 pt-5">
                <h3 className="text-xl leading-snug transition-colors duration-300 group-hover:text-navy-900">{t(it.title)}</h3>
                <p className="mt-3 text-sm text-slate-600">{t(it.summary)}</p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-navy">
                  {t(it.action)}
                  <ArrowUpRight size={16} strokeWidth={SW} aria-hidden className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </span>
                <span aria-hidden className="absolute inset-x-0 -bottom-px h-[2px] origin-left scale-x-0 bg-gold transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100 rtl:origin-right" />
              </div>
            </a>
          </motion.article>
        ))}
        <span aria-hidden className="w-px shrink-0" />
      </div>

      <div className="container-x mt-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1" role="group" aria-label={t(ui.goToSlide)}>
          {insights.items.map((it, i) => (
            <button key={it.title.en} type="button" onClick={() => goTo(i)} aria-label={`${t(ui.goToSlide)} ${i + 1}`} aria-current={page === i ? "true" : undefined} className="flex h-11 w-9 items-center justify-center">
              <span className={`block h-[3px] transition-all duration-500 ${page === i ? "w-7 bg-gold" : "w-3 bg-slate-300 hover:bg-slate-400"}`} />
            </button>
          ))}
          <span className="tnum ltr ms-3 text-sm text-slate-600">{String(page + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}</span>
        </div>
        <a href="#contact" className="group/a inline-flex min-h-[44px] items-center gap-2 font-semibold text-navy">
          {t(insights.all)} <ArrowRight size={18} strokeWidth={SW} aria-hidden className="transition-transform duration-300 group-hover/a:translate-x-1" />
        </a>
      </div>
    </section>
  );
}
