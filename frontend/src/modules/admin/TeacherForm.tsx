"use client";
// Assign or change the teacher of a course.
import { useActionState } from "react";
import { buttonClass, FormMessage, inputClass } from "@/modules/shared/components/formParts";
import { assignTeacherAction } from "./courseActions";

export default function TeacherForm({
  courseId,
  teacherId,
  teachers,
}: {
  courseId: number;
  teacherId: string;
  teachers: { id: string; name: string; email: string }[];
}) {
  const [state, action, pending] = useActionState(assignTeacherAction, {});
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="courseId" value={courseId} />
      <div className="sm:w-1/2">
        <label htmlFor="teacherId" className="mb-1 block text-sm font-medium text-navy">Teacher</label>
        <select id="teacherId" name="teacherId" defaultValue={teacherId} className={inputClass}>
          {!teachers.some((t) => t.id === teacherId) && <option value={teacherId}>(current teacher is suspended)</option>}
          {teachers.map((t) => (
            <option key={t.id} value={t.id}>{t.name} ({t.email})</option>
          ))}
        </select>
      </div>
      <FormMessage state={state} />
      <button disabled={pending} className={buttonClass}>{pending ? "Saving..." : "Save teacher"}</button>
    </form>
  );
}
