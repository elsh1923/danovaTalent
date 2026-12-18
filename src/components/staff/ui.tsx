import type { ReactNode } from "react";
import type { LeadStatus, PublishStatus } from "@/lib/staff-shared";

export const staffLabel = "mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-slate-600";
export const staffInput =
  "min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-3.5 text-[0.9375rem] text-ink outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-slate-400 hover:border-slate-400 focus:border-navy focus:shadow-[0_0_0_3px_rgba(201,151,43,0.28)] aria-[invalid=true]:border-red-600";

const LEAD: Record<LeadStatus, string> = {
  new: "bg-gold/15 text-[#7A5A14] ring-gold/40",
  contacted: "bg-sky-50 text-sky-800 ring-sky-200",
  in_progress: "bg-navy/10 text-navy ring-navy/20",
  closed: "bg-slate-100 text-slate-600 ring-slate-200",
};
const PUB: Record<PublishStatus, string> = {
  draft: "bg-slate-100 text-slate-700 ring-slate-200",
  published: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  closed: "bg-red-50 text-red-800 ring-red-200",
};
const APP: Record<string, string> = {
  submitted: "bg-gold/15 text-[#7A5A14] ring-gold/40",
  reviewing: "bg-sky-50 text-sky-800 ring-sky-200",
  shortlisted: "bg-navy/10 text-navy ring-navy/20",
  interview: "bg-violet-50 text-violet-800 ring-violet-200",
  offered: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  deployed: "bg-emerald-600 text-white ring-emerald-600",
  not_selected: "bg-slate-100 text-slate-600 ring-slate-200",
};
const LABEL: Record<string, string> = { submitted: "New", reviewing: "Reviewing", shortlisted: "Shortlisted", interview: "Interview", offered: "Offered", deployed: "Deployed", not_selected: "Not selected", new: "New", contacted: "Contacted", in_progress: "In progress", closed: "Closed", draft: "Draft", published: "Published" };

export function StatusChip({ status, kind }: { status: string; kind: "lead" | "publish" | "application" }) {
  const cls = kind === "lead" ? LEAD[status as LeadStatus] : kind === "application" ? APP[status] : PUB[status as PublishStatus];
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${cls ?? ""}`}>
      <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {LABEL[status] ?? status}
    </span>
  );
}

export function PageHeader({ title, sub, children }: { title: string; sub?: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
      <div>
        <h1 className="text-2xl font-bold md:text-[1.75rem]">{title}</h1>
        {sub && <p className="mt-1.5 text-sm text-slate-600">{sub}</p>}
      </div>
      {children}
    </div>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-line bg-white shadow-[0_1px_2px_rgba(15,36,68,0.05)] ${className}`}>{children}</div>;
}
