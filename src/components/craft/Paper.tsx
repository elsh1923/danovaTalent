/**
 * Paper craft: torn section edges and deckled (hand-torn) photo borders.
 * Shapes come from a seeded generator, so server and client render identical markup.
 */

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * clip-path polygon with irregular, fibrous edges, like a photo printed on handmade paper.
 * `amp` is the deepest bite into the image in px.
 */
export function deckle(seed = 1, amp = 5, steps = 46): string {
  const r = rng(seed);
  // smooth noise: blend a slow wave with fine jitter so edges read as torn fibre, not zig-zag
  const edge = () => {
    const phase = r() * Math.PI * 2;
    const freq = 2 + r() * 3;
    return (t: number) => {
      const slow = (Math.sin(t * freq * Math.PI + phase) + 1) / 2;
      return (slow * 0.55 + r() * 0.45) * amp;
    };
  };
  const top = edge(), right = edge(), bottom = edge(), left = edge();
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) { const t = i / steps; pts.push(`${(t * 100).toFixed(2)}% ${top(t).toFixed(1)}px`); }
  for (let i = 1; i <= steps; i++) { const t = i / steps; pts.push(`calc(100% - ${right(t).toFixed(1)}px) ${(t * 100).toFixed(2)}%`); }
  for (let i = steps - 1; i >= 0; i--) { const t = i / steps; pts.push(`${(t * 100).toFixed(2)}% calc(100% - ${bottom(t).toFixed(1)}px)`); }
  for (let i = steps - 1; i >= 1; i--) { const t = i / steps; pts.push(`${left(t).toFixed(1)}px ${(t * 100).toFixed(2)}%`); }
  return `polygon(${pts.join(",")})`;
}

/** SVG path for a torn paper edge across a 1440 × h box (scaled to any width). */
function tornPath(seed: number, h: number, side: "top" | "bottom") {
  const r = rng(seed);
  const W = 1440;
  const pts: [number, number][] = [];
  let x = 0;
  let y = h * 0.5;
  while (x <= W) {
    pts.push([x, y]);
    x += 6 + r() * 22;
    // mostly small fibre-like steps, with the occasional deeper tear
    const big = r() < 0.12;
    y = Math.min(h - 1, Math.max(1, y + (r() - 0.5) * (big ? h * 0.9 : h * 0.35)));
  }
  pts.push([W, y]);
  const line = pts.map(([px, py]) => `${px.toFixed(1)} ${py.toFixed(1)}`).join(" L");
  return side === "top" ? `M0 ${h} L${line} L${W} ${h} Z` : `M0 0 L${line} L${W} 0 Z`;
}

/**
 * A torn edge in the section's own colour, overlapping the section above (side="top")
 * or below (side="bottom"), with a soft paper shadow.
 */
export function TornEdge({
  color, side = "top", seed = 7, height = 26, className = "",
}: { color: string; side?: "top" | "bottom"; seed?: number; height?: number; className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox={`0 0 1440 ${height}`}
      preserveAspectRatio="none"
      className={`torn-edge pointer-events-none absolute inset-x-0 z-[2] block w-full ${side === "top" ? "bottom-full -mb-px" : "top-full -mt-px"} ${className}`}
      style={{ height }}
    >
      <path d={tornPath(seed, height, side)} fill={color} />
    </svg>
  );
}
