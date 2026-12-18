import Link from "next/link";
import { ChevronRight, FileText, Search, UserCheck } from "lucide-react";
import { Card, PageHeader, StatusChip } from "@/components/staff/ui";
import { LEAD_STATUSES, candidateRef, destinationLabel, formatDateTime, getStaffSession, industryLabel } from "@/lib/staff";

type Row = {
  id: string;
  full_name: string;
  phone: string;
  current_location: string | null;
  preferred_industry: string | null;
  preferred_destination: string | null;
  desired_role: string | null;
  cv_path: string | null;
  status: string;
  created_at: string;
};

export default async function CandidatesPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const { status = "all", q = "" } = await searchParams;
  const { supabase } = await getStaffSession();
  const { data, error } = await supabase
    .from("candidate_registrations")
    .select("id, full_name, phone, current_location, preferred_industry, preferred_destination, desired_role, cv_path, status, created_at")
    .order("created_at", { ascending: false })
    .limit(1000);
  const all = (data ?? []) as Row[];

  const counts: Record<string, number> = { all: all.length };
  for (const r of all) counts[r.status] = (counts[r.status] ?? 0) + 1;
  const needle = q.trim().toLowerCase();
  const rows = all.filter(
    (r) =>
      (status === "all" || r.status === status) &&
      (!needle || [r.full_name, r.phone, r.desired_role ?? "", r.current_location ?? "", candidateRef(r.id)].some((v) => v.toLowerCase().includes(needle))),
  );

  const tabs = [{ key: "all", label: "All" }, ...LEAD_STATUSES];
  const href = (s: string) => `/staff/candidates?${new URLSearchParams({ ...(s !== "all" && { status: s }), ...(q && { q }) })}`;
  const missingTable = error && (error.code === "PGRST205" || error.code === "42P01");

  return (
    <>
      <PageHeader title="Registered candidates" sub="Job seekers who registered and uploaded their CV from the Find Jobs registration page.">
        <form role="search" className="relative w-full sm:w-72">
          {status !== "all" && <input type="hidden" name="status" value={status} />}
          <Search size={17} aria-hidden className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <label htmlFor="cq" className="sr-only">Search candidates</label>
          <input id="cq" name="q" defaultValue={q} placeholder="Name, phone, role or REG- reference" className="min-h-11 w-full rounded-xl border border-slate-300 bg-white ps-10 pe-3 text-sm outline-none focus:border-navy focus:shadow-[0_0_0_3px_rgba(201,151,43,0.28)]" />
        </form>
      </PageHeader>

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

      {error && !missingTable && <p role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">Could not load candidates: {error.message}</p>}
      {missingTable && <p role="alert" className="mt-6 rounded-xl border border-gold/40 bg-gold/10 p-4 text-sm text-slate-800">The candidate registrations table doesn&apos;t exist yet. Run <code>npm run db:push</code>.</p>}

      {!error && rows.length === 0 ? (
        <Card className="mt-6 grid place-items-center px-6 py-16 text-center">
          <UserCheck size={32} strokeWidth={1.5} className="text-slate-400" aria-hidden />
          <p className="mt-3 font-semibold">{all.length ? "No candidates match this filter" : "No registered candidates yet"}</p>
          <p className="mt-1 text-sm text-slate-600">{all.length ? "Try another status or clear the search." : "Registrations from Find Jobs (/register) will appear here."}</p>
        </Card>
      ) : !error && (
        <Card className="mt-6 overflow-hidden">
          <ul className="divide-y divide-line">
            {rows.map((r) => (
              <li key={r.id}>
                <Link href={`/staff/candidates/${r.id}`} className="group grid gap-3 px-5 py-4 transition-colors hover:bg-surface md:grid-cols-[1.2fr_1.2fr_auto_auto_auto] md:items-center md:gap-6">
                  <span className="min-w-0">
                    <span className="block truncate font-semibold text-ink group-hover:text-navy">{r.full_name}</span>
                    <span className="ltr mt-0.5 block truncate text-sm tabular-nums text-slate-600">{r.phone}{r.current_location && <span className="text-slate-500"> · {r.current_location}</span>}</span>
                  </span>
                  <span className="min-w-0 truncate text-sm text-slate-700">
                    {r.desired_role || industryLabel(r.preferred_industry)}
                    {r.preferred_destination && <span className="text-slate-500"> · {destinationLabel(r.preferred_destination)}</span>}
                  </span>
                  <span className="text-sm text-slate-500">
                    <span className="flex items-center gap-1.5 font-mono text-xs tracking-wide text-slate-600">{candidateRef(r.id)}{r.cv_path && <FileText size={13} aria-label="CV attached" className="text-gold-600" />}</span>
                    <span className="block tabular-nums">{formatDateTime(r.created_at)}</span>
                  </span>
                  <StatusChip status={r.status} kind="lead" />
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
