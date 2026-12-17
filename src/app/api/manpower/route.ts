import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { supabaseConfigured } from "@/lib/supabase/env";

const INDUSTRIES = ["hospitality", "caregiving", "construction", "corporate", "domestic"] as const;
const LOCALES = ["en", "am", "ar"] as const;

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/**
 * Employer manpower request ("Hire Talent"). Validates the same rules the database enforces,
 * stores the request (visitors can insert but never read requests back) and returns a short
 * reference the employer can quote. Responds { demo: true } when Supabase isn't set up.
 */
export async function POST(req: Request) {
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 }); }

  const company_name = str(b.company, 160);
  const contact_name = str(b.contact, 120);
  const email = str(b.email, 200).toLowerCase();
  const phone = str(b.phone, 30).replace(/[\s()-]/g, "");
  const country = str(b.country, 80);
  const role_title = str(b.role, 160);
  const industry = (INDUSTRIES as readonly string[]).includes(String(b.industry)) ? String(b.industry) : null;
  const headcount = Number(b.headcount);
  const certifications = str(b.certifications, 500) || null;
  const languages = Array.isArray(b.languages) ? b.languages.filter((x) => typeof x === "string").slice(0, 8).join(", ").slice(0, 200) || null : null;
  const start_by = /^\d{4}-\d{2}-\d{2}$/.test(String(b.startBy)) ? String(b.startBy) : null;
  const notes = str(b.notes, 4000) || null;
  const locale = (LOCALES as readonly string[]).includes(String(b.locale)) ? String(b.locale) : "en";

  const errors: Record<string, string> = {};
  if (role_title.length < 2) errors.role = "required";
  if (!Number.isInteger(headcount) || headcount < 1 || headcount > 10000) errors.headcount = "invalid";
  if (company_name.length < 2) errors.company = "required";
  if (contact_name.length < 2) errors.contact = "required";
  if (!country) errors.country = "required";
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) errors.email = "invalid";
  if (phone && !/^\+?\d{9,15}$/.test(phone)) errors.phone = "invalid";
  if (!email && !phone) errors.email = "contact_required";
  if (b.consent !== true) errors.consent = "required";
  if (Object.keys(errors).length) return NextResponse.json({ ok: false, errors }, { status: 422 });

  const id = crypto.randomUUID();
  const reference = `DNV-${id.slice(0, 8).toUpperCase()}`;

  if (!supabaseConfigured) return NextResponse.json({ ok: true, demo: true, reference });

  const supabase = await createClient();
  const { error } = await supabase.from("manpower_requests").insert({
    id, company_name, contact_name, email: email || null, phone: phone || null, country,
    role_title, industry, headcount, certifications, languages, start_by, notes, locale,
  });
  if (error) {
    if (error.code === "PGRST205" || error.code === "42P01") return NextResponse.json({ ok: true, demo: true, reference });
    console.error("[manpower]", error.code, error.message);
    return NextResponse.json({ ok: false, error: "store_failed" }, { status: 502 });
  }
  return NextResponse.json({ ok: true, demo: false, reference });
}
