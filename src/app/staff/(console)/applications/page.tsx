import Link from "next/link";
import { ChevronRight, FileText, FileUser, Search, X } from "lucide-react";
import { Card, PageHeader, StatusChip } from "@/components/staff/ui";
import { APPLICATION_STATUSES, appRef, formatDateTime, getStaffSession } from "@/lib/staff";

type Row = { id: string; vacancy_id: string | null; job_title: string; full_name: string; phone: string; current_location: string | null; cv_path: string | null; status: string; created_at: string };

export default async function ApplicationsPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string; vacancy?: string }> }) {
  const { status = "all", q = "", vacancy = "" } = await searchParams;
  const { supabase } = await getStaffSession();
  let query = supabase
    .from("applications")
    .select("id, vacancy_id, job_title, full_name, phone, current_location, cv_path, status, created_at")
    .order("created_at", { ascending: false })
    .limit(1000);
  if (/^[0-9a-f-]{36}$/i.test(vacancy)) query = query.eq("vacancy_id", vacancy);
  const { data, error } = await query;
  const all = (data ?? []) as Row[];

  const counts: Record<string, number> = { all: all.length };
  for (const r of all) counts[r.status] = (counts[r.status] ?? 0) + 1;
  const needle = q.trim().toLowerCase();
  const rows = all.filter(
    (r) => (status === "all" || r.status === status) &&
      (!needle || [r.full_name, r.phone, r.job_title, r.current_location ?? "", appRef(r.id)].some((v) => v.toLowerCase().includes(needle))),
  );
  const jobName = vacancy && all[0]?.job_title;

  const tabs = [{ key: "all", label: "All" }, ...APPLICATION_STATUSES];
  const href = (s: string) => `/staff/applications?${new URLSearchParams({ ...(s !== "all" && { status: s }), ...(q && { q }), ...(vacancy && { vacancy }) })}`;
  const missingTable = error && (error.code === "PGRST205" || error.code === "42P01");

  return (
    <>
      <PageHeader title="Job applications" sub="Candidates who applied through a job page. Status changes are shown to signed-in candidates.">
        <form role="search" className="relative w-full sm:w-72">
          {status !== "all" && <input type="hidden" name="status" value={status} />}
          {vacancy && <input type="hidden" name="vacancy" value={vacancy} />}
          <Search size={17} aria-hidden className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <label htmlFor="aq" className="sr-only">Search applications</label>
          <input id="aq" name="q" defaultValue={q} placeholder="Name, phone, job or APP- reference" className="min-h-11 w-full rounded-xl border border-slate-300 bg-white ps-10 pe-3 text-sm outline-none focus:border-navy focus:shadow-[0_0_0_3px_rgba(201,151,43,0.28)]" />
        </form>
      </PageHeader>

      {vacancy && (
        <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-navy/20 bg-navy/5 py-1 pe-1 ps-4 text-sm text-navy">
          Only for: <strong>{jobName || "this vacancy"}</strong>
          <Link href="/staff/applications" aria-label="Show applications for all jobs" className="grid h-9 w-9 place-items-center rounded-full hover:bg-white"><X size={15} aria-hidden /></Link>
        </p>
      )}

      <nav aria-label="Filter by status" className="mt-6 flex gap-2 overflow-x-auto pb-1">
        {tabs.map((t) => {
          const on = status === t.key;
          return (
            <Link key={t.key} href={href(t.key)} aria-current={on ? "page" : undefined}
              className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors ${on ? "border-navy bg-navy text-white" : "border-line bg-white text-slate-700 hover:border-slate-300"}`}>
              {t.label}
              <span className={`tabular-nums rounded-full px-2 py-0.5 text-xs ${on ? "bg-gold text-navy" : "bg-slate-100 text-slate-600"}`}>{counts[t.key] ?? 0}</span>
            </Link>
          );
        })}
      </nav>

      {error && !missingTable && <p role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">Could not load applications: {error.message}</p>}
      {missingTable && <p role="alert" className="mt-6 rounded-xl border border-gold/40 bg-gold/10 p-4 text-sm text-slate-800">The applications table doesn&apos;t exist yet. Run <code>npm run db:push</code>.</p>}

      {!error && rows.length === 0 ? (
        <Card className="mt-6 grid place-items-center px-6 py-16 text-center">
          <FileUser size={32} strokeWidth={1.5} className="text-slate-400" aria-hidden />
          <p className="mt-3 font-semibold">{all.length ? "No applications match this filter" : "No applications yet"}</p>
          <p className="mt-1 text-sm text-slate-600">{all.length ? "Try another status or clear the search." : "Applications appear here once a published vacancy receives them."}</p>
        </Card>
      ) : !error && (
        <Card className="mt-6 overflow-hidden">
          <ul className="divide-y divide-line">
            {rows.map((r) => (
              <li key={r.id}>
                <Link href={`/staff/applications/${r.id}`} className="group grid gap-3 px-5 py-4 transition-colors hover:bg-surface md:grid-cols-[1.2fr_1.2fr_auto_auto_auto] md:items-center md:gap-6">
                  <span className="min-w-0">
                    <span className="block truncate font-semibold text-ink group-hover:text-navy">{r.full_name}</span>
                    <span className="ltr mt-0.5 block truncate text-sm tabular-nums text-slate-600">{r.phone}{r.current_location && <span className="text-slate-500"> · {r.current_location}</span>}</span>
                  </span>
                  <span className="min-w-0 truncate text-sm text-slate-700">{r.job_title}</span>
                  <span className="text-sm text-slate-500">
                    <span className="flex items-center gap-1.5 font-mono text-xs tracking-wide text-slate-600">{appRef(r.id)}{r.cv_path && <FileText size={13} aria-label="CV attached" className="text-gold-600" />}</span>
                    <span className="block tabular-nums">{formatDateTime(r.created_at)}</span>
                  </span>
                  <StatusChip status={r.status} kind="application" />
                  <ChevronRight size={18} aria-hidden className="hidden text-slate-400 transition-transform group-hover:translate-x-0.5 md:block" />
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </>
  );
}
