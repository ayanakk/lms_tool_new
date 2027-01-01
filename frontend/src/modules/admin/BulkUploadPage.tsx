import { listBatches } from "@/data/batches";
import { getCoursesForUser } from "@/data/courses";
import type { User } from "@/data/users";
import BulkUploadForm from "./BulkUploadForm";
import { MAX_ROWS } from "./bulkUpload";
import SiteAdminFrame from "./SiteAdminFrame";

export default function BulkUploadPage({ admin }: { admin: User }) {
  const targets = [
    ...getCoursesForUser(admin).map((c) => ({ value: `course:${c.id}`, label: `Course: ${c.title}` })),
    ...listBatches().filter((b) => b.status === "active").map((b) => ({ value: `batch:${b.id}`, label: `Batch: ${b.name} (enrols in all its courses)` })),
  ];
  return (
    <SiteAdminFrame active="bulk" crumbs={[{ label: "Bulk upload" }]}>
      <section className="rounded-xl border border-line bg-surface p-5 shadow-sm">
        <h2 className="font-bold text-ink">Bulk student upload</h2>
        <ol className="mb-4 mt-2 list-decimal space-y-1 pl-5 text-sm text-muted">
          <li>
            Download the <a href="/admin/site-administration/bulk-upload/sample" className="font-semibold text-accent hover:underline">sample CSV file</a> and
            fill it in (up to {MAX_ROWS} students). Columns: first_name, last_name, email, password, and the optional phone and courses.
            In <b>courses</b> write the course titles exactly as on the Courses tab; separate several with a semicolon (;).
          </li>
          <li>Choose the file and press Preview. Every row is checked and errors are shown line by line. Nothing is saved yet.</li>
          <li>When there are no errors, press Confirm and import. The students must choose a new password at their first login.</li>
        </ol>
        <BulkUploadForm targets={targets} />
      </section>
    </SiteAdminFrame>
  );
}
