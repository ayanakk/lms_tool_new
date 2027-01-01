import { getRecentActivity } from "@/data/stats";
import type { User } from "@/data/users";
import DashboardView from "@/modules/shared/components/DashboardView";
import { formatIST } from "@/modules/shared/lib/dates";

// The shared dashboard (real counts: students, teachers, courses, active batches) plus recent activity from real records.
export default function AdminDashboard({ user }: { user: User }) {
  const activity = getRecentActivity(10);
  return (
    <DashboardView user={user} title="Admin Dashboard">
      <section className="mt-6 rounded-2xl bg-surface p-5 shadow">
        <h2 className="text-lg font-bold text-ink">Recent activity</h2>
        {activity.length === 0 ? (
          <p className="mt-2 text-sm text-muted">Nothing has happened yet.</p>
        ) : (
          <ul className="mt-3 divide-y divide-line">
            {activity.map((a, i) => (
              <li key={i} className="flex flex-wrap items-baseline justify-between gap-2 py-2 text-sm">
                <span className="text-ink">{a.text}</span>
                <span className="text-xs text-muted">{formatIST(a.at)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </DashboardView>
  );
}
