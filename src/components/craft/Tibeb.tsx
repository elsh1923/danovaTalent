"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { useInView } from "motion/react";
import { useLang } from "../LanguageProvider";

/**
 * Tibeb: the woven border found on habesha kemis and netela.
 * A band of diamonds, crosses and cross-stitches that "stitches" itself in: every motif is its own
 * stroked path (pathLength = 1), revealed by a CSS dash-offset transition with a staggered delay
 * that runs from the reading-start edge. CSS-only animation keeps it cheap and lets the global
 * reduced-motion rule switch it off.
 */

type Tone = "light" | "dark";
type Orientation = "horizontal" | "vertical";

const UNIT = 36; // motif width
const H = 22; // band thickness

const palette: Record<Tone, { diamond: string; inner: string; stitch: string; rail: string }> = {
  light: { diamond: "#C9972B", inner: "#16315C", stitch: "#16315C", rail: "#16315C" },
  dark: { diamond: "#E6B954", inner: "#FFFFFF", stitch: "rgba(255,255,255,0.55)", rail: "#C9972B" },
};

/** Build the motif paths for `n` units. Coordinates are written once and swapped for vertical bands. */
function motifs(n: number, vertical: boolean) {
  const p = (x: number, y: number) => (vertical ? `${y} ${x}` : `${x} ${y}`);
  const units = Array.from({ length: n }, (_, i) => {
    const o = i * UNIT;
    return {
      diamond: `M${p(o + 18, 3)}L${p(o + 29, 11)}L${p(o + 18, 19)}L${p(o + 7, 11)}Z`,
      inner: `M${p(o + 18, 7.5)}L${p(o + 21.5, 11)}L${p(o + 18, 14.5)}L${p(o + 14.5, 11)}Z`,
      stitch: `M${p(o - 2.5, 8)}L${p(o + 2.5, 14)}M${p(o + 2.5, 8)}L${p(o - 2.5, 14)}`,
    };
  });
  const len = n * UNIT;
  const rails = [`M${p(0, 0.75)}L${p(len, 0.75)}`, `M${p(0, H - 0.75)}L${p(len, H - 0.75)}`];
  return { units, rails, len };
}

export function TibebBand({
  tone = "light",
  orientation = "horizontal",
  units: fixedUnits,
  className = "",
  scale = 1,
  stagger = 28,
  delay = 0,
  play,
  style,
}: {
  tone?: Tone;
  orientation?: Orientation;
  /** fixed number of motifs; otherwise the band fills its container */
  units?: number;
  className?: string;
  /** size multiplier for the motif */
  scale?: number;
  /** ms between motifs */
  stagger?: number;
  /** ms before the first motif */
  delay?: number;
  /** controlled mode; otherwise stitches in when scrolled into view */
  play?: boolean;
  style?: CSSProperties;
}) {
  const { dir } = useLang();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const [fill, setFill] = useState(fixedUnits ?? 0);
  const vertical = orientation === "vertical";

  // Fill the container with whole motifs
  useEffect(() => {
    if (fixedUnits) return;
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const length = vertical ? el.clientHeight : el.clientWidth;
      setFill(Math.max(1, Math.ceil(length / (UNIT * scale))));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [fixedUnits, vertical, scale]);

  const n = fixedUnits ?? fill;
  const { units, rails, len } = useMemo(() => motifs(n, vertical), [n, vertical]);
  const c = palette[tone];
  const drawn = play ?? inView;
  // Weave from the reading-start edge (right in Arabic)
  const order = (i: number) => (dir === "rtl" && !vertical ? n - 1 - i : i);

  const box = vertical
    ? { width: H * scale, height: fixedUnits ? len * scale : "100%" }
    : { width: fixedUnits ? len * scale : "100%", height: H * scale };

  return (
    <div ref={ref} aria-hidden className={`tibeb pointer-events-none overflow-hidden ${drawn ? "drawn" : ""} ${className}`} style={{ ...box, ...style }}>
      {n > 0 && (
        <svg
          viewBox={vertical ? `0 0 ${H} ${len}` : `0 0 ${len} ${H}`}
          width={vertical ? H * scale : len * scale}
          height={vertical ? len * scale : H * scale}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="block"
        >
          {rails.map((d, i) => (
            <path key={i} d={d} pathLength={1} stroke={c.rail} strokeWidth={1} style={{ "--d": delay } as CSSProperties} className="rail" />
          ))}
          {units.map((u, i) => {
            const d = delay + order(i) * stagger;
            return (
              <g key={i}>
                <path d={u.diamond} pathLength={1} stroke={c.diamond} strokeWidth={1.6} style={{ "--d": d } as CSSProperties} />
                <path d={u.inner} pathLength={1} stroke={c.inner} strokeWidth={1.2} style={{ "--d": d + 140 } as CSSProperties} />
                {i > 0 && <path d={u.stitch} pathLength={1} stroke={c.stitch} strokeWidth={1} style={{ "--d": d + 60 } as CSSProperties} />}
              </g>
            );
          })}
        </svg>
      )}
    </div>
  );
}

/** A stepped, woven corner ornament for photo frames. */
export function TibebCorner({ tone = "light", className = "", flip = false }: { tone?: Tone; className?: string; flip?: boolean }) {
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.8 });
  const c = palette[tone];
  return (
    <svg
      ref={ref}
      aria-hidden
      viewBox="0 0 64 64"
      width={64}
      height={64}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`tibeb pointer-events-none ${inView ? "drawn" : ""} ${className}`}
      style={flip ? { transform: "scale(-1,-1)" } : undefined}
    >
      <path d="M2 62 V2 H62" pathLength={1} stroke={c.rail} strokeWidth={1.5} />
      <path d="M8 56 V8 H56" pathLength={1} stroke={c.diamond} strokeWidth={1.5} style={{ "--d": 120 } as CSSProperties} />
      <path d="M8 20 L14 14 L20 20 L14 26 Z M20 8 L26 14 L20 20 L14 14 Z" pathLength={1} stroke={c.diamond} strokeWidth={1.5} style={{ "--d": 260 } as CSSProperties} />
      <path d="M14 32 L18 36 L14 40 L10 36 Z M32 14 L36 18 L32 22 L28 18 Z" pathLength={1} stroke={c.inner} strokeWidth={1.2} style={{ "--d": 380 } as CSSProperties} />
      <path d="M14 46 V50 M46 14 H50" pathLength={1} stroke={c.stitch} strokeWidth={1.2} style={{ "--d": 480 } as CSSProperties} />
    </svg>
  );
}
