"use client";
// Tick boxes for the courses of a user (inside the Add user / Edit user form). The ticked ones are sent as "courseId".
import { checkboxClass } from "@/modules/shared/components/formParts";

export type CourseOption = { id: number; title: string; category: string; status: string; teacherId: string; teacherName: string };

export default function CoursePicker({
  role,
  courses,
  selected,
  lockedIds,
  resetKey,
  onChange,
}: {
  role: "teacher" | "student";
  courses: CourseOption[];
  selected: number[];
  lockedIds: number[]; // ticked and cannot be unticked here (a course must keep a teacher)
  resetKey: string; // changes after every form action, so the tick boxes are drawn again from `selected`
  onChange: (ids: number[]) => void;
}) {
  const toggle = (id: number, on: boolean) => onChange(on ? [...selected, id] : selected.filter((x) => x !== id));

  return (
    <fieldset className="rounded-lg border border-gray-200 p-4">
      <legend className="px-2 text-sm font-semibold text-navy">{role === "teacher" ? "Courses this teacher teaches" : "Courses for this student"}</legend>
      <p className="mb-2 text-xs text-gray-500">
        {role === "teacher"
          ? "A course has one teacher. Ticking a course replaces its current teacher (you will be asked to confirm)."
          : "Unticking a course removes the student from it. Their submissions and marks are kept."}
      </p>
      {/* The ticked courses are sent from these hidden inputs (state). The tick boxes below are for display and clicking only. */}
      {selected.map((id) => <input key={id} type="hidden" name="courseId" value={id} />)}
      {courses.length === 0 ? (
        <p className="text-sm text-gray-500">There are no courses yet.</p>
      ) : (
        <ul key={resetKey} className="max-h-64 divide-y divide-gray-100 overflow-y-auto rounded-lg border border-gray-200">
          {courses.map((c) => {
            const locked = lockedIds.includes(c.id);
            return (
              <li key={c.id}>
                <label className="flex cursor-pointer flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2 text-sm hover:bg-gray-50">
                  <input
                    type="checkbox"
                    value={c.id}
                    checked={selected.includes(c.id)}
                    disabled={locked}
                    onChange={(e) => toggle(c.id, e.target.checked)}
                    className={checkboxClass}
                  />
                  <span className="font-medium text-navy">{c.title}</span>
                  <span className="text-gray-500">{c.category}</span>
                  {c.status === "hidden" && <span className="rounded-full bg-gray-200 px-2 py-0.5 text-xs font-semibold text-gray-800">Hidden</span>}
                  <span className="text-xs text-gray-500">
                    {locked ? "Taught by this teacher now" : `Teacher now: ${c.teacherName}`}
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      )}
      {role === "teacher" && lockedIds.length > 0 && (
        <p className="mt-2 text-xs text-gray-500">Courses this teacher already teaches stay ticked. To move one, pick a new teacher on that course&apos;s Manage page.</p>
      )}
    </fieldset>
  );
}
