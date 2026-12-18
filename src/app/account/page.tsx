import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AccountView, type MyApplication } from "@/components/account/AccountView";
import { applicationRef } from "@/data/apply";

export const metadata: Metadata = { title: "My applications | Danova Talent", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/account/sign-in?next=/account");

  // Filter by user explicitly: staff accounts could otherwise read every application
  const { data } = await supabase
    .from("applications")
    .select("id, vacancy_id, job_title, status, created_at, vacancies(title_en, title_am, title_ar, status)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  type Row = { id: string; vacancy_id: string | null; job_title: string; status: string; created_at: string; vacancies: { title_en: string; title_am: string; title_ar: string | null; status: string } | null };
  const apps: MyApplication[] = ((data ?? []) as unknown as Row[]).map((r) => ({
    id: r.id,
    reference: applicationRef(r.id),
    title: r.vacancies ? { en: r.vacancies.title_en, am: r.vacancies.title_am, ar: r.vacancies.title_ar ?? undefined } : { en: r.job_title, am: r.job_title },
    jobHref: r.vacancy_id && r.vacancies?.status === "published" ? `/jobs/${r.vacancy_id}` : null,
    status: r.status,
    createdAt: r.created_at,
  }));

  return <AccountView email={user.email ?? ""} applications={apps} />;
}
