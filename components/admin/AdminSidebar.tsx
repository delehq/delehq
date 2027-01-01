"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { signOut } from "@/lib/actions/auth.actions";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/business-development", label: "Business Development" },
  { href: "/arena", label: "Income Arena" },
  { href: "/admin/profile", label: "Profile" },
  { href: "/admin/experience", label: "Experience" },
  { href: "/admin/education", label: "Education" },
  { href: "/admin/certifications", label: "Certifications" },
  { href: "/admin/skills", label: "Skills" },
  { href: "/admin/services", label: "Services" },
  { href: "/admin/projects", label: "Projects" },
  { href: "/admin/blog", label: "Blog" },
  { href: "/admin/testimonials", label: "Testimonials" },
  { href: "/admin/submissions", label: "Submissions" },
];

function Brand() {
  return (
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#d6dce6] text-[#0d0e11]">
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
        <path d="M13 0 2 14h7l-2 10L22 8h-8l-1-8Z" />
      </svg>
    </span>
  );
}

export function AdminSidebar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  return (
    <>
      <div className="flex items-center justify-between border-b border-white/10 bg-[#12141a] p-4 tablet:hidden">
        <Link
          href="/admin"
          className="flex items-center gap-2.5"
          onClick={() => setOpen(false)}
        >
          <Brand />
          <span className="font-display text-[13px] font-bold tracking-[0.04em] text-white uppercase">
            DELE
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/14 bg-white/[0.04] text-white"
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/65 backdrop-blur-xs tablet:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-[260px] -translate-x-full flex-col justify-between overflow-y-auto border-r border-white/10 bg-[#12141a] p-4 transition-transform duration-300",
          "tablet:sticky tablet:top-0 tablet:h-screen tablet:w-[228px] tablet:shrink-0 tablet:translate-x-0",
          open && "translate-x-0",
        )}
      >
        <div>
          <Link
            href="/admin"
            className="mb-6 flex items-center gap-2.5 px-3 py-1"
            onClick={() => setOpen(false)}
          >
            <Brand />
            <span className="font-display text-[13px] font-bold tracking-[0.04em] text-white uppercase">
              DELE
            </span>
          </Link>
          <nav className="flex flex-col gap-1">
            {NAV.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "rounded-lg px-3 py-2 text-[14px] font-medium transition-colors",
                    active
                      ? "bg-[#1c2028] text-white"
                      : "text-white/65 hover:bg-white/[0.05] hover:text-white",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-6 flex flex-col gap-1 border-t border-white/10 pt-4">
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-between rounded-lg px-3 py-2 text-[13px] font-medium text-white/65 transition-colors hover:bg-white/[0.05] hover:text-white"
          >
            <span>View live site</span>
            <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
          <form action={signOut}>
            <button
              type="submit"
              className="w-full cursor-pointer rounded-lg px-3 py-2 text-left text-[13px] font-medium text-white/55 transition-colors hover:bg-white/[0.05] hover:text-[#fda4af]"
            >
              Sign out
            </button>
          </form>
        </div>
      </aside>
    </>
  );
}
