import Link from "next/link";
import type { Course } from "@/data/courses";
import { inputClass } from "@/modules/shared/components/formStyles";
import type { Filters } from "./access";
import { buttonClass } from "@/modules/shared/components/formStyles";

// Course, batch (admin only) and due-date filters. A normal GET form, so it also works without JavaScript.
export default function FilterBar({
  filters,
  courses,
  batches,
  clearHref,
}: {
  filters: Filters;
  courses: Pick<Course, "id" | "title">[];
  batches?: { id: number; name: string }[];
  clearHref: string;
}) {
  const active = !!(filters.courseId || filters.batchId || filters.from || filters.to);
  return (
    <form method="get" className="mt-4 grid gap-3 rounded-xl border border-line bg-surface p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-[1fr_1fr_10rem_10rem_auto]">
      <div>
        <label htmlFor="course" className="mb-1 block text-xs font-semibold text-muted">Course</label>
        <select id="course" name="course" defaultValue={filters.courseId ? String(filters.courseId) : ""} className={inputClass}>
          <option value="">All courses</option>
          {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
        </select>
      </div>
      {batches ? (
        <div>
          <label htmlFor="batch" className="mb-1 block text-xs font-semibold text-muted">Batch</label>
          <select id="batch" name="batch" defaultValue={filters.batchId ? String(filters.batchId) : ""} className={inputClass}>
            <option value="">All batches</option>
            {batches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
        </div>
      ) : <div className="hidden lg:block" />}
      <div>
        <label htmlFor="from" className="mb-1 block text-xs font-semibold text-muted">Assignments due from</label>
        <input id="from" name="from" type="date" defaultValue={filters.from} className={inputClass} />
      </div>
      <div>
        <label htmlFor="to" className="mb-1 block text-xs font-semibold text-muted">Assignments due until</label>
        <input id="to" name="to" type="date" defaultValue={filters.to} className={inputClass} />
      </div>
      <div className="flex items-end gap-3">
        <button className={buttonClass}>Apply</button>
        {active && <Link href={clearHref} className="py-2 text-sm font-semibold text-accent hover:underline">Clear</Link>}
      </div>
    </form>
  );
}
