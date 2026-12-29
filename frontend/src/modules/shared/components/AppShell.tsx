"use client";
// The one layout used by every role: navy sidebar + top bar. On mobile the sidebar slides in.
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { logout } from "@/modules/shared/auth/actions";
import Spark from "@/modules/shared/spark/Spark";
import { buttonStyle } from "./formStyles";
import Icon, { type IconName } from "./icons";

export type NavGroup = { heading?: string; items: { href: string; label: string; icon: IconName }[] };

export default function AppShell({
  userName,
  roleLabel,
  avatar,
  profileCard,
  greeting,
  nav,
  unread,
  instituteName,
  contactEmail,
  children,
}: {
  userName: string;
  roleLabel: string; // empty = no badge
  avatar: React.ReactNode; // the photo or initial next to the name
  profileCard?: React.ReactNode; // above the menu (teacher)
  greeting?: { title: string; date: string }; // only students have one; shown on their dashboard
  nav: NavGroup[];
  unread: number; // unread announcements, shown on the bell
  instituteName: string;
  contactEmail: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  // The menu item with the longest matching address is the active one.
  const matches = nav.flatMap((group) => group.items).filter((item) => pathname === item.href || pathname.startsWith(item.href + "/"));
  const activeHref = matches.sort((a, b) => b.href.length - a.href.length)[0]?.href;
  const welcome = pathname === "/student" ? greeting : undefined;
  // A profile card (teacher) also means the compact layout: narrower sidebar, smaller text, lower top bar.
  const compact = !!profileCard;
  const menuLink = `flex items-center gap-3 rounded-lg font-medium ${compact ? "px-2.5 py-2 text-sm" : "px-2 py-2.5 text-base"}`;

  return (
    <div className="min-h-screen bg-gray-100 md:flex">
      {/* Dark background behind the sidebar on mobile */}
      {open && <div className="fixed inset-0 z-20 bg-black/50 md:hidden" onClick={() => setOpen(false)} />}

      <aside
        className={`fixed inset-y-0 left-0 z-30 shrink-0 transform overflow-y-auto bg-navy ${compact ? "w-60 p-4" : "w-64 p-5"} text-white transition-transform md:visible md:static md:translate-x-0 ${
          open ? "translate-x-0" : "invisible -translate-x-full"
        }`}
      >
        <div className="flex items-start justify-between">
          <Image src="/eclat-logo-white.png" alt="Éclat International" width={130} height={68} className={compact ? "h-auto w-24" : ""} />
          <button type="button" aria-label="Close menu" onClick={() => setOpen(false)} className="px-2 text-3xl leading-none text-white/80 hover:text-white md:hidden">
            ×
          </button>
        </div>
        {profileCard}
        <nav aria-label="Main menu" className={compact ? "mt-4 space-y-3" : "mt-6 space-y-5"}>
          {nav.map((group) => (
            <div key={group.heading ?? "menu"}>
              {group.heading && <p className="px-3 text-xs font-bold uppercase tracking-wider text-white/50">{group.heading}</p>}
              <ul className="mt-1 space-y-1">
                {group.items.map((item) => {
                  const active = item.href === activeHref;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={`${menuLink} ${active ? "bg-accent text-white" : "text-white/80 hover:bg-white/10"}`}
                      >
                        <Icon name={item.icon} className="h-5 w-5 shrink-0" />
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
          <form action={logout} className={compact ? "border-t border-white/15 pt-3" : ""}>
            <button className={`${menuLink} w-full text-white/80 hover:bg-white/10`}>
              <Icon name="logout" className="h-5 w-5 shrink-0" />
              Log out
            </button>
          </form>
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* One line on every screen size. On phones the role badge is left out and a long name is cut short. */}
        {/* With a greeting the bar blends into the page, and on phones the greeting gets its own line. */}
        <header className={`flex flex-wrap items-center gap-2 px-4 sm:flex-nowrap sm:gap-4 ${compact ? "h-[60px] md:px-4" : "py-3 md:px-6"} ${welcome ? "md:pt-6" : "border-b border-gray-200 bg-white"}`}>
          <button type="button" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)} className={`${buttonStyle("normal")} md:hidden`}>
            Menu
          </button>
          {welcome && (
            <div className="order-last min-w-0 basis-full sm:order-none sm:basis-auto">
              <h1 className="break-words text-2xl font-bold text-navy">{welcome.title}</h1>
              <p className="text-sm text-gray-500">{welcome.date}</p>
            </div>
          )}
          <div className="ml-auto flex min-w-0 items-center gap-2 sm:gap-4">
            <Link
              href="/notifications"
              aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications, none unread"}
              className="relative shrink-0 rounded-lg p-2 text-navy hover:bg-gray-100"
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
            <span className="flex min-w-0 items-center gap-2 text-sm text-navy">
              {avatar}
              <span className="truncate font-semibold">{userName}</span>
              {roleLabel && <span className="hidden shrink-0 rounded-full bg-navy px-2.5 py-0.5 text-xs font-semibold text-white sm:inline">{roleLabel}</span>}
            </span>
          </div>
        </header>
        <main className={`flex-1 p-4 ${compact ? "" : "md:p-6"}`}>{children}</main>
        {/* A normal footer at the end of the page, so it never covers content. Spark has its own space here. */}
        <footer className="flex items-center justify-between gap-3 border-t border-gray-200 bg-white px-4 py-2 text-xs text-gray-500 md:px-6">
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
