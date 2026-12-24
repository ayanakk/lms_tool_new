"use client";
// One form for "Add course" and "Edit course" (edit when a `course` is given).
import { useActionState } from "react";
import { buttonClass, FormMessage, inputClass } from "@/modules/shared/components/formParts";
import { createCourseAction, updateCourseAction } from "./courseActions";

type Existing = { id: number; title: string; category: string; description: string; status: string };

export default function CourseForm({
  course,
  categories,
  teachers,
}: {
  course?: Existing;
  categories: string[]; // suggestions for the category field
  teachers?: { id: string; name: string }[]; // only when adding: a new course needs a teacher
}) {
  const editing = !!course;
  const [state, action, pending] = useActionState(editing ? updateCourseAction : createCourseAction, {});
  const v = state.values ?? {};
  const value = (name: string, saved: string) => v[name] ?? saved;

  return (
    <form action={action} className="space-y-4">
      {course && <input type="hidden" name="courseId" value={course.id} />}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="title" className="mb-1 block text-sm font-medium text-navy">Title</label>
          <input id="title" name="title" required maxLength={100} defaultValue={value("title", course?.title ?? "")} className={inputClass} />
        </div>
        <div>
          <label htmlFor="category" className="mb-1 block text-sm font-medium text-navy">Category</label>
          <input id="category" name="category" required maxLength={50} list="categories" defaultValue={value("category", course?.category ?? "")} className={inputClass} />
          <datalist id="categories">
            {categories.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </div>
      </div>
      <div>
        <label htmlFor="description" className="mb-1 block text-sm font-medium text-navy">Description</label>
        <textarea id="description" name="description" required maxLength={1000} rows={3} defaultValue={value("description", course?.description ?? "")} className={inputClass} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="status" className="mb-1 block text-sm font-medium text-navy">Visibility</label>
          <select id="status" name="status" key={`st-${v.status ?? ""}`} defaultValue={value("status", course?.status ?? "active")} className={inputClass}>
            <option value="active">Active (students can see it)</option>
            <option value="hidden">Hidden (students cannot see it)</option>
          </select>
        </div>
        {teachers && (
          <div>
            <label htmlFor="teacherId" className="mb-1 block text-sm font-medium text-navy">Teacher</label>
            <select id="teacherId" name="teacherId" required key={`t-${v.teacherId ?? ""}`} defaultValue={value("teacherId", "")} className={inputClass}>
              <option value="" disabled>Choose a teacher...</option>
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </div>
        )}
      </div>
      <FormMessage state={state} />
      <button disabled={pending} className={buttonClass}>
        {pending ? "Saving..." : editing ? "Save changes" : "Add course"}
      </button>
    </form>
  );
}
