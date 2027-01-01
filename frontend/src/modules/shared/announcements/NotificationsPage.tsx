import { listAnnouncementsFor } from "@/data/announcements";
import type { User } from "@/data/users";
import PageHeader from "@/modules/shared/components/ui/PageHeader";
import { formatIST } from "@/modules/shared/lib/dates";
import { dashboardPath } from "@/modules/shared/lib/session";
import { markAllReadAction } from "./actions";
import { buttonStyle } from "@/modules/shared/components/formStyles";

// The page the bell icon opens: announcements this user may see. Unread ones are marked "New".
export default function NotificationsPage({ user }: { user: User }) {
  const items = listAnnouncementsFor(user);
  const unread = items.filter((a) => !a.read).length;

  return (
    <>
      <PageHeader
        crumbs={[{ label: "Dashboard", href: dashboardPath(user.role) }, { label: "Notifications" }]}
        title="Notifications"
        actions={
          unread > 0 && (
            <form action={markAllReadAction}>
              <button className={buttonStyle("normal")}>Mark all as read ({unread})</button>
            </form>
          )
        }
      />
      {items.length === 0 ? (
        <p className="rounded-xl border border-line bg-surface p-6 text-muted shadow-sm">There are no announcements for you yet.</p>
      ) : (
        <ul className="space-y-3">
          {items.map((a) => (
            <li key={a.id} className={`rounded-xl border border-line bg-surface p-5 shadow-sm ${a.read ? "" : "border-l-4 border-accent"}`}>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-bold text-ink">{a.title}</h2>
                {!a.read && <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-white">New</span>}
              </div>
              <p className="text-xs text-muted">
                {formatIST(a.createdAt)} · {a.authorName}
                {a.audience === "course" && ` · ${a.courseTitle}`}
              </p>
              <p className="mt-2 whitespace-pre-wrap text-sm text-ink">{a.body}</p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
