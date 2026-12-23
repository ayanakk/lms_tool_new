"use client";
import Link from "next/link";
import { useEffect } from "react";

// Shown inside the layout when a page crashes, so the sidebar and top bar keep working.
export default function ErrorMessage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error); // the details stay in the browser console / server log, not on screen
  }, [error]);

  return (
    <div role="alert" className="rounded-2xl bg-white p-6 shadow">
      <h1 className="text-xl font-bold text-navy">Something went wrong</h1>
      <p className="mt-2 text-gray-600">This page could not be shown. You can try again, or use the menu to go somewhere else.</p>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={() => retry()}
          className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-dark"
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
