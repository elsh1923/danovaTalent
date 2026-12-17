"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { destinations, routes } from "@/data/sections";
import { EASE } from "@/lib/motion";
import { useLang } from "../LanguageProvider";
import { Eyebrow, MaskLines, Reveal } from "../motion/primitives";
import { deckle } from "./Paper";
import { TibebCorner } from "./Tibeb";

type PlaceKey = "addis" | "riyadh" | "doha" | "dubai";
export interface MapData {
  width: number;
  height: number;
  dots: [number, number][];
  places: { key: PlaceKey; x: number; y: number }[];
}

const COUNTRY: Record<PlaceKey, string> = { addis: "ethiopia", riyadh: "saudi", doha: "qatar", dubai: "uae" };
const ORDER: PlaceKey[] = ["addis", "dubai", "riyadh", "doha"];
const FRAME = deckle(23, 6);

/** Quadratic arc from Addis that bows up and away, like a thread pulled across the map. */
function arc(a: { x: number; y: number }, b: { x: number; y: number }) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const len = Math.hypot(dx, dy);
  let nx = -dy / len, ny = dx / len;
  if (ny > 0) { nx = -nx; ny = -ny; } // always bow upwards
  const k = len * 0.3;
  const cx = (a.x + b.x) / 2 + nx * k, cy = (a.y + b.y) / 2 + ny * k;
  return `M${a.x} ${a.y} Q${cx.toFixed(2)} ${cy.toFixed(2)} ${b.x} ${b.y}`;
}

export function RoutesSection({ data }: { data: MapData }) {
  const { t } = useLang();
  const reduced = useReducedMotion();
  const section = useRef<HTMLElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInView = useInView(mapRef, { once: true, amount: 0.35 });
  const [active, setActive] = useState<PlaceKey | null>(null);

  const { scrollYProgress } = useScroll({ target: mapRef, offset: ["start 85%", "center 45%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 26 });

  const byKey = Object.fromEntries(data.places.map((p) => [p.key, p])) as Record<PlaceKey, MapData["places"][number]>;
  const addis = byKey.addis;
  const targets = (["dubai", "riyadh", "doha"] as const).filter((k) => byKey[k]);

  return (
    <section ref={section} id="routes" aria-labelledby="routes-title" className="paper relative overflow-hidden bg-surface py-20 md:py-28">
      <div className="container-x grid items-center gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Eyebrow>{t(routes.eyebrow)}</Eyebrow>
          <MaskLines as="h2" id="routes-title" className="mt-5 text-4xl leading-[1.08] md:text-5xl" lines={[t(routes.heading)]} />
          <Reveal delay={0.1}><p className="mt-6 text-ink">{t(routes.lead)}</p></Reveal>

          <ul className="mt-9 border-t border-line" onMouseLeave={() => setActive(null)}>
            {ORDER.map((k, i) => {
              const country = destinations.find((d) => d.key === COUNTRY[k])!;
              const on = active === k;
              return (
                <motion.li
                  key={k}
                  className="border-b border-line"
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.8 }}
                  transition={{ duration: 0.6, ease: EASE, delay: i * 0.07 }}
                >
                  <button
                    type="button"
                    onMouseEnter={() => setActive(k)}
                    onFocus={() => setActive(k)}
                    onBlur={() => setActive(null)}
                    aria-pressed={on}
                    className="group relative flex min-h-[64px] w-full items-center gap-5 text-start"
                  >
                    <span aria-hidden className={`absolute inset-y-3 start-0 w-[3px] origin-top bg-gold transition-transform duration-500 ${on ? "scale-y-100" : "scale-y-0"}`} />
                    <span className={`tnum ltr w-10 ps-4 text-xs font-bold transition-colors duration-300 ${on ? "text-gold-600" : "text-slate-400"}`}>{String(i + 1).padStart(2, "0")}</span>
                    <span className="flex-1">
                      <span className={`block font-display text-xl font-semibold transition-transform duration-500 ${on ? "translate-x-1 rtl:-translate-x-1" : ""} text-navy`}>{t(routes.cities[k])}</span>
                      <span className="block text-sm text-slate-600">{t(country.label)}</span>
                    </span>
                    <span className={`text-xs font-semibold uppercase tracking-[0.12em] ${k === "addis" ? "text-navy" : "text-gold-600"}`}>
                      {k === "addis" ? t(routes.headOffice) : t(routes.overseas)}
                    </span>
                  </button>
                </motion.li>
              );
            })}
          </ul>
        </div>

        {/* The map, printed on a torn card and pinned to the page */}
        <div className="relative lg:col-span-7">
          <motion.div
            ref={mapRef}
            className="relative mx-auto max-w-[720px] [filter:drop-shadow(0_24px_30px_rgba(22,49,92,0.22))]"
            initial={{ opacity: 0, rotate: reduced ? -1 : 1.5, y: 30 }}
            whileInView={{ opacity: 1, rotate: -1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 1.1, ease: EASE }}
          >
            <span aria-hidden className="absolute -top-3 start-1/2 z-[3] h-7 w-28 -translate-x-1/2 rotate-[-3deg] bg-[#efe6cf]/80 shadow-[0_1px_2px_rgba(0,0,0,0.08)] rtl:translate-x-1/2" />
            <div className="paper relative bg-white p-6 md:p-9" style={{ clipPath: FRAME }}>
              <div dir="ltr" className="relative" role="img" aria-label={`${t(routes.cities.addis)} → ${t(routes.cities.dubai)}, ${t(routes.cities.riyadh)}, ${t(routes.cities.doha)}`}>
                <svg viewBox={`0 0 ${data.width} ${data.height}`} className="block h-auto w-full" aria-hidden>
                  <defs>
                    <mask id="routes-reveal" maskUnits="userSpaceOnUse">
                      <motion.circle
                        cx={addis.x}
                        cy={addis.y}
                        fill="white"
                        initial={{ r: reduced ? 200 : 0 }}
                        animate={{ r: mapInView ? 200 : reduced ? 200 : 0 }}
                        transition={{ duration: 2.2, ease: EASE }}
                      />
                    </mask>
                  </defs>
                  <g mask="url(#routes-reveal)" fill="#16315C" opacity={0.28}>
                    {data.dots.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={0.32} />)}
                  </g>

                  {targets.map((k, i) => (
                    <Route key={k} d={arc(addis, byKey[k])} progress={progress} index={i} reduced={!!reduced} dim={active !== null && active !== k && active !== "addis"} hot={active === k} />
                  ))}

                  {/* head office */}
                  <g>
                    <circle cx={addis.x} cy={addis.y} r={1.1} fill="#C9972B" className="pulse-ring" />
                    <rect x={addis.x - 1.1} y={addis.y - 1.1} width={2.2} height={2.2} fill="#16315C" transform={`rotate(45 ${addis.x} ${addis.y})`} />
                  </g>
                </svg>

                {/* HTML labels: crisp type in every script */}
                {data.places.map((p) => (
                  <span
                    key={p.key}
                    className={`pointer-events-none absolute whitespace-nowrap text-[11px] font-semibold transition-colors duration-300 md:text-xs ${active === p.key ? "text-gold-600" : "text-navy"}`}
                    style={{ left: `${(p.x / data.width) * 100}%`, top: `${(p.y / data.height) * 100}%`, transform: p.key === "addis" ? "translate(-50%, 70%)" : p.key === "riyadh" ? "translate(-105%, 60%)" : p.key === "doha" ? "translate(-30%, -170%)" : "translate(12%, 50%)" }}
                  >
                    {t(routes.cities[p.key])}
                  </span>
                ))}
              </div>
            </div>
            <TibebCorner className="absolute -start-3 -top-3 z-[3]" />
            <TibebCorner className="absolute -bottom-3 -end-3 z-[3]" flip />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/** One stitched route: a dashed gold thread revealed along its length by scroll, with a needle at its tip. */
function Route({ d, progress, index, reduced, dim, hot }: { d: string; progress: MotionValue<number>; index: number; reduced: boolean; dim: boolean; hot: boolean }) {
  const pathRef = useRef<SVGPathElement>(null);
  const start = index * 0.12;
  const local = useTransform(progress, [start, start + 0.6], [reduced ? 1 : 0, 1], { clamp: true });
  const cx = useMotionValue(0), cy = useMotionValue(0);
  const needle = useTransform(local, [0, 0.02, 0.97, 1], [0, 1, 1, 0]);
  const arrived = useTransform(local, [0.97, 1], [0, 1]);
  const [len, setLen] = useState(0);
  const id = `route-mask-${index}`;

  useEffect(() => { if (pathRef.current) setLen(pathRef.current.getTotalLength()); }, [d]);
  const place = (v: number) => {
    const el = pathRef.current;
    if (!el || !len) return;
    const pt = el.getPointAtLength(v * len);
    cx.set(pt.x); cy.set(pt.y);
  };
  useMotionValueEvent(local, "change", place);
  useEffect(() => { place(local.get()); }); // initial position

  const end = d.split(" ").slice(-2).map(Number);

  return (
    <g style={{ opacity: dim ? 0.3 : 1, transition: "opacity 300ms" }}>
      <defs>
        <mask id={id} maskUnits="userSpaceOnUse">
          <motion.path d={d} fill="none" stroke="white" strokeWidth={2} style={{ pathLength: local }} />
        </mask>
      </defs>
      {/* hidden geometry for measuring */}
      <path ref={pathRef} d={d} fill="none" stroke="none" />
      <path d={d} fill="none" stroke="#C9972B" strokeWidth={hot ? 0.75 : 0.5} strokeDasharray="1.4 0.9" strokeLinecap="round" mask={`url(#${id})`} style={{ transition: "stroke-width 300ms" }} />
      <motion.circle cx={cx} cy={cy} r={0.75} fill="#16315C" style={{ opacity: needle }} />
      <motion.g style={{ opacity: arrived }}>
        <circle cx={end[0]} cy={end[1]} r={1} fill="#C9972B" className="pulse-ring" />
        <circle cx={end[0]} cy={end[1]} r={1} fill="#C9972B" />
      </motion.g>
    </g>
  );
}
