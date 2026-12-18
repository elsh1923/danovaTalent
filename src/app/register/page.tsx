import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { supabaseConfigured } from "@/lib/supabase/env";
import { RegisterView } from "@/components/register/RegisterView";

export const metadata: Metadata = {
  title: "Register & Upload CV | Danova Talent and Training",
  description: "Register as a job seeker with Danova Talent and Training and upload your CV for verified roles in Ethiopia and abroad.",
};
export const dynamic = "force-dynamic";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ sector?: string; destination?: string }>;
}) {
  const { sector, destination } = await searchParams;
  const user = supabaseConfigured ? (await createClient()).auth.getUser().then((r) => r.data.user).catch(() => null) : null;
  const resolved = await user;

  return (
    <RegisterView
      userEmail={resolved?.email ?? null}
      signedIn={!!resolved}
      initialSector={sector}
      initialDestination={destination}
    />
  );
}
