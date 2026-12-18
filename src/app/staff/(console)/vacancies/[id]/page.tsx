import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { VacancyForm } from "@/components/staff/VacancyForm";
import { StatusChip } from "@/components/staff/ui";
import { formatDate, getStaffSession, requestRef } from "@/lib/staff";

export default async function EditVacancy({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  const { id } = await params;
  const { saved } = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { supabase } = await getStaffSession();
  const { data: v } = await supabase.from("vacancies").select("*").eq("id", id).maybeSingle();
  if (!v) notFound();

  let source: { id: string; ref: string; company: string } | undefined;
  if (v.source_request_id) {
    const { data: r } = await supabase.from("manpower_requests").select("id, company_name").eq("id", v.source_request_id).maybeSingle();
    if (r) source = { id: r.id, ref: requestRef(r.id), company: r.company_name };
  }

  return (
    <>
      <Link href="/staff/vacancies" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-slate-600 hover:text-navy">
        <ArrowLeft size={16} aria-hidden /> All vacancies
      </Link>
      <div className="mt-2 flex flex-wrap items-start justify-between gap-4 border-b border-line pb-6">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold md:text-[1.75rem]">{v.title_en}</h1>
          <p className="mt-1.5 text-sm text-slate-600">
            {v.status === "published" ? <>Published <span className="tabular-nums">{formatDate(v.published_at)}</span></> : "Not on the website"}
            {" · "}last saved <span className="tabular-nums">{formatDate(v.updated_at)}</span>
          </p>
        </div>
        <StatusChip status={v.status} kind="publish" />
      </div>
      <VacancyForm key={v.updated_at} id={v.id} draft={v} source={source} saved={saved} />
    </>
  );
}
