import Link from "next/link";
import type { User } from "@/data/users";

export type TabKey = "personal" | "parents" | "education" | "marks" | "analysis";
const LABELS: Record<TabKey, string> = { personal: "Personal", parents: "Parents", education: "Education", marks: "Marks", analysis: "Analysis" };

// A student has two tab bars: "My Profile" (personal details) and "My Progress" (analysis and marks).
// Admin sees all five tabs in one bar, a teacher only Education, Marks and Analysis. The server checks this again on every page.
export function tabsFor(viewer: User, active: TabKey): TabKey[] {
  if (viewer.role === "teacher") return ["education", "marks", "analysis"];
  if (viewer.role === "admin") return ["personal", "parents", "education", "marks", "analysis"];
  return active === "analysis" || active === "marks" ? ["analysis", "marks"] : ["personal", "parents", "education"];
}

function hrefFor(viewer: User, studentId: string, tab: TabKey): string {
  // A student's analysis and marks are both under /analysis, so the sidebar keeps "My Progress" highlighted.
  if (viewer.role === "student" && tab === "analysis") return "/analysis";
  if (viewer.role === "student" && tab === "marks") return "/analysis?tab=marks";
  if (tab === "analysis") return `/analysis/${studentId}`;
  return `/students/${studentId}?tab=${tab}`;
}

export default function ProfileTabs({ viewer, studentId, active }: { viewer: User; studentId: string; active: TabKey }) {
  return (
    <nav aria-label="Student profile" className="mt-4 mb-4 flex flex-wrap gap-1 shadow-[inset_0_-1px_0_var(--line)]">
      {tabsFor(viewer, active).map((tab) => (
        <Link
          key={tab}
          href={hrefFor(viewer, studentId, tab)}
          aria-current={tab === active ? "page" : undefined}
          className={`border-b-2 px-4 py-2 text-sm font-semibold ${tab === active ? "border-accent text-ink" : "border-transparent text-muted hover:text-ink"}`}
        >
          {LABELS[tab]}
        </Link>
      ))}
    </nav>
  );
}
