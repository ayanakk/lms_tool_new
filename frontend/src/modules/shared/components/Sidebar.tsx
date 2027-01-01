"use client";
// The menu on the left. On phones it slides in. On bigger screens it can be narrowed to icons ("rail").
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon, { type IconName } from "./icons";

export type NavGroup = { heading?: string; items: { href: string; label: string; icon: IconName }[] };

export default function Sidebar({ nav, open, onClose }: { nav: NavGroup[]; open: boolean; onClose: () => void }) {
  const pathname = usePathname();
  // The menu item with the longest matching address is the active one.
  const matches = nav.flatMap((group) => group.items).filter((item) => pathname === item.href || pathname.startsWith(item.href + "/"));
  const activeHref = matches.sort((a, b) => b.href.length - a.href.length)[0]?.href;

  return (
    <>
      {/* Dark background behind the menu on phones */}
      {open && <div className="fixed inset-0 z-30 bg-black/50 md:hidden" onClick={onClose} />}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col overflow-y-auto border-r border-line bg-surface transition-transform md:visible md:sticky md:top-0 md:h-screen md:translate-x-0 md:rail:w-18 ${
          open ? "translate-x-0" : "invisible -translate-x-full"
        }`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-5 md:rail:justify-center md:rail:px-0">
          <span className="md:rail:hidden">
            <Image src="/eclat-logo.png" alt="Éclat International" width={92} height={48} className="h-auto w-23 dark:hidden" />
            <Image src="/eclat-logo-white.png" alt="Éclat International" width={92} height={48} className="hidden h-auto w-23 dark:block" />
          </span>
          <Image src="/eclat-icon.png" alt="Éclat International" width={36} height={36} className="hidden rounded-lg md:rail:block" />
          <button type="button" aria-label="Close menu" onClick={onClose} className="px-2 text-3xl leading-none text-muted hover:text-ink md:hidden">
            ×
          </button>
        </div>

        <nav aria-label="Main menu" className="space-y-5 p-3">
          {nav.map((group) => (
            <div key={group.heading ?? "menu"}>
              {group.heading && <p className="mb-1 px-3 text-xs font-semibold uppercase tracking-wider text-muted md:rail:sr-only">{group.heading}</p>}
              <ul className="space-y-1">
                {group.items.map((item) => {
                  const active = item.href === activeHref;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={onClose}
                        title={item.label}
                        aria-current={active ? "page" : undefined}
                        className={`relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium md:rail:justify-center md:rail:px-0 ${
                          active ? "bg-subtle text-ink before:absolute before:inset-y-2 before:left-0 before:w-1 before:rounded-full before:bg-accent" : "text-muted hover:bg-subtle hover:text-ink"
                        }`}
                      >
                        <Icon name={item.icon} className="h-5 w-5 shrink-0" />
                        <span className="md:rail:sr-only">{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </aside>
    </>
  );
}
