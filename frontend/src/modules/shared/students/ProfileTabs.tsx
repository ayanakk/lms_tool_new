import Link from "next/link";
import type { User } from "@/data/users";

export type TabKey = "personal" | "parents" | "education" | "marks" | "analysis";
const LABELS: Record<TabKey, string> = { personal: "Personal", parents: "Parents", education: "Education", marks: "Marks", analysis: "Analysis" };

// A teacher gets only Education, Marks and Analysis. The server checks this again on every page.
export function tabsFor(viewer: User): TabKey[] {
  return viewer.role === "teacher" ? ["education", "marks", "analysis"] : ["personal", "parents", "education", "marks", "analysis"];
}

function hrefFor(viewer: User, studentId: string, tab: TabKey): string {
  if (tab === "analysis") return viewer.role === "student" ? "/analysis" : `/analysis/${studentId}`;
  return `/students/${studentId}?tab=${tab}`;
}

export default function ProfileTabs({ viewer, studentId, active }: { viewer: User; studentId: string; active: TabKey }) {
  return (
    <nav aria-label="Student profile" className="mt-4 flex flex-wrap gap-1 border-b border-gray-200">
      {tabsFor(viewer).map((tab) => (
        <Link
          key={tab}
          href={hrefFor(viewer, studentId, tab)}
          aria-current={tab === active ? "page" : undefined}
          className={`-mb-px border-b-2 px-4 py-2 text-sm font-semibold ${tab === active ? "border-accent text-navy" : "border-transparent text-gray-500 hover:text-navy"}`}
        >
          {LABELS[tab]}
        </Link>
      ))}
    </nav>
  );
}
