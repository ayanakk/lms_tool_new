import Link from "next/link";
import Breadcrumbs from "@/modules/shared/components/Breadcrumbs";
import { siteAdminPages } from "@/modules/shared/components/siteAdminPages";

// Heading and tab bar for every Site Administration page. The list of pages is in shared/components/siteAdminPages.ts.
export default function SiteAdminFrame({
  active = "users",
  crumbs,
  children,
}: {
  active?: (typeof siteAdminPages)[number]["key"]; // which tab is highlighted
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
      <h1 className="text-2xl font-bold text-navy">Site Administration</h1>
      <nav aria-label="Site administration tabs" className="mt-3 flex gap-1 overflow-x-auto border-b border-gray-300">
        {siteAdminPages.map((tab) => (
          <Link
            key={tab.key}
            href={tab.href}
            aria-current={tab.key === active ? "page" : undefined}
            className={`-mb-px whitespace-nowrap border-b-2 px-4 py-2 text-sm font-semibold ${
              tab.key === active ? "border-accent text-navy" : "border-transparent text-gray-500 hover:text-navy"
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
