import Link from "next/link";
import Breadcrumbs from "@/modules/shared/components/Breadcrumbs";

// Heading and tab bar for every Site Administration page. More tabs can be added to `tabs` later.
const tabs = [
  { key: "users", label: "Users", href: "/admin/site-administration/users" },
  { key: "courses", label: "Courses", href: "/admin/site-administration/courses" },
  { key: "batches", label: "Batches", href: "/admin/site-administration/batches" },
  { key: "bulk", label: "Bulk upload", href: "/admin/site-administration/bulk-upload" },
  { key: "reports", label: "Reports", href: "/admin/site-administration/reports" },
  { key: "activity", label: "Activity log", href: "/admin/site-administration/activity" },
  { key: "announcements", label: "Announcements", href: "/admin/site-administration/announcements" },
  { key: "settings", label: "Settings", href: "/admin/site-administration/settings" },
];

export default function SiteAdminFrame({
  active = "users",
  crumbs,
  children,
}: {
  active?: (typeof tabs)[number]["key"]; // which tab is highlighted
  crumbs: { label: string; href?: string }[]; // the part of the breadcrumbs after "Site Administration"
  children: React.ReactNode;
}) {
  return (
    <>
      <Breadcrumbs
        items={[
          { label: "Dashboard", href: "/admin" },
          { label: "Site Administration", href: "/admin/site-administration" },
          ...crumbs,
        ]}
      />
      <h1 className="text-2xl font-bold text-ink">Site Administration</h1>
      <nav aria-label="Site administration tabs" className="mt-3 flex gap-1 overflow-x-auto overflow-y-hidden border-b border-line">
        {tabs.map((tab) => (
          <Link
            key={tab.key}
            href={tab.href}
            aria-current={tab.key === active ? "page" : undefined}
            className={`-mb-px whitespace-nowrap border-b-2 px-4 py-2 text-sm font-semibold ${
              tab.key === active ? "border-accent text-ink" : "border-transparent text-muted hover:text-ink"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </nav>
      <div className="mt-5">{children}</div>
    </>
  );
}
