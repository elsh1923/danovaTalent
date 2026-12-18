import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Download, FileText, Mail, MessageCircle, Phone, UserRound } from "lucide-react";
import { Card, StatusChip } from "@/components/staff/ui";
import { ApplicationStatusForm } from "@/components/staff/ApplicationStatusForm";
import { EXPERIENCE_LABEL, PASSPORT_LABEL, appRef, formatDateTime, getStaffSession } from "@/lib/staff";

const LOCALE: Record<string, string> = { en: "English", am: "Amharic", ar: "Arabic" };

export default async function ApplicationDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { supabase } = await getStaffSession();
  const { data: a } = await supabase.from("applications").select("*").eq("id", id).maybeSingle();
  if (!a) notFound();

  // Short-lived private link to the CV (bucket is not public)
  let cvUrl: string | null = null;
  if (a.cv_path) {
    const ext = String(a.cv_path).split(".").pop();
    const { data } = await supabase.storage.from("cvs").createSignedUrl(a.cv_path, 600, {
      download: `${String(a.full_name).replace(/[^\p{L}\p{N} -]/gu, "").trim() || "candidate"} - CV.${ext}`,
    });
    cvUrl = data?.signedUrl ?? null;
  }
  const wa = `https://wa.me/${String(a.phone).replace(/\D/g, "")}`;

  const facts: [string, React.ReactNode][] = [
    ["Lives in", a.current_location || "—"],
    ["Experience", a.experience ? EXPERIENCE_LABEL[a.experience] : "—"],
    ["Passport", a.passport ? PASSPORT_LABEL[a.passport] : "—"],
    ["Languages", a.languages || "—"],
    ["Applied", <span key="d" className="tabular-nums">{formatDateTime(a.created_at)}</span>],
    ["Account", a.user_id ? "Signed in (can track status)" : "Guest"],
  ];

  return (
    <>
      <Link href="/staff/applications" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-slate-600 hover:text-navy">
        <ArrowLeft size={16} aria-hidden /> All applications
      </Link>

      <div className="mt-2 flex flex-wrap items-start justify-between gap-4 border-b border-line pb-6">
        <div className="min-w-0">
          <p className="font-mono text-xs font-semibold tracking-[0.14em] text-gold-600">{appRef(a.id)}</p>
          <h1 className="mt-1 text-2xl font-bold md:text-[1.75rem]">{a.full_name}</h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Applied for {a.vacancy_id ? <Link href={`/staff/vacancies/${a.vacancy_id}`} className="font-semibold text-navy underline-offset-2 hover:underline">{a.job_title}</Link> : <strong>{a.job_title}</strong>}
            {" · "}form in {LOCALE[a.locale] ?? a.locale}
          </p>
        </div>
        <StatusChip status={a.status} kind="application" />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px] lg:items-start">
        <div className="grid gap-6">
          <Card className="p-6">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Contact</h2>
            <div className="mt-4 flex flex-wrap gap-3">
              <a href={`tel:${a.phone}`} className="btn btn-glass min-h-11 rounded-xl border border-line bg-white px-4 text-sm"><Phone size={16} aria-hidden className="text-navy" /> <span className="tabular-nums">{a.phone}</span></a>
              <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-glass min-h-11 rounded-xl border border-line bg-white px-4 text-sm"><MessageCircle size={16} aria-hidden className="text-emerald-700" /> WhatsApp</a>
              {a.email && <a href={`mailto:${a.email}?subject=${encodeURIComponent(`Your application ${appRef(a.id)}: ${a.job_title}`)}`} className="btn btn-glass min-h-11 rounded-xl border border-line bg-white px-4 text-sm"><Mail size={16} aria-hidden className="text-navy" /> {a.email}</a>}
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Candidate</h2>
            <dl className="mt-4 grid gap-x-8 gap-y-5 sm:grid-cols-2">
              {facts.map(([k, v]) => (
                <div key={k}>
                  <dt className="text-sm text-slate-500">{k}</dt>
                  <dd className="mt-0.5 font-medium text-ink">{v}</dd>
                </div>
              ))}
            </dl>
            {a.cover_note && (
              <div className="mt-6 border-t border-line pt-5">
                <h3 className="text-sm text-slate-500">Message from the candidate</h3>
                <p dir="auto" className="mt-1 whitespace-pre-line text-ink">{a.cover_note}</p>
              </div>
            )}
          </Card>

          <Card className="flex flex-wrap items-center gap-4 p-6">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-navy text-gold-300">{a.cv_path ? <FileText size={22} aria-hidden /> : <UserRound size={22} aria-hidden />}</span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{a.cv_path ? "CV attached" : "No CV uploaded"}</p>
              <p className="text-sm text-slate-500">{a.cv_path ? "Private file. The download link works for 10 minutes." : "Ask the candidate to bring one to the interview."}</p>
            </div>
            {cvUrl && <a href={cvUrl} className="btn btn-navy btn-press min-h-11 rounded-xl px-5"><Download size={16} aria-hidden /> Download CV</a>}
          </Card>
        </div>

        <Card className="p-6 lg:sticky lg:top-8">
          <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Progress</h2>
          <ApplicationStatusForm id={a.id} status={a.status} notes={a.staff_notes ?? ""} />
        </Card>
      </div>
    </>
  );
}
