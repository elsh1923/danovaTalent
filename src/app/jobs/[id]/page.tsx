import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { supabaseConfigured } from "@/lib/supabase/env";
import { JobView, type PublicJob } from "@/components/jobs/JobView";
import { applicationRef } from "@/data/apply";

export const dynamic = "force-dynamic";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function load(id: string) {
  if (!supabaseConfigured || !UUID.test(id)) return { job: null, supabase: null };
  const supabase = await createClient();
  const { data } = await supabase
    .from("vacancies")
    .select("id,title_en,title_am,title_ar,industry,destination,location_en,location_am,location_ar,contract_en,contract_am,contract_ar,description,apply_url,closes_on")
    .eq("id", id)
    .eq("status", "published")
    .maybeSingle();
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Addis_Ababa" }).format(new Date());
  if (!data || (data.closes_on && data.closes_on < today)) return { job: null, supabase };
  const job: PublicJob = {
    id: data.id,
    title: { en: data.title_en, am: data.title_am, ar: data.title_ar ?? undefined },
    location: { en: data.location_en, am: data.location_am, ar: data.location_ar ?? undefined },
    contract: { en: data.contract_en, am: data.contract_am, ar: data.contract_ar ?? undefined },
    industry: data.industry,
    destination: data.destination,
    description: data.description,
    applyUrl: data.apply_url && /^https?:\/\//.test(data.apply_url) ? data.apply_url : null,
    closesOn: data.closes_on,
  };
  return { job, supabase };
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { job } = await load((await params).id);
  return job
    ? { title: `${job.title.en} | Danova Talent`, description: `${job.title.en} · ${job.location.en} · ${job.contract.en}. Apply through Danova Talent and Training PLC.` }
    : { title: "Job not found | Danova Talent", robots: { index: false } };
}

export default async function JobPage({ params }: { params: Promise<{ id: string }> }) {
  const { job, supabase } = await load((await params).id);
  const user = supabase ? (await supabase.auth.getUser()).data.user : null;

  let existing: { reference: string; status: string } | null = null;
  if (job && user && supabase) {
    const { data } = await supabase.from("applications").select("id,status").eq("vacancy_id", job.id).eq("user_id", user.id).maybeSingle();
    if (data) existing = { reference: applicationRef(data.id), status: data.status };
  }

  return <JobView job={job} userEmail={user?.email ?? null} signedIn={!!user} existing={existing} />;
}
