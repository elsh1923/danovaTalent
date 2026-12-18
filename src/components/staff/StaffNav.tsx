"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BriefcaseBusiness, ExternalLink, FileUser, Inbox, UserCheck } from "lucide-react";

const ITEMS = [
  { href: "/staff/requests", label: "Employer requests", icon: Inbox },
  { href: "/staff/applications", label: "Job applications", icon: FileUser },
  { href: "/staff/candidates", label: "Candidates", icon: UserCheck },
  { href: "/staff/vacancies", label: "Vacancies", icon: BriefcaseBusiness },
];

export function StaffNav() {
  const path = usePathname();
  return (
    <nav aria-label="Staff" className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:px-3 lg:pb-0">
      {ITEMS.map(({ href, label, icon: Icon }) => {
        const active = path === href || path.startsWith(href + "/");
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`relative inline-flex min-h-11 shrink-0 items-center gap-3 rounded-xl px-3.5 text-sm font-medium transition-colors ${
              active ? "bg-white/12 text-white" : "text-slate-300 hover:bg-white/6 hover:text-white"
            }`}
          >
            {active && <span aria-hidden className="absolute inset-y-2 start-0 w-[3px] rounded-full bg-gold-300" />}
            <Icon size={18} strokeWidth={1.75} aria-hidden className={active ? "text-gold-300" : ""} />
            {label}
          </Link>
        );
      })}
      <a href="/" target="_blank" rel="noopener" className="inline-flex min-h-11 shrink-0 items-center gap-3 rounded-xl px-3.5 text-sm text-slate-300 transition-colors hover:bg-white/6 hover:text-white lg:mt-4">
        <ExternalLink size={18} strokeWidth={1.75} aria-hidden /> View website
      </a>
    </nav>
  );
}
