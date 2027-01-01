"use client";
// The one layout used by every role: menu on the left, top bar with course search, bell and user menu.
import Link from "next/link";
import { useState } from "react";
import { togglePref } from "@/modules/shared/lib/prefs";
import Spark from "@/modules/shared/spark/Spark";
import CourseSearch from "./CourseSearch";
import Sidebar, { type NavGroup } from "./Sidebar";
import UserMenu, { type MenuUser } from "./UserMenu";

const iconButton = "relative shrink-0 rounded-lg p-2 text-muted hover:bg-subtle hover:text-ink";
const lineIcon = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export default function AppShell({
  user,
  avatar,
  nav,
  courses,
  unread,
  instituteName,
  contactEmail,
  children,
}: {
  user: MenuUser;
  avatar: React.ReactNode; // the photo or initials in the user menu
  nav: NavGroup[];
  courses: { id: number; title: string }[]; // for the search box
  unread: number; // unread announcements, shown on the bell
  instituteName: string;
  contactEmail: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false); // the slide-in menu on phones

  return (
    <div className="flex min-h-screen bg-canvas">
      <Sidebar nav={nav} open={open} onClose={() => setOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-2 border-b border-line bg-surface px-3 md:px-6">
          {/* Phones: opens the menu. Bigger screens: narrows or widens it. */}
          <button type="button" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)} className={`${iconButton} md:hidden`}>
            <svg aria-hidden {...lineIcon} className="h-5 w-5"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
          </button>
          <button type="button" aria-label="Narrow or widen the menu" onClick={() => togglePref("sidebar", "collapsed")} className={`${iconButton} hidden md:block`}>
            <svg aria-hidden {...lineIcon} className="h-5 w-5"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
          </button>
          <CourseSearch courses={courses} />
          <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
            <Link href="/notifications" aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications, none unread"} className={iconButton}>
              <svg aria-hidden {...lineIcon} className="h-5 w-5">
                <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.7 21a2 2 0 0 1-3.4 0" />
              </svg>
              {unread > 0 && (
                <span className="absolute -right-0.5 -top-0.5 min-w-5 rounded-full bg-accent px-1.5 text-center text-xs font-bold text-white">
                  {unread > 99 ? "99+" : unread}
                </span>
              )}
            </Link>
            <UserMenu user={user} avatar={avatar} />
          </div>
        </header>

        <main className="w-full flex-1 p-4 md:p-6">{children}</main>

        {/* A normal footer at the end of the page, so it never covers content. Spark has its own space here. */}
        <footer className="flex items-center justify-between gap-3 border-t border-line bg-surface px-4 py-2 text-xs text-muted md:px-6">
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
