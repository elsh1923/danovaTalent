import { createMap } from "svg-dotted-map";
import { RoutesSection, type MapData } from "./RoutesSection";

/*
 * Server component: the dotted map (Magic UI "Dotted Map" approach, MIT, magicui.design) is computed
 * at build time, so the world geometry from svg-dotted-map never ships to the browser.
 */

const W = 120;
const H = 80;
// East Africa and the Arabian Peninsula
const region = { lat: { min: 2, max: 34 }, lng: { min: 28, max: 62 } };

const places = [
  { key: "addis", lat: 9.03, lng: 38.74 },
  { key: "riyadh", lat: 24.71, lng: 46.68 },
  { key: "doha", lat: 25.29, lng: 51.53 },
  { key: "dubai", lat: 25.2, lng: 55.27 },
] as const;

export function DestinationsMap() {
  const { points, addMarkers } = createMap({ width: W, height: H, mapSamples: 6000, region });
  const markers = addMarkers(places.map((p) => ({ lat: p.lat, lng: p.lng, key: p.key })));

  // Stagger alternate rows for a woven, half-drop texture
  const rows = new Map<number, number>();
  [...new Set(points.map((p) => p.y))].sort((a, b) => a - b).forEach((y, i) => rows.set(y, i));
  const xs = [...new Set(points.map((p) => p.x))].sort((a, b) => a - b);
  const step = xs.length > 1 ? Math.min(...xs.slice(1).map((x, i) => x - xs[i]).filter((d) => d > 0)) : 1;
  const shift = (x: number, y: number) => x + ((rows.get(y) ?? 0) % 2 ? step / 2 : 0);

  const data: MapData = {
    width: W,
    height: H,
    dots: points.map((p) => [+shift(p.x, p.y).toFixed(2), +p.y.toFixed(2)] as [number, number]),
    places: markers.map((m) => ({ key: m.key as MapData["places"][number]["key"], x: +m.x.toFixed(2), y: +m.y.toFixed(2) })),
  };
  return <RoutesSection data={data} />;
}
