import type { Metadata } from "next";
import { SignInView } from "@/components/account/SignInView";
import { safeNext } from "@/lib/safe-next";

export const metadata: Metadata = { title: "Sign in | Danova Talent", robots: { index: false } };

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await searchParams;
  return <SignInView next={safeNext(next)} linkError={error === "link"} />;
}
