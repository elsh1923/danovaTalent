import Link from "next/link";
import { BriefcaseBusiness, Plus } from "lucide-react";
import { Card, PageHeader, StatusChip } from "@/components/staff/ui";
import { PUBLISH_STATUSES, destinationLabel, formatDate, getStaffSession, industryLabel } from "@/lib/staff";
import { setVacancyStatus } from "../../actions";

type Row = { id: string; title_en: string; title_am: string; industry: string; destination: string; location_en: string; status: string; published_at: string | null; closes_on: string | null; updated_at: string };

export default async function VacanciesPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status = "all" } = await searchParams;
  const { supabase } = await getStaffSession();
  const { data, error } = await supabase
    .from("vacancies")
    .select("id, title_en, title_am, industry, destination, location_en, status, published_at, closes_on, updated_at")
    .order("updated_at", { ascending: false })
    .limit(500);
  const all = (data ?? []) as Row[];
  // Applications per vacancy (table may not exist before the 0003 migration)
  const { data: apps } = await supabase.from("applications").select("vacancy_id").limit(5000);
  const appCount: Record<string, number> = {};
  for (const a of (apps ?? []) as { vacancy_id: string | null }[]) if (a.vacancy_id) appCount[a.vacancy_id] = (appCount[a.vacancy_id] ?? 0) + 1;
  const counts: Record<string, number> = { all: all.length };
  for (const r of all) counts[r.status] = (counts[r.status] ?? 0) + 1;
  const rows = all.filter((r) => status === "all" || r.status === status);
  const tabs = [{ key: "all", label: "All" }, ...PUBLISH_STATUSES];

  return (
    <>
      <PageHeader title="Vacancies" sub="Only published vacancies appear under Find Jobs on the website.">
        <Link href="/staff/vacancies/new" className="btn btn-gold btn-press min-h-11 rounded-xl px-5">
          <Plus size={17} aria-hidden /> New vacancy
        </Link>
      </PageHeader>

      <nav aria-label="Filter by status" className="mt-6 flex gap-2 overflow-x-auto pb-1">
        {tabs.map((t) => {
          const on = status === t.key;
          return (
            <Link key={t.key} href={t.key === "all" ? "/staff/vacancies" : `/staff/vacancies?status=${t.key}`} aria-current={on ? "page" : undefined}
              className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors ${on ? "border-navy bg-navy text-white" : "border-line bg-white text-slate-700 hover:border-slate-300"}`}>
              {t.label}
              <span className={`tabular-nums rounded-full px-2 py-0.5 text-xs ${on ? "bg-gold text-navy" : "bg-slate-100 text-slate-600"}`}>{counts[t.key] ?? 0}</span>
            </Link>
          );
        })}
      </nav>

      {error && <p role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">Could not load vacancies: {error.message}</p>}

      {!error && rows.length === 0 ? (
        <Card className="mt-6 grid place-items-center px-6 py-16 text-center">
          <BriefcaseBusiness size={32} strokeWidth={1.5} className="text-slate-400" aria-hidden />
          <p className="mt-3 font-semibold">{all.length ? "No vacancies with this status" : "No vacancies yet"}</p>
          <p className="mt-1 max-w-sm text-sm text-slate-600">Create one here, or open an employer request and choose “Turn into vacancy”.</p>
        </Card>
      ) : (
        <Card className="mt-6 overflow-hidden">
          <ul className="divide-y divide-line">
            {rows.map((r) => (
              <li key={r.id} className="grid gap-3 px-5 py-4 md:grid-cols-[1.5fr_1fr_auto_auto] md:items-center md:gap-6">
                <Link href={`/staff/vacancies/${r.id}`} className="group min-w-0">
                  <span className="block truncate font-semibold text-ink group-hover:text-navy group-hover:underline">{r.title_en}</span>
                  <span lang="am" className="mt-0.5 block truncate text-sm text-slate-600">{r.title_am}</span>
                </Link>
                <span className="text-sm text-slate-600">
                  {industryLabel(r.industry)} · {destinationLabel(r.destination)}
                  <span className="block text-slate-500">
                    {r.status === "published" ? <>Published <span className="tabular-nums">{formatDate(r.published_at)}</span></> : <>Updated <span className="tabular-nums">{formatDate(r.updated_at)}</span></>}
                    {r.closes_on && <> · closes <span className="tabular-nums">{formatDate(r.closes_on)}</span></>}
                  </span>
                  {!!appCount[r.id] && (
                    <Link href={`/staff/applications?vacancy=${r.id}`} className="mt-1 inline-flex min-h-8 items-center text-sm font-semibold text-navy underline-offset-2 hover:underline">
                      <span className="tabular-nums">{appCount[r.id]}</span>&nbsp;{appCount[r.id] === 1 ? "application" : "applications"}
                    </Link>
                  )}
                </span>
                <StatusChip status={r.status} kind="publish" />
                <form action={setVacancyStatus} className="flex gap-2">
                  <input type="hidden" name="id" value={r.id} />
                  {r.status === "published" ? (
                    <button name="status" value="draft" className="min-h-11 rounded-xl border border-line bg-white px-4 text-sm font-medium text-slate-700 hover:border-slate-300">Unpublish</button>
                  ) : (
                    <button name="status" value="published" className="min-h-11 rounded-xl bg-navy px-4 text-sm font-semibold text-white hover:bg-navy-900">Publish</button>
                  )}
                  <Link href={`/staff/vacancies/${r.id}`} className="inline-flex min-h-11 items-center rounded-xl border border-line bg-white px-4 text-sm font-medium text-slate-700 hover:border-slate-300">Edit</Link>
                </form>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </>
  );
}
