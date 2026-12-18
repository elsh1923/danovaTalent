import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { supabaseConfigured } from "@/lib/supabase/env";
import { applicationRef } from "@/data/apply";

export const dynamic = "force-dynamic";

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const PHONE = /^\+?[0-9]{9,15}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const CV_TYPES: Record<string, string> = {
  "application/pdf": "pdf",
  "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
};
const MAX_CV = 5 * 1024 * 1024;

const str = (f: FormData, k: string, max: number) => String(f.get(k) ?? "").trim().slice(0, max);
const bad = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status });

/** A candidate applies to a published vacancy. Works signed in (tracked) or as a guest. */
export async function POST(req: Request) {
  if (!supabaseConfigured) return bad("unavailable", 503);

  let form: FormData;
  try { form = await req.formData(); } catch { return bad("invalid"); }

  const vacancyId = str(form, "vacancy_id", 64);
  const full_name = str(form, "full_name", 120);
  const phone = str(form, "phone", 20).replace(/[\s()-]/g, "");
  let email = str(form, "email", 200).toLowerCase();
  const locale = ["en", "am", "ar"].includes(str(form, "locale", 2)) ? str(form, "locale", 2) : "en";
  const experience = str(form, "experience", 10);
  const passport = str(form, "passport", 12);
  const cv = form.get("cv");

  if (!UUID.test(vacancyId)) return bad("invalid");
  if (full_name.length < 2 || !PHONE.test(phone)) return bad("invalid");
  if (email && !EMAIL.test(email)) return bad("invalid");
  if (form.get("consent") !== "true") return bad("consent");

  const file = cv instanceof File && cv.size > 0 ? cv : null;
  if (file && (!CV_TYPES[file.type] || file.size > MAX_CV)) return bad("file");

  const supabase = await createClient();

  // Snapshot the title, and refuse anything that isn't published (RLS checks this again)
  const { data: vacancy } = await supabase.from("vacancies").select("title_en").eq("id", vacancyId).eq("status", "published").maybeSingle();
  if (!vacancy) return bad("closed", 404);

  const { data: { user } } = await supabase.auth.getUser();
  if (user?.email && !email) email = user.email.toLowerCase();

  const id = crypto.randomUUID();
  const { error } = await supabase.from("applications").insert({
    id,
    vacancy_id: vacancyId,
    job_title: vacancy.title_en,
    user_id: user?.id ?? null,
    full_name,
    email: email || null,
    phone,
    current_location: str(form, "current_location", 120) || null,
    experience: ["lt1", "1to2", "3to5", "6plus"].includes(experience) ? experience : null,
    passport: ["yes", "in_progress", "no"].includes(passport) ? passport : null,
    languages: str(form, "languages", 200) || null,
    cover_note: str(form, "cover_note", 2000) || null,
    locale,
  });

  if (error) {
    if (error.code === "23505") return bad("duplicate", 409);
    if (error.code === "42501") return bad("closed", 404); // RLS: vacancy closed in the meantime
    console.error("[applications]", error.code, error.message);
    return bad("failed", 502);
  }

  // CV goes to private storage under the new application's folder
  let cvAttached = !file;
  if (file) {
    const path = `applications/${id}/cv.${CV_TYPES[file.type]}`;
    const up = await supabase.storage.from("cvs").upload(path, file, { contentType: file.type, upsert: false });
    if (!up.error) {
      const { data: ok } = await supabase.rpc("attach_application_cv", { p_id: id, p_path: path });
      cvAttached = ok === true;
    } else {
      console.error("[applications] cv upload", up.error.message);
    }
  }

  return NextResponse.json({ ok: true, reference: applicationRef(id), cvAttached, tracked: !!user });
}
