import type { Metadata } from "next";
import Link from "next/link";
import { LogOut, ShieldAlert } from "lucide-react";
import { BrandMark } from "@/components/Logo";
import { StaffNav } from "@/components/staff/StaffNav";
import { signOut } from "../actions";
import { getStaffSession } from "@/lib/staff";

export const metadata: Metadata = { title: "Staff console | Danova", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function ConsoleLayout({ children }: { children: React.ReactNode }) {
  const { user, staff } = await getStaffSession();
  const name = staff?.full_name || user.email || "Staff";
  const initials = name.split(/[\s@.]+/).filter(Boolean).slice(0, 2).map((p) => p[0]!.toUpperCase()).join("");

  return (
    <div dir="ltr" lang="en" className="paper min-h-dvh bg-surface lg:grid lg:grid-cols-[256px_1fr]">
      <a href="#staff-main" className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2">Skip to content</a>

      <aside className="paper-navy on-navy sticky top-0 z-30 flex flex-col bg-navy text-white lg:h-dvh">
        <div className="flex items-center justify-between gap-3 px-5 py-4 lg:py-6">
          <Link href="/staff/requests" className="flex min-h-11 items-center gap-3">
            <BrandMark tone="dark" size={36} />
            <span>
              <span className="wordmark block font-display text-base font-bold leading-none !text-white">DANOVA</span>
              <span className="mt-1 block text-[0.625rem] font-bold uppercase tracking-[0.2em] text-gold-300">Staff console</span>
            </span>
          </Link>
          <form action={signOut} className="lg:hidden">
            <button type="submit" className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm text-slate-200 hover:bg-white/10"><LogOut size={16} aria-hidden /> Sign out</button>
          </form>
        </div>
        <StaffNav />
        <div className="mt-auto hidden border-t border-white/10 p-5 lg:block">
          <div className="flex items-center gap-3">
            <span aria-hidden className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gold text-sm font-bold text-navy">{initials}</span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold">{name}</span>
              <span className="block truncate text-xs text-slate-300">{staff ? (staff.role === "admin" ? "Administrator" : "Editor") : "No staff access"}</span>
            </span>
          </div>
          <form action={signOut} className="mt-4">
            <button type="submit" className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-white/15 text-sm text-slate-100 transition-colors hover:bg-white/10"><LogOut size={16} aria-hidden /> Sign out</button>
          </form>
        </div>
      </aside>

      <main id="staff-main" className="min-w-0 px-5 py-8 md:px-10 md:py-10">
        <div className="mx-auto max-w-[1120px]">
          {staff ? children : (
            <div role="alert" className="flex gap-4 rounded-2xl border border-gold/40 bg-gold/10 p-6">
              <ShieldAlert size={24} className="shrink-0 text-[#7A5A14]" aria-hidden />
              <div>
                <h1 className="text-lg font-bold">Your account isn&apos;t on the staff list yet</h1>
                <p className="mt-2 text-sm text-slate-700">You&apos;re signed in as <strong>{user.email}</strong>, but this account has no staff access, so requests and vacancies stay hidden.</p>
                <p className="mt-2 text-sm text-slate-700">An administrator can add you in Supabase → SQL Editor:</p>
                <pre className="mt-3 overflow-x-auto rounded-xl bg-navy p-4 text-xs text-slate-100"><code>{`insert into public.staff (user_id, full_name, role)
select id, 'Your Name', 'admin' from auth.users
where email = '${user.email}';`}</code></pre>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
