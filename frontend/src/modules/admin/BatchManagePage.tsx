import Link from "next/link";
import {
  type Batch,
  listBatchCourses,
  listBatchStudents,
  listCoursesNotInBatch,
  searchStudentsForBatch,
} from "@/data/batches";
import {
  addBatchCoursesAction,
  addBatchStudentsAction,
  removeBatchCoursesAction,
  removeBatchStudentsAction,
} from "./batchActions";
import BatchForm from "./BatchForm";
import EnrolBatchForm from "./EnrolBatchForm";
import Picker from "./Picker";
import SiteAdminFrame from "./SiteAdminFrame";
import { buttonClass } from "@/modules/shared/components/formStyles";

// Manage one batch: name/status, its courses, its students, and "enrol the whole batch".
export default function BatchManagePage({ batch, search, created }: { batch: Batch; search: string; created: boolean }) {
  const courses = listBatchCourses(batch.id);
  const otherCourses = listCoursesNotInBatch(batch.id);
  const students = listBatchStudents(batch.id);
  const candidates = searchStudentsForBatch(batch.id, search);
  const hidden = { batchId: String(batch.id) };
  const courseItems = (list: { id: number; title: string; category: string }[]) =>
    list.map((c) => ({ id: String(c.id), label: c.title, sub: c.category }));
  const studentItems = (list: { id: string; name: string; email: string }[]) =>
    list.map((s) => ({ id: s.id, label: s.name, sub: s.email }));

  return (
    <SiteAdminFrame active="batches" crumbs={[{ label: "Batches", href: "/admin/site-administration/batches" }, { label: batch.name }]}>
      {created && (
        <p role="status" className="mb-4 rounded-lg border border-green-300 bg-green-50 px-3 py-2 text-sm text-green-800">
          Batch created. Add courses and students below.
        </p>
      )}
      <div className="space-y-4">
        <section className="rounded-xl border border-line bg-surface p-5 shadow-sm">
          <h2 className="mb-4 font-bold text-ink">Batch details</h2>
          <BatchForm batch={batch} />
        </section>

        <section className="rounded-xl border border-line bg-surface p-5 shadow-sm">
          <h2 className="font-bold text-ink">Courses in this batch ({courses.length})</h2>
          <div className="mt-3 space-y-5">
            <Picker action={removeBatchCoursesAction} hidden={hidden} field="courseId" items={courseItems(courses)}
              buttonLabel="Remove selected courses" confirmText="Remove the ticked courses from this batch? Students stay enrolled in them."
              emptyText="No courses in this batch yet." />
            <div>
              <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-muted">Add courses</h3>
              <Picker action={addBatchCoursesAction} hidden={hidden} field="courseId" items={courseItems(otherCourses)}
                buttonLabel="Add selected courses" emptyText="Every course is already in this batch." />
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-line bg-surface p-5 shadow-sm">
          <h2 className="font-bold text-ink">Students in this batch ({students.length})</h2>
          <div className="mt-3 space-y-5">
            <Picker action={removeBatchStudentsAction} hidden={hidden} field="studentId" items={studentItems(students)}
              buttonLabel="Remove selected students" confirmText="Remove the ticked students from this batch? Their course enrollments are not changed."
              emptyText="No students in this batch yet." />
            <div>
              <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-muted">Add students</h3>
              <form method="get" className="mb-3 flex flex-wrap items-end gap-3">
                <div className="min-w-[14rem] flex-1 sm:max-w-sm">
                  <label htmlFor="q" className="mb-1 block text-xs font-semibold text-muted">Search name or email</label>
                  <input id="q" name="q" defaultValue={search} maxLength={100} className="w-full rounded-lg border border-line px-3 py-2 text-ink outline-none focus:border-accent focus:ring-2 focus:ring-accent/30" />
                </div>
                <button className={buttonClass}>Search</button>
                {search && <Link href={`/admin/site-administration/batches/${batch.id}`} className="py-2 text-sm font-semibold text-accent hover:underline">Clear</Link>}
              </form>
              <Picker action={addBatchStudentsAction} hidden={hidden} field="studentId" items={studentItems(candidates)}
                buttonLabel="Add selected students"
                emptyText={search ? "No students match your search (or they are already in the batch)." : "Every active student is already in this batch."} />
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-line bg-surface p-5 shadow-sm">
          <h2 className="mb-1 font-bold text-ink">Enrol the whole batch</h2>
          <p className="mb-3 text-sm text-muted">Enrols every student of this batch in every course of this batch.</p>
          {batch.status === "active" ? (
            <EnrolBatchForm batchId={batch.id} students={students.length} courses={courses.length} />
          ) : (
            <p className="text-sm text-muted">This batch is closed. Set it to Active to enrol it.</p>
          )}
        </section>
      </div>
    </SiteAdminFrame>
  );
}
