import { listAllAnnouncements } from "@/data/announcements";
import { getCoursesForUser } from "@/data/courses";
import type { User } from "@/data/users";
import { formatIST } from "@/modules/shared/lib/dates";
import AnnouncementForm from "./AnnouncementForm";
import SiteAdminFrame from "./SiteAdminFrame";

export default function AnnouncementsPage({ admin }: { admin: User }) {
  const courses = getCoursesForUser(admin).map((c) => ({ id: c.id, title: c.title }));
  const past = listAllAnnouncements();
  return (
    <SiteAdminFrame active="announcements" crumbs={[{ label: "Announcements" }]}>
      <div className="space-y-4">
        <section className="rounded-2xl bg-white p-5 shadow">
          <h2 className="mb-4 text-lg font-bold text-navy">New announcement</h2>
          <AnnouncementForm courses={courses} />
        </section>
        <section className="rounded-2xl bg-white p-5 shadow">
          <h2 className="text-lg font-bold text-navy">Published announcements ({past.length})</h2>
          {past.length === 0 && <p className="mt-2 text-sm text-gray-500">Nothing published yet.</p>}
          <ul className="mt-3 divide-y divide-gray-100">
            {past.map((a) => (
              <li key={a.id} className="py-3">
                <p className="font-semibold text-navy">{a.title}</p>
                <p className="text-xs text-gray-500">
                  {formatIST(a.createdAt)} · by {a.authorName} · for{" "}
                  {a.audience === "all" ? "everyone" : a.audience === "role" ? `all ${a.role}s` : `course "${a.courseTitle}"`}
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm text-gray-700">{a.body}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </SiteAdminFrame>
  );
}
