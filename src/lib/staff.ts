import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
export * from "./staff-shared";

/**
 * Signed-in user + their staff record. Redirects to login when signed out.
 * Data access is still enforced by Row Level Security (is_staff()), not by this check.
 */
export async function getStaffSession() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/staff/login");
  const { data: staff } = await supabase.from("staff").select("full_name, role").eq("user_id", user.id).maybeSingle();
  return { supabase, user, staff: staff as { full_name: string; role: "admin" | "editor" } | null };
}
