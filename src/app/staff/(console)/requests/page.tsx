import Link from "next/link";
import { ChevronRight, Inbox, Search, Users } from "lucide-react";
import { Card, PageHeader, StatusChip } from "@/components/staff/ui";
import { LEAD_STATUSES, formatDateTime, getStaffSession, industryLabel, requestRef } from "@/lib/staff";

type Row = {
  id: string; company_name: string; contact_name: string; country: string; role_title: string;
  industry: string | null; headcount: number; status: string; created_at: string;
};

export default async function RequestsPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const { status = "all", q = "" } = await searchParams;
  const { supabase } = await getStaffSession();
  const { data, error } = await supabase
    .from("manpower_requests")
    .select("id, company_name, contact_name, country, role_title, industry, headcount, status, created_at")
    .order("created_at", { ascending: false })
    .limit(500);
  const all = (data ?? []) as Row[];

  const counts: Record<string, number> = { all: all.length };
  for (const r of all) counts[r.status] = (counts[r.status] ?? 0) + 1;

  const needle = q.trim().toLowerCase();
  const rows = all.filter(
    (r) =>
      (status === "all" || r.status === status) &&
      (!needle || [r.company_name, r.role_title, r.contact_name, r.country, requestRef(r.id)].some((v) => v.toLowerCase().includes(needle))),
  );

  const tabs = [{ key: "all", label: "All" }, ...LEAD_STATUSES];
  const href = (s: string) => `/staff/requests?${new URLSearchParams({ ...(s !== "all" && { status: s }), ...(q && { q }) })}`;

  return (
    <>
      <PageHeader title="Employer requests" sub="Sent from the Hire Talent form. Private to staff; nothing here appears on the website.">
        <form role="search" className="relative w-full sm:w-72">
          {status !== "all" && <input type="hidden" name="status" value={status} />}
          <Search size={17} aria-hidden className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <label htmlFor="rq" className="sr-only">Search requests</label>
          <input id="rq" name="q" defaultValue={q} placeholder="Company, role or DNV- reference" className="min-h-11 w-full rounded-xl border border-slate-300 bg-white ps-10 pe-3 text-sm outline-none focus:border-navy focus:shadow-[0_0_0_3px_rgba(201,151,43,0.28)]" />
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

      {error && <p role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">Could not load requests: {error.message}</p>}

      {!error && rows.length === 0 ? (
        <Card className="mt-6 grid place-items-center px-6 py-16 text-center">
          <Inbox size={32} strokeWidth={1.5} className="text-slate-400" aria-hidden />
          <p className="mt-3 font-semibold text-ink">{all.length ? "No requests match this filter" : "No employer requests yet"}</p>
          <p className="mt-1 text-sm text-slate-600">{all.length ? "Try another status or clear the search." : "Requests from the Hire Talent form will appear here."}</p>
        </Card>
      ) : (
        <Card className="mt-6 overflow-hidden">
          <ul className="divide-y divide-line">
            {rows.map((r) => (
              <li key={r.id}>
                <Link href={`/staff/requests/${r.id}`} className="group grid gap-3 px-5 py-4 transition-colors hover:bg-surface md:grid-cols-[1.4fr_1fr_auto_auto_auto] md:items-center md:gap-6">
                  <span className="min-w-0">
                    <span className="block truncate font-semibold text-ink group-hover:text-navy">{r.role_title}</span>
                    <span className="mt-0.5 block truncate text-sm text-slate-600">{r.company_name} · {r.country}</span>
                  </span>
                  <span className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600">
                    <span className="inline-flex items-center gap-1.5"><Users size={15} aria-hidden className="text-slate-400" /><span className="tabular-nums">{r.headcount}</span> workers</span>
                    <span>{industryLabel(r.industry)}</span>
                  </span>
                  <span className="text-sm text-slate-500"><span className="ltr tabular-nums font-mono text-xs tracking-wide text-slate-600">{requestRef(r.id)}</span><span className="block tabular-nums">{formatDateTime(r.created_at)}</span></span>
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
