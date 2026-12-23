import Link from "next/link";
import { getDashboardStats } from "@/data/stats";
import type { User } from "@/data/users";
import Breadcrumbs from "./Breadcrumbs";

// The dashboard frame used by all three roles: title, real counts from the database, and a link to courses.
// Each role puts its own lists in `children`.
export default function DashboardView({ user, title, children }: { user: User; title: string; children?: React.ReactNode }) {
  const stats = getDashboardStats(user);
  return (
    <>
      <Breadcrumbs items={[{ label: "Dashboard" }]} />
      <h1 className="text-2xl font-bold text-navy">{title}</h1>
      <p className="mt-1 text-gray-600">Welcome, {user.name}.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border-t-4 border-accent bg-white p-5 shadow">
            <p className="text-3xl font-bold text-navy">{s.value}</p>
            <p className="mt-1 text-sm text-gray-600">{s.label}</p>
          </div>
        ))}
      </div>

      {children}

      <Link href="/courses" className="mt-6 inline-block font-semibold text-accent hover:underline">
        {user.role === "admin" ? "View all courses" : "View my courses"} →
      </Link>
      <p className="mt-6 text-xs text-gray-400">Demo data for the prototype.</p>
    </>
  );
}
