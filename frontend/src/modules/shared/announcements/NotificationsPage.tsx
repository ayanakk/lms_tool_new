import { listAnnouncementsFor } from "@/data/announcements";
import type { User } from "@/data/users";
import Breadcrumbs from "@/modules/shared/components/Breadcrumbs";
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
      <Breadcrumbs items={[{ label: "Dashboard", href: dashboardPath(user.role) }, { label: "Notifications" }]} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-navy">Notifications</h1>
        {unread > 0 && (
          <form action={markAllReadAction}>
            <button className={buttonStyle("normal")}>Mark all as read ({unread})</button>
          </form>
        )}
      </div>
      {items.length === 0 ? (
        <p className="mt-6 rounded-2xl bg-white p-6 text-gray-600 shadow">There are no announcements for you yet.</p>
      ) : (
        <ul className="mt-6 space-y-3">
          {items.map((a) => (
            <li key={a.id} className={`rounded-2xl bg-white p-5 shadow ${a.read ? "" : "border-l-4 border-accent"}`}>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-bold text-navy">{a.title}</h2>
                {!a.read && <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-white">New</span>}
              </div>
              <p className="text-xs text-gray-500">
                {formatIST(a.createdAt)} · {a.authorName}
                {a.audience === "course" && ` · ${a.courseTitle}`}
              </p>
              <p className="mt-2 whitespace-pre-wrap text-sm text-gray-700">{a.body}</p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
