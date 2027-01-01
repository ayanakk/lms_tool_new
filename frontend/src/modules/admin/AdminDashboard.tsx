import Link from "next/link";
import { getDashboardStats, getRecentActivity } from "@/data/stats";
import type { User } from "@/data/users";
import Icon, { type IconName } from "@/modules/shared/components/icons";
import Card from "@/modules/shared/components/ui/Card";
import EmptyState from "@/modules/shared/components/ui/EmptyState";
import PageHeader from "@/modules/shared/components/ui/PageHeader";
import StatCard from "@/modules/shared/components/ui/StatCard";
import { formatIST } from "@/modules/shared/lib/dates";

// Icon for each of the counts, in the order getDashboardStats() gives them.
const statLooks: { icon: IconName; tint: string }[] = [
  { icon: "students", tint: "bg-blue-100 text-blue-700" },
  { icon: "profile", tint: "bg-green-100 text-green-700" },
  { icon: "lessons", tint: "bg-orange/15 text-amber-700" },
  { icon: "layers", tint: "bg-purple-100 text-purple-700" },
];

// Pages the admin opens often.
const shortcuts: { label: string; href: string; icon: IconName }[] = [
  { label: "Add user", href: "/admin/site-administration/users/new", icon: "profile" },
  { label: "Add course", href: "/admin/site-administration/courses/new", icon: "lessons" },
  { label: "Write announcement", href: "/admin/site-administration/announcements", icon: "message" },
  { label: "Reports", href: "/admin/site-administration/reports", icon: "progress" },
];

// Real counts and recent activity, both from the database.
export default function AdminDashboard({ user }: { user: User }) {
  const stats = getDashboardStats();
  const activity = getRecentActivity(10);
  return (
    <div className="space-y-4">
      <PageHeader title="Admin Dashboard" note={`Welcome, ${user.name}. · Demo data`} />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s, i) => (
          <StatCard key={s.label} {...statLooks[i % statLooks.length]} value={s.value} label={s.label} />
        ))}
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <Card title="Recent activity" className="min-w-0">
          {activity.length === 0 ? (
            <EmptyState>Nothing has happened yet.</EmptyState>
          ) : (
            <ul className="divide-y divide-line">
              {activity.map((a, i) => (
                <li key={i} className="flex flex-wrap items-baseline justify-between gap-2 py-2.5 text-sm">
                  <span className="min-w-0 break-words text-ink">{a.text}</span>
                  <span className="text-xs text-muted">{formatIST(a.at)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Shortcuts">
          <ul className="space-y-1">
            {shortcuts.map((s) => (
              <li key={s.href}>
                <Link href={s.href} className="flex items-center gap-3 rounded-lg px-2 py-2 text-sm font-semibold text-ink hover:bg-subtle">
                  <Icon name={s.icon} className="h-5 w-5 text-accent" />
                  {s.label}
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
