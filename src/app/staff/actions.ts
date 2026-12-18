"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { APPLICATION_STATUSES, DESTINATION_OPTIONS, INDUSTRY_OPTIONS, LEAD_STATUSES, MIGRATION_HINT, PUBLISH_STATUSES, isMissingColumn } from "@/lib/staff-shared";

export type FormState = { error?: string; fields?: Record<string, string>; ok?: string } | undefined;

const text = (f: FormData, k: string, max = 500) => String(f.get(k) ?? "").trim().slice(0, max);
const orNull = (v: string) => (v ? v : null);

/* ───────── auth ───────── */

export async function signIn(_: FormState, form: FormData): Promise<FormState> {
  const email = text(form, "email", 200).toLowerCase();
  const password = String(form.get("password") ?? "");
  if (!email || !password) return { error: "Enter your email and password." };
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: "Email or password is incorrect." };
  redirect("/staff/requests");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/staff/login");
}

/* ───────── employer requests ───────── */

export async function updateRequest(_: FormState, form: FormData): Promise<FormState> {
  const id = text(form, "id", 64);
  const status = text(form, "status", 20);
  const staff_notes = orNull(text(form, "staff_notes", 4000));
  if (!LEAD_STATUSES.some((s) => s.key === status)) return { error: "Choose a valid status." };
  const supabase = await createClient();
  const { error, count } = await supabase.from("manpower_requests").update({ status, staff_notes }, { count: "exact" }).eq("id", id);
  if (isMissingColumn(error)) return { error: "Staff notes need a database update. " + MIGRATION_HINT };
  if (error) return { error: "Could not save. " + error.message };
  if (!count) return { error: "Not saved: your account may not have staff access." };
  revalidatePath("/staff/requests");
  revalidatePath(`/staff/requests/${id}`);
  return { ok: "Saved." };
}

/* ───────── candidate registrations ───────── */

export async function updateCandidate(_: FormState, form: FormData): Promise<FormState> {
  const id = text(form, "id", 64);
  const status = text(form, "status", 20);
  const staff_notes = orNull(text(form, "staff_notes", 4000));
  if (!LEAD_STATUSES.some((s) => s.key === status)) return { error: "Choose a valid status." };
  const supabase = await createClient();
  const { error, count } = await supabase.from("candidate_registrations").update({ status, staff_notes }, { count: "exact" }).eq("id", id);
  if (error) return { error: "Could not save. " + error.message };
  if (!count) return { error: "Not saved: your account may not have staff access." };
  revalidatePath("/staff/candidates");
  revalidatePath(`/staff/candidates/${id}`);
  return { ok: "Saved." };
}

/* ───────── job applications ───────── */

export async function updateApplication(_: FormState, form: FormData): Promise<FormState> {
  const id = text(form, "id", 64);
  const status = text(form, "status", 20);
  const staff_notes = orNull(text(form, "staff_notes", 4000));
  if (!APPLICATION_STATUSES.some((s) => s.key === status)) return { error: "Choose a valid status." };
  const supabase = await createClient();
  const { error, count } = await supabase.from("applications").update({ status, staff_notes }, { count: "exact" }).eq("id", id);
  if (error) return { error: "Could not save. " + error.message };
  if (!count) return { error: "Not saved: your account may not have staff access." };
  revalidatePath("/staff/applications");
  revalidatePath(`/staff/applications/${id}`);
  return { ok: "Saved. The candidate sees the new status in My applications." };
}

/* ───────── vacancies ───────── */

export async function saveVacancy(_: FormState, form: FormData): Promise<FormState> {
  const id = text(form, "id", 64);
  const intent = text(form, "intent", 20); // "draft" | "publish" | "save"
  const sourceRequest = orNull(text(form, "source_request_id", 64));

  const v = {
    title_en: text(form, "title_en", 160),
    title_am: text(form, "title_am", 160),
    title_ar: orNull(text(form, "title_ar", 160)),
    industry: text(form, "industry", 20),
    destination: text(form, "destination", 20),
    location_en: text(form, "location_en", 120),
    location_am: text(form, "location_am", 120),
    location_ar: orNull(text(form, "location_ar", 120)),
    contract_en: text(form, "contract_en", 120),
    contract_am: text(form, "contract_am", 120),
    contract_ar: orNull(text(form, "contract_ar", 120)),
    description: orNull(text(form, "description", 4000)),
    apply_url: orNull(text(form, "apply_url", 300)),
    closes_on: /^\d{4}-\d{2}-\d{2}$/.test(text(form, "closes_on", 10)) ? text(form, "closes_on", 10) : null,
    status: (intent === "publish" ? "published" : intent === "draft" ? "draft" : intent === "close" ? "closed" : text(form, "status", 20)) as string,
  };

  const missing: Record<string, string> = {};
  if (v.title_en.length < 2) missing.title_en = "Required";
  if (v.title_am.length < 2) missing.title_am = "Required";
  if (!INDUSTRY_OPTIONS.some((o) => o.key === v.industry)) missing.industry = "Choose a sector";
  if (!DESTINATION_OPTIONS.some((o) => o.key === v.destination)) missing.destination = "Choose a destination";
  if (!v.location_en) missing.location_en = "Required";
  if (!v.location_am) missing.location_am = "Required";
  if (!v.contract_en) missing.contract_en = "Required";
  if (!v.contract_am) missing.contract_am = "Required";
  if (v.apply_url && !/^(https?:\/\/|mailto:|tel:|#)/.test(v.apply_url)) missing.apply_url = "Use a full link (https://…), mailto:, tel: or #section";
  if (!PUBLISH_STATUSES.some((s) => s.key === v.status)) v.status = "draft";
  if (Object.keys(missing).length) return { error: "Please complete the highlighted fields.", fields: missing };

  const supabase = await createClient();
  let savedId = id;
  if (id) {
    const { error, count } = await supabase.from("vacancies").update(v, { count: "exact" }).eq("id", id);
    if (error) return { error: "Could not save. " + error.message };
    if (!count) return { error: "Not saved: your account may not have staff access." };
  } else {
    savedId = crypto.randomUUID();
    let { error } = await supabase.from("vacancies").insert({ ...v, id: savedId, ...(sourceRequest ? { source_request_id: sourceRequest } : {}) });
    // Before the 0002 migration there is no link column: save the vacancy without it
    if (isMissingColumn(error)) ({ error } = await supabase.from("vacancies").insert({ ...v, id: savedId }));
    if (error) return { error: "Could not save. " + error.message };
    // A request that became a vacancy is now being worked on
    if (sourceRequest) {
      await supabase.from("manpower_requests").update({ status: "in_progress" }).eq("id", sourceRequest).in("status", ["new", "contacted"]);
      revalidatePath("/staff/requests");
    }
  }
  if (v.status === "published") await stampPublished(supabase, savedId);
  revalidatePath("/staff/vacancies");
  revalidatePath("/");
  redirect(`/staff/vacancies/${savedId}?saved=${v.status}`);
}

export async function setVacancyStatus(form: FormData) {
  const id = text(form, "id", 64);
  const status = text(form, "status", 20);
  if (!PUBLISH_STATUSES.some((s) => s.key === status)) return;
  const supabase = await createClient();
  await supabase.from("vacancies").update({ status }).eq("id", id);
  if (status === "published") await stampPublished(supabase, id);
  revalidatePath("/staff/vacancies");
  revalidatePath(`/staff/vacancies/${id}`);
  revalidatePath("/");
}

/** First publish date (also done by a trigger after the 0002 migration). */
async function stampPublished(supabase: Awaited<ReturnType<typeof createClient>>, id: string) {
  await supabase.from("vacancies").update({ published_at: new Date().toISOString() }).eq("id", id).is("published_at", null);
}
