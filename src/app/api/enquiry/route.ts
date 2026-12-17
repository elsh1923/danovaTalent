import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { supabaseConfigured } from "@/lib/supabase/env";

const PROGRAMMES = ["tvet", "hospitality", "languages", "digital", "leadership", "predeparture"] as const;
const LOCALES = ["en", "am", "ar"] as const;

/**
 * "Register interest" for a training programme. Validates, then stores the enquiry in
 * Supabase (insert-only for visitors; staff read them in the dashboard).
 * Responds { demo: true } when Supabase isn't configured or the table doesn't exist yet.
 */
export async function POST(req: Request) {
  let body: { name?: unknown; phone?: unknown; programme?: unknown; locale?: unknown };
  try { body = await req.json(); } catch { return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 }); }

  const name = typeof body.name === "string" ? body.name.trim().slice(0, 120) : "";
  const phone = typeof body.phone === "string" ? body.phone.replace(/[\s()-]/g, "") : "";
  const programme = typeof body.programme === "string" ? body.programme : "";
  const locale = typeof body.locale === "string" && (LOCALES as readonly string[]).includes(body.locale) ? body.locale : "en";

  const errors: Record<string, string> = {};
  if (name.length < 2) errors.name = "required";
  if (!/^\+?\d{9,15}$/.test(phone)) errors.phone = "invalid";
  if (!(PROGRAMMES as readonly string[]).includes(programme)) errors.programme = "invalid";
  if (Object.keys(errors).length) return NextResponse.json({ ok: false, errors }, { status: 422 });

  if (!supabaseConfigured) return NextResponse.json({ ok: true, demo: true });

  const supabase = await createClient();
  const { error } = await supabase.from("training_enquiries").insert({ full_name: name, phone, programme, locale });
  if (error) {
    if (error.code === "PGRST205" || error.code === "42P01") return NextResponse.json({ ok: true, demo: true });
    console.error("[enquiry]", error.code, error.message);
    return NextResponse.json({ ok: false, error: "store_failed" }, { status: 502 });
  }
  return NextResponse.json({ ok: true, demo: false });
}
