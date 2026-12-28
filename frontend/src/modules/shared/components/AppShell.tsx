"use client";
// The one layout used by every role: navy sidebar + top bar. On mobile the sidebar slides in.
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { logout } from "@/modules/shared/auth/actions";
import Spark from "@/modules/shared/spark/Spark";

type NavItem = { href: string; label: string };

export default function AppShell({
  userName,
  roleLabel,
  nav,
  unread,
  instituteName,
  contactEmail,
  children,
}: {
  userName: string;
  roleLabel: string;
  nav: NavItem[];
  unread: number; // unread announcements, shown on the bell
  instituteName: string;
  contactEmail: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  // The menu item with the longest matching address is the active one.
  const matches = nav.filter((item) => pathname === item.href || pathname.startsWith(item.href + "/"));
  const activeHref = matches.sort((a, b) => b.href.length - a.href.length)[0]?.href;

  return (
    <div className="min-h-screen bg-gray-100 md:flex">
      {/* Dark background behind the sidebar on mobile */}
      {open && <div className="fixed inset-0 z-20 bg-black/50 md:hidden" onClick={() => setOpen(false)} />}

      <aside
        className={`fixed inset-y-0 left-0 z-30 w-64 transform bg-navy p-5 text-white transition-transform md:static md:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <Image src="/eclat-logo-white.png" alt="Éclat International" width={130} height={68} />
        <p className="mt-6 text-xs uppercase tracking-wider text-white/50">{roleLabel}</p>
        <nav className="mt-2 space-y-1">
          {nav.map((item) => {
            const active = item.href === activeHref;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`block rounded-lg px-3 py-2 text-sm font-medium ${
                  active ? "bg-accent text-white" : "text-white/80 hover:bg-white/10"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-gray-200 bg-white px-4 py-3 md:px-6">
          <button
            type="button"
            aria-label="Open menu"
            onClick={() => setOpen(true)}
            className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-navy md:hidden"
          >
            Menu
          </button>
          <div className="ml-auto flex items-center gap-4">
            <Link
              href="/notifications"
              aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications, none unread"}
              className="relative rounded-lg p-2 text-navy hover:bg-gray-100"
            >
              <svg aria-hidden viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.7 21a2 2 0 0 1-3.4 0" />
              </svg>
              {unread > 0 && (
                <span className="absolute -right-0.5 -top-0.5 min-w-5 rounded-full bg-accent px-1.5 text-center text-xs font-bold text-white">
                  {unread > 99 ? "99+" : unread}
                </span>
              )}
            </Link>
            <span className="flex items-center gap-2 text-sm text-navy">
              <span className="font-semibold">{userName}</span>
              <span className="rounded-full bg-navy px-2.5 py-0.5 text-xs font-semibold text-white">{roleLabel}</span>
            </span>
            <form action={logout}>
              <button className="rounded-lg bg-accent px-4 py-1.5 text-sm font-semibold text-white hover:bg-accent-dark">
                Logout
              </button>
            </form>
          </div>
        </header>
        <main className="flex-1 p-4 md:p-6">{children}</main>
        {/* Stays at the bottom of the screen. Spark has its own space here, so it never covers the page. */}
        <footer className="sticky bottom-0 z-10 flex items-center justify-between gap-3 border-t border-gray-200 bg-white px-4 py-2 text-xs text-gray-500 md:px-6">
          <p className="min-w-0 break-words">
          {instituteName}
          {contactEmail && (
            <>
              {" · Need help? "}
              <a href={`mailto:${contactEmail}`} className="font-semibold text-accent hover:underline">{contactEmail}</a>
            </>
          )}
          </p>
          <Spark />
        </footer>
      </div>
    </div>
  );
}
