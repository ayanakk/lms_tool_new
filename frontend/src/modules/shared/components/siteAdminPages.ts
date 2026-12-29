// The Site Administration pages: listed in the sidebar and in the tab bar above each of these pages.
export const siteAdminPages = [
  { key: "users", label: "Users", href: "/admin/site-administration/users" },
  { key: "courses", label: "Courses", href: "/admin/site-administration/courses" },
  { key: "batches", label: "Batches", href: "/admin/site-administration/batches" },
  { key: "bulk", label: "Bulk upload", href: "/admin/site-administration/bulk-upload" },
  { key: "reports", label: "Reports", href: "/admin/site-administration/reports" },
  { key: "activity", label: "Activity log", href: "/admin/site-administration/activity" },
  { key: "announcements", label: "Announcements", href: "/admin/site-administration/announcements" },
  { key: "settings", label: "Settings", href: "/admin/site-administration/settings" },
] as const;
