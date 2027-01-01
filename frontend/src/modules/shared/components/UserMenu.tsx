"use client";
// The menu under the user's name, top right. Closes with Esc, a click outside, or by choosing a link.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { logout } from "@/modules/shared/auth/actions";
import { togglePref } from "@/modules/shared/lib/prefs";
import Icon from "./icons";

export type MenuUser = { name: string; email: string; roleLabel: string; profileHref?: string };

const itemClass = "flex w-full items-center gap-3 px-4 py-2 text-left text-sm font-medium text-ink hover:bg-subtle";

export default function UserMenu({ user, avatar }: { user: MenuUser; avatar: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <div ref={box} className="relative shrink-0">
      <button
        ref={button}
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label={`Account menu for ${user.name}`}
        className="flex items-center gap-2 rounded-lg p-1.5 hover:bg-subtle"
      >
        {avatar}
        <span className="hidden max-w-40 truncate text-sm font-semibold text-ink sm:block">{user.name}</span>
        <Icon name="chevron" className="h-4 w-4 text-muted" />
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-xl border border-line bg-surface shadow-lg">
          <div className="border-b border-line px-4 py-3">
            <p className="break-words text-sm font-semibold text-ink">{user.name}</p>
            <p className="break-all text-xs text-muted">{user.email}</p>
            <p className="mt-1 text-xs font-semibold text-muted">{user.roleLabel}</p>
          </div>
          <div className="py-1">
            {user.profileHref && (
              <Link href={user.profileHref} onClick={close} className={itemClass}>
                <Icon name="profile" />
                My profile
              </Link>
            )}
            <Link href="/account/password" onClick={close} className={itemClass}>
              <Icon name="key" />
              Change password
            </Link>
            <button type="button" onClick={() => togglePref("theme", "dark")} className={itemClass}>
              <Icon name="moon" />
              <span className="dark:hidden">Dark mode</span>
              <span className="hidden dark:inline">Light mode</span>
            </button>
          </div>
          <form action={logout} className="border-t border-line py-1">
            <button className={itemClass}>
              <Icon name="logout" />
              Log out
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
