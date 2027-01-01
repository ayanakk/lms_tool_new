"use client";
import Link from "next/link";
import { useEffect } from "react";
import { buttonClass } from "@/modules/shared/components/formStyles";

// Shown inside the layout when a page crashes, so the sidebar and top bar keep working.
export default function ErrorMessage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error); // the details stay in the browser console / server log, not on screen
  }, [error]);

  return (
    <div role="alert" className="rounded-xl border border-line bg-surface p-6 shadow-sm">
      <h1 className="text-xl font-bold text-ink">Something went wrong</h1>
      <p className="mt-2 text-muted">This page could not be shown. You can try again, or use the menu to go somewhere else.</p>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={() => retry()}
          className={buttonClass}
        >
          Try again
        </button>
        <Link href="/" className="text-sm font-semibold text-accent hover:underline">
          Go to my dashboard
        </Link>
      </div>
    </div>
  );
}
