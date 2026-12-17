import { NextResponse } from "next/server";

/**
 * Demo endpoint for "Register interest" forms. Validates input and responds,
 * but does not store or forward anything until it is connected to admissions.
 */
export async function POST(req: Request) {
  let body: { name?: unknown; phone?: unknown; programme?: unknown };
  try { body = await req.json(); } catch { return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 }); }
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const phone = typeof body.phone === "string" ? body.phone.replace(/[\s()-]/g, "") : "";
  const errors: Record<string, string> = {};
  if (name.length < 2) errors.name = "required";
  if (!/^\+?\d{9,15}$/.test(phone)) errors.phone = "invalid";
  if (Object.keys(errors).length) return NextResponse.json({ ok: false, errors }, { status: 422 });
  return NextResponse.json({ ok: true, demo: true });
}
