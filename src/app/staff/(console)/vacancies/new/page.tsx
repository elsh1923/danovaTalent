import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { VacancyForm, type VacancyDraft } from "@/components/staff/VacancyForm";
import { destinationFromCountry, getStaffSession, requestRef } from "@/lib/staff";

export default async function NewVacancy({ searchParams }: { searchParams: Promise<{ from?: string }> }) {
  const { from } = await searchParams;
  const { supabase } = await getStaffSession();

  let draft: VacancyDraft = {};
  let source: { id: string; ref: string; company: string } | undefined;

  if (from && /^[0-9a-f-]{36}$/i.test(from)) {
    const { data: r } = await supabase
      .from("manpower_requests")
      .select("id, company_name, country, role_title, industry, headcount, certifications, languages, start_by")
      .eq("id", from)
      .maybeSingle();
    if (r) {
      source = { id: r.id, ref: requestRef(r.id), company: r.company_name };
      const reqs = [
        r.certifications && `Certificates / licences: ${r.certifications}`,
        r.languages && `Languages: ${r.languages}`,
        `Positions: ${r.headcount}`,
        r.start_by && `Start by: ${r.start_by}`,
      ].filter(Boolean);
      // Only role facts are copied; the employer's name and contact details stay private
      draft = {
        title_en: r.role_title,
        industry: r.industry ?? undefined,
        destination: destinationFromCountry(r.country),
        location_en: r.country,
        description: reqs.join("\n"),
      };
    }
  }

  return (
    <>
      <Link href={source ? `/staff/requests/${source.id}` : "/staff/vacancies"} className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-slate-600 hover:text-navy">
        <ArrowLeft size={16} aria-hidden /> {source ? `Back to request ${source.ref}` : "All vacancies"}
      </Link>
      <h1 className="mt-2 border-b border-line pb-6 text-2xl font-bold md:text-[1.75rem]">New vacancy</h1>
      <VacancyForm draft={draft} source={source} />
    </>
  );
}
