"use client";
// Tabs that keep every panel on the page and show one. The open tab is in the address (#assignments),
// so a link can open it and a reload keeps it. Arrow keys move between tabs.
import { useSyncExternalStore } from "react";

export type Tab = { key: string; label: string; note?: string; content: React.ReactNode };

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

export default function Tabs({ label, tabs }: { label: string; tabs: Tab[] }) {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash.slice(1), () => "");
  const active = tabs.find((t) => t.key === hash)?.key ?? tabs[0].key;

  function open(key: string) {
    window.history.replaceState(null, "", `#${key}`);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  }

  function onKeyDown(e: React.KeyboardEvent) {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    const next = tabs[(tabs.findIndex((t) => t.key === active) + step + tabs.length) % tabs.length];
    open(next.key);
    document.getElementById(`tab-${next.key}`)?.focus();
  }

  return (
    <>
      <div role="tablist" aria-label={label} onKeyDown={onKeyDown} className="flex gap-1 overflow-x-auto shadow-[inset_0_-1px_0_var(--line)]">
        {tabs.map((t) => (
          <button
            key={t.key}
            id={`tab-${t.key}`}
            type="button"
            role="tab"
            aria-selected={t.key === active}
            aria-controls={`panel-${t.key}`}
            tabIndex={t.key === active ? 0 : -1}
            onClick={() => open(t.key)}
            className={`flex items-center gap-2 whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-semibold ${
              t.key === active ? "border-accent text-ink" : "border-transparent text-muted hover:text-ink"
            }`}
          >
            {t.label}
            {t.note && <span className="rounded-full bg-subtle px-2 text-xs text-muted">{t.note}</span>}
          </button>
        ))}
      </div>
      {tabs.map((t) => (
        <div key={t.key} id={`panel-${t.key}`} role="tabpanel" aria-labelledby={`tab-${t.key}`} hidden={t.key !== active} className="mt-5">
          {t.content}
        </div>
      ))}
    </>
  );
}
