import { NextResponse } from "next/server";
import type { Vacancy } from "@/data/vacancies";
import { createClient } from "@/lib/supabase/server";
import { supabaseConfigured } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

const INDUSTRIES = ["hospitality", "caregiving", "construction", "corporate", "domestic"] as const;
const DESTINATIONS = ["ethiopia", "uae", "saudi", "qatar", "other"] as const;

interface Row {
  id: string;
  title_en: string; title_am: string; title_ar: string | null;
  industry: Vacancy["industry"]; destination: Vacancy["destination"];
  location_en: string; location_am: string; location_ar: string | null;
  contract_en: string; contract_am: string; contract_ar: string | null;
  apply_url: string | null;
  closes_on: string | null;
}

const toVacancy = (r: Row): Vacancy => ({
  id: r.id,
  title: { en: r.title_en, am: r.title_am, ar: r.title_ar ?? undefined },
  industry: r.industry,
  destination: r.destination,
  location: { en: r.location_en, am: r.location_am, ar: r.location_ar ?? undefined },
  contract: { en: r.contract_en, am: r.contract_am, ar: r.contract_ar ?? undefined },
  href: `/jobs/${r.id}`,
});

/** Published vacancies only (enforced by Row Level Security). Never invents listings. */
export async function GET(req: Request) {
  if (!supabaseConfigured) return NextResponse.json({ results: [] });

  const url = new URL(req.url);
  const industry = url.searchParams.get("industry");
  const destination = url.searchParams.get("destination");
  // strip characters that have meaning in PostgREST filter syntax
  const q = (url.searchParams.get("q") ?? "").replace(/[,()*%\\]/g, " ").trim().slice(0, 80);

  const supabase = await createClient();
  let query = supabase
    .from("vacancies")
    .select("id,title_en,title_am,title_ar,industry,destination,location_en,location_am,location_ar,contract_en,contract_am,contract_ar,apply_url,closes_on")
    .eq("status", "published")
    .order("published_at", { ascending: false, nullsFirst: false })
    .limit(50);

  if (industry && (INDUSTRIES as readonly string[]).includes(industry)) query = query.eq("industry", industry);
  if (destination && (DESTINATIONS as readonly string[]).includes(destination)) query = query.eq("destination", destination);
  if (q) query = query.or(`title_en.ilike.%${q}%,title_am.ilike.%${q}%,title_ar.ilike.%${q}%`);

  const { data, error } = await query;
  if (error) {
    // table not created yet → behave as "no vacancies" instead of breaking the page
    if (error.code === "PGRST205" || error.code === "42P01") return NextResponse.json({ results: [] });
    console.error("[vacancies]", error.code, error.message);
    return NextResponse.json({ error: "unavailable" }, { status: 502 });
  }
  // hide vacancies whose closing date has passed (dates are Addis Ababa calendar days)
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Addis_Ababa" }).format(new Date());
  const open = (data as Row[]).filter((r) => !r.closes_on || r.closes_on >= today);
  return NextResponse.json({ results: open.map(toVacancy) });
}
