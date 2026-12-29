import Link from "next/link";
import { listBatches } from "@/data/batches";
import { formatDateIST } from "@/modules/shared/lib/dates";
import SiteAdminFrame from "./SiteAdminFrame";
import { buttonStyle } from "@/modules/shared/components/formStyles";

export default function BatchesPage() {
  const batches = listBatches();
  return (
    <SiteAdminFrame active="batches" crumbs={[{ label: "Batches" }]}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-navy">Batches</h2>
        <Link href="/admin/site-administration/batches/new" className={buttonStyle("key")}>
          Create batch
        </Link>
      </div>
      <div className="mt-4 relative overflow-x-auto rounded-2xl bg-white shadow">
        <table className="w-full min-w-[36rem] text-left text-sm">
          <thead className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Courses</th>
              <th className="px-4 py-3">Students</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Created</th>
              <th className="px-4 py-3"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {batches.map((b) => (
              <tr key={b.id}>
                <td className="px-4 py-3 font-medium text-navy">
                  <Link href={`/admin/site-administration/batches/${b.id}`} className="hover:text-accent hover:underline">{b.name}</Link>
                </td>
                <td className="px-4 py-3 text-gray-600">{b.courseCount}</td>
                <td className="px-4 py-3 text-gray-600">{b.studentCount}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-3 py-0.5 text-xs font-semibold ${b.status === "active" ? "bg-green-100 text-green-800" : "bg-gray-200 text-gray-800"}`}>
                    {b.status === "active" ? "Active" : "Closed"}
                  </span>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-gray-600">{formatDateIST(b.createdAt)}</td>
                <td className="px-4 py-3 text-right">
                  <Link href={`/admin/site-administration/batches/${b.id}`} className="font-semibold text-accent hover:underline">Manage</Link>
                </td>
              </tr>
            ))}
            {batches.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-500">There are no batches yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </SiteAdminFrame>
  );
}
