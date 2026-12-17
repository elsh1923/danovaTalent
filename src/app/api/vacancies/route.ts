import { NextResponse } from "next/server";
import { vacancies } from "@/data/vacancies";

export const dynamic = "force-dynamic";

export function GET(req: Request) {
  const url = new URL(req.url);
  const industry = url.searchParams.get("industry");
  const destination = url.searchParams.get("destination");
  const q = (url.searchParams.get("q") ?? "").trim().toLowerCase();

  const results = vacancies.filter(
    (v) =>
      (!industry || industry === "all" || v.industry === industry) &&
      (!destination || destination === "all" || v.destination === destination) &&
      (!q || v.title.en.toLowerCase().includes(q) || v.title.am.includes(q)),
  );
  return NextResponse.json({ results });
}
