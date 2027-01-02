"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import { signOut } from "@/lib/actions/auth.actions";
import { cn } from "@/lib/utils";

const NAV_GROUPS = [
  {
    label: "Overview",
    items: [{ href: "/admin", label: "Dashboard" }],
  },
  {
    label: "Portfolio",
    items: [
      { href: "/admin/profile", label: "Profile" },
      { href: "/admin/projects", label: "Projects" },
      { href: "/admin/brag-sheet", label: "Brag Sheet" },
      { href: "/admin/experience", label: "Experience" },
      { href: "/admin/education", label: "Education" },
      { href: "/admin/certifications", label: "Certifications" },
      { href: "/admin/skills", label: "Skills" },
    ],
  },
  {
    label: "Content",
    items: [
      { href: "/admin/blog", label: "Blog" },
      { href: "/admin/testimonials", label: "Testimonials" },
    ],
  },
  {
    label: "Business",
    items: [
      { href: "/admin/services", label: "Services" },
      { href: "/admin/business-development", label: "Business Development" },
      { href: "/arena", label: "Income Arena" },
      { href: "/admin/submissions", label: "Submissions" },
    ],
  },
];

function Brand() {
  return (
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#d6dce6]/28 bg-gradient-to-br from-[#1e232d] to-[#0d0e11]">
      <svg viewBox="0 0 24 24" fill="none" className="h-[18px] w-[18px]">
        <path
          d="M4 4h8.2c4.4 0 7.8 3.2 7.8 8s-3.4 8-7.8 8H4V4Zm3.6 3.2v9.6h4.4c2.5 0 4.3-1.8 4.3-4.8s-1.8-4.8-4.3-4.8H7.6Z"
          fill="#F4F6FA"
        />
        <rect
          x="20.2"
          y="16.8"
          width="2.8"
          height="3.2"
          rx="0.6"
          fill="#D6DCE6"
        />
      </svg>
    </span>
  );
}

export function AdminSidebar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [previousPathname, setPreviousPathname] = useState(pathname);

  const isActive = (href: string) =>
    href === "/admin"
      ? pathname === "/admin"
      : pathname === href || pathname.startsWith(`${href}/`);

  // Keep the current page visible when navigating into another section.
  // State lives in the persistent admin layout rather than browser storage,
  // so it remains consistent across SSR and hydration.
  if (previousPathname !== pathname) {
    setPreviousPathname(pathname);
    const currentGroup = NAV_GROUPS.find((group) =>
      group.items.some((item) => isActive(item.href)),
    );
    if (currentGroup && collapsed[currentGroup.label]) {
      setCollapsed((current) => ({ ...current, [currentGroup.label]: false }));
    }
  }

  const toggleGroup = (label: string) =>
    setCollapsed((current) => ({ ...current, [label]: !current[label] }));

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
          aria-controls="admin-sidebar"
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
        id="admin-sidebar"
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
          <nav aria-label="Admin navigation" className="flex flex-col gap-4">
            {NAV_GROUPS.map((group) => {
              const expanded = !collapsed[group.label];
              const hasActiveRoute = group.items.some((item) => isActive(item.href));
              const panelId = `admin-nav-${group.label.toLowerCase()}`;

              return (
                <div key={group.label} role="group" aria-label={group.label}>
                  <button
                    type="button"
                    aria-expanded={expanded}
                    aria-controls={panelId}
                    onClick={() => toggleGroup(group.label)}
                    className={cn(
                      "mb-1 flex w-full cursor-pointer items-center justify-between rounded-md px-3 py-2 text-left text-[10px] font-semibold tracking-[0.12em] uppercase transition-colors hover:bg-white/[0.05] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/60",
                      hasActiveRoute ? "text-white/85" : "text-white/55",
                    )}
                  >
                    <span>{group.label}</span>
                    <ChevronDown
                      size={14}
                      aria-hidden="true"
                      className={cn(
                        "shrink-0 transition-transform duration-200 motion-reduce:transition-none",
                        !expanded && "-rotate-90",
                      )}
                    />
                  </button>
                  <div
                    id={panelId}
                    className={cn(expanded ? "flex flex-col gap-1" : "hidden")}
                  >
                    {group.items.map((item) => {
                      const active = isActive(item.href);
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setOpen(false)}
                          aria-current={active ? "page" : undefined}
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
                  </div>
                </div>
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
