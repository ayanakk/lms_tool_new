import Link from "next/link";
import { getDashboardStats } from "@/data/stats";
import type { User } from "@/data/users";
import Breadcrumbs from "./Breadcrumbs";

// The dashboard frame used by the admin: title, real counts from the database, and a link to courses.
// The admin's own lists go in `children`.
export default function DashboardView({ user, title, children }: { user: User; title: string; children?: React.ReactNode }) {
  const stats = getDashboardStats();
  return (
    <>
      <Breadcrumbs items={[{ label: "Dashboard" }]} />
      <h1 className="text-2xl font-bold text-ink">{title}</h1>
      <p className="mt-1 text-muted">Welcome, {user.name}.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border-t-4 border-accent bg-surface p-5 shadow">
            <p className="text-3xl font-bold text-ink">{s.value}</p>
            <p className="mt-1 text-sm text-muted">{s.label}</p>
          </div>
        ))}
      </div>

      {children}

      <Link href="/courses" className="mt-6 inline-block font-semibold text-accent hover:underline">
        {user.role === "admin" ? "View all courses" : "View my courses"} →
      </Link>
      <p className="mt-6 text-xs text-muted">Demo data.</p>
    </>
  );
}
