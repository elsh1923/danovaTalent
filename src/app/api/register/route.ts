import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { supabaseConfigured } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const PHONE = /^\+?[0-9]{9,15}$/;
const INDUSTRIES = ["hospitality", "caregiving", "construction", "corporate", "domestic"] as const;
const DESTINATIONS = ["ethiopia", "uae", "saudi", "qatar", "other"] as const;
const CV_TYPES: Record<string, string> = {
  "application/pdf": "pdf",
  "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
};
const MAX_CV = 5 * 1024 * 1024;

const str = (f: FormData, k: string, max: number) => String(f.get(k) ?? "").trim().slice(0, max);
const bad = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status });
const registrationRef = (id: string) => `REG-${id.slice(0, 8).toUpperCase()}`;

/** Registers a job seeker in Danova's candidate pool with an optional CV upload. */
export async function POST(req: Request) {
  let form: FormData;
  try { form = await req.formData(); } catch { return bad("invalid"); }

  const full_name = str(form, "full_name", 120);
  const phone = str(form, "phone", 20).replace(/[\s()-]/g, "");
  let email = str(form, "email", 200).toLowerCase();
  const locale = ["en", "am", "ar"].includes(str(form, "locale", 2)) ? str(form, "locale", 2) : "en";
  const preferred_industry = str(form, "preferred_industry", 20);
  const preferred_destination = str(form, "preferred_destination", 20);
  const experience = str(form, "experience", 10);
  const passport = str(form, "passport", 12);
  const cv = form.get("cv");

  if (full_name.length < 2 || !PHONE.test(phone)) return bad("invalid");
  if (email && !EMAIL.test(email)) return bad("invalid");
  if (form.get("consent") !== "true") return bad("consent");

  const file = cv instanceof File && cv.size > 0 ? cv : null;
  if (file && (!CV_TYPES[file.type] || file.size > MAX_CV)) return bad("file");

  const id = crypto.randomUUID();
  const reference = registrationRef(id);

  if (!supabaseConfigured) return NextResponse.json({ ok: true, demo: true, reference, cvAttached: true });

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (user?.email && !email) email = user.email.toLowerCase();

  const { error } = await supabase.from("candidate_registrations").insert({
    id,
    user_id: user?.id ?? null,
    full_name,
    email: email || null,
    phone,
    current_location: str(form, "current_location", 120) || null,
    preferred_industry: (INDUSTRIES as readonly string[]).includes(preferred_industry) ? preferred_industry : null,
    preferred_destination: (DESTINATIONS as readonly string[]).includes(preferred_destination) ? preferred_destination : null,
    desired_role: str(form, "desired_role", 160) || null,
    experience: ["lt1", "1to2", "3to5", "6plus"].includes(experience) ? experience : null,
    passport: ["yes", "in_progress", "no"].includes(passport) ? passport : null,
    languages: str(form, "languages", 200) || null,
    summary: str(form, "summary", 2000) || null,
    locale,
  });

  if (error) {
    if (error.code === "PGRST205" || error.code === "42P01") {
      return NextResponse.json({ ok: true, demo: true, reference, cvAttached: true });
    }
    if (error.code === "23505") return bad("duplicate", 409);
    console.error("[register]", error.code, error.message);
    return bad("failed", 502);
  }

  let cvAttached = !file;
  if (file) {
    const path = `candidates/${id}/cv.${CV_TYPES[file.type]}`;
    const up = await supabase.storage.from("cvs").upload(path, file, { contentType: file.type, upsert: false });
    if (!up.error) {
      const { data: ok } = await supabase.rpc("attach_candidate_cv", { p_id: id, p_path: path });
      cvAttached = ok === true;
    } else {
      console.error("[register] cv upload", up.error.message);
    }
  }

  return NextResponse.json({ ok: true, demo: false, reference, cvAttached });
}
