import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BriefcaseBusiness, Mail, MessageCircle, Phone } from "lucide-react";
import { Card, StatusChip } from "@/components/staff/ui";
import { RequestStatusForm } from "@/components/staff/RequestStatusForm";
import { formatDate, formatDateTime, getStaffSession, industryLabel, requestRef } from "@/lib/staff";

const LOCALE: Record<string, string> = { en: "English", am: "Amharic", ar: "Arabic" };

export default async function RequestDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { supabase } = await getStaffSession();
  const { data: r } = await supabase.from("manpower_requests").select("*").eq("id", id).maybeSingle();
  if (!r) notFound();

  // Vacancies already made from this request (needs the 0002 migration; empty otherwise)
  const { data: linked } = await supabase.from("vacancies").select("id, title_en, status").eq("source_request_id", id);
  const hasNotesColumn = "staff_notes" in r;
  const wa = r.phone ? `https://wa.me/${String(r.phone).replace(/\D/g, "")}` : null;

  const facts: [string, React.ReactNode][] = [
    ["Sector", industryLabel(r.industry)],
    ["Workers needed", <span key="h" className="tabular-nums">{r.headcount}</span>],
    ["Needed by", formatDate(r.start_by)],
    ["Country of employment", r.country],
    ["Certificates / licences", r.certifications || "—"],
    ["Languages", r.languages || "—"],
  ];

  return (
    <>
      <Link href="/staff/requests" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-slate-600 hover:text-navy">
        <ArrowLeft size={16} aria-hidden /> All requests
      </Link>

      <div className="mt-2 flex flex-wrap items-start justify-between gap-4 border-b border-line pb-6">
        <div className="min-w-0">
          <p className="ltr font-mono text-xs font-semibold tracking-[0.14em] text-gold-600">{requestRef(r.id)}</p>
          <h1 className="mt-1 text-2xl font-bold md:text-[1.75rem]">{r.role_title}</h1>
          <p className="mt-1.5 text-sm text-slate-600">{r.company_name} · received <span className="tabular-nums">{formatDateTime(r.created_at)}</span> · form in {LOCALE[r.locale] ?? r.locale}</p>
        </div>
        <StatusChip status={r.status} kind="lead" />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px] lg:items-start">
        <div className="grid gap-6">
          <Card className="p-6">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">The role</h2>
            <dl className="mt-4 grid gap-x-8 gap-y-5 sm:grid-cols-2">
              {facts.map(([k, v]) => (
                <div key={k}>
                  <dt className="text-sm text-slate-500">{k}</dt>
                  <dd className="mt-0.5 font-medium text-ink">{v}</dd>
                </div>
              ))}
            </dl>
            {r.notes && (
              <div className="mt-6 border-t border-line pt-5">
                <h3 className="text-sm text-slate-500">Employer&apos;s notes</h3>
                <p className="mt-1 whitespace-pre-line text-ink">{r.notes}</p>
              </div>
            )}
          </Card>

          <Card className="p-6">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Contact</h2>
            <p className="mt-4 text-lg font-semibold">{r.contact_name}</p>
            <p className="text-sm text-slate-600">{r.company_name}</p>
            <div className="mt-5 flex flex-wrap gap-3">
              {r.email && <a href={`mailto:${r.email}?subject=${encodeURIComponent(`Your request ${requestRef(r.id)}`)}`} className="btn btn-glass min-h-11 rounded-xl border border-line bg-white px-4 text-sm"><Mail size={16} aria-hidden className="text-navy" /> {r.email}</a>}
              {r.phone && <a href={`tel:${r.phone}`} className="btn btn-glass min-h-11 rounded-xl border border-line bg-white px-4 text-sm"><Phone size={16} aria-hidden className="text-navy" /> <span className="ltr tabular-nums">{r.phone}</span></a>}
              {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-glass min-h-11 rounded-xl border border-line bg-white px-4 text-sm"><MessageCircle size={16} aria-hidden className="text-emerald-700" /> WhatsApp</a>}
            </div>
          </Card>
        </div>

        <div className="grid gap-6 lg:sticky lg:top-8">
          <Card className="p-6">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Follow-up</h2>
            <RequestStatusForm id={r.id} status={r.status} notes={r.staff_notes ?? ""} notesAvailable={hasNotesColumn} />
          </Card>

          <Card className="overflow-hidden">
            <div className="paper-navy on-navy bg-navy p-6 text-white">
              <BriefcaseBusiness size={22} aria-hidden className="text-gold-300" />
              <h2 className="mt-3 text-lg font-bold !text-white">Publish as a vacancy</h2>
              <p className="mt-1.5 text-sm text-slate-300">Start a draft job from this request. Add the Amharic text, check it, then publish. The company&apos;s contact details are never copied.</p>
              <Link href={`/staff/vacancies/new?from=${r.id}`} className="btn btn-gold btn-press mt-5 min-h-12 w-full rounded-xl">
                Turn into vacancy <span className="btn-badge"><ArrowRight size={15} aria-hidden className="rtl:-scale-x-100" /></span>
              </Link>
            </div>
            {!!linked?.length && (
              <ul className="divide-y divide-line">
                {linked.map((v) => (
                  <li key={v.id}>
                    <Link href={`/staff/vacancies/${v.id}`} className="flex min-h-12 items-center justify-between gap-3 px-6 py-3 text-sm hover:bg-surface">
                      <span className="truncate font-medium">{v.title_en}</span>
                      <StatusChip status={v.status} kind="publish" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}
