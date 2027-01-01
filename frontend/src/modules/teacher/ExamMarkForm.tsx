"use client";
// Add an exam / test mark for a student (or, with `exam`, edit an existing one). The server checks everything again.
import { useActionState } from "react";
import type { ExamMark } from "@/data/marks";
import { buttonClass, FormMessage, inputClass } from "@/modules/shared/components/formParts";
import { addExamMarkAction, updateExamMarkAction } from "./markActions";

export default function ExamMarkForm({ studentId, courses, exam }: { studentId: string; courses: { id: number; title: string }[]; exam?: ExamMark }) {
  const [state, action, pending] = useActionState(exam ? updateExamMarkAction : addExamMarkAction, {});
  const v = state.values ?? {};
  const value = (name: string, saved: string) => v[name] ?? saved;
  const key = `${pending}-${state.error ?? ""}-${state.success ?? ""}`; // a form action resets the fields: rebuild them from the state

  if (!exam && courses.length === 0) return null;
  return (
    <form action={action} key={key} className={exam ? "mt-2 space-y-3" : "mt-4 space-y-3 rounded-xl border border-line bg-surface p-5 shadow-sm"}>
      {!exam && <h2 className="font-bold text-ink">Add a test or exam mark</h2>}
      {exam ? <input type="hidden" name="examId" value={exam.id} /> : <input type="hidden" name="studentId" value={studentId} />}
      <div className="grid gap-3 sm:grid-cols-3">
        {!exam && (
          <div>
            <label className="block text-sm font-medium text-ink">
            <span className="mb-1 block">Course</span>
            <select name="courseId" required defaultValue={value("courseId", "")} className={inputClass}>
              <option value="" disabled>Choose a course...</option>
              {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
            </label>
          </div>
        )}
        <div>
          <label className="block text-sm font-medium text-ink">
          <span className="mb-1 block">Subject</span>
          <input name="subject" required maxLength={80} defaultValue={value("subject", exam?.subject ?? "")} className={inputClass} />
          </label>
        </div>
        <div>
          <label className="block text-sm font-medium text-ink">
          <span className="mb-1 block">Exam name</span>
          <input name="examName" required maxLength={80} defaultValue={value("examName", exam?.examName ?? "")} className={inputClass} />
          </label>
        </div>
        <div>
          <label className="block text-sm font-medium text-ink">
          <span className="mb-1 block">Marks</span>
          <input name="marks" type="number" min={0} step="any" required defaultValue={value("marks", exam ? String(exam.marks) : "")} className={inputClass} />
          </label>
        </div>
        <div>
          <label className="block text-sm font-medium text-ink">
          <span className="mb-1 block">Maximum marks</span>
          <input name="maxMarks" type="number" min={1} max={1000} step="any" required defaultValue={value("maxMarks", exam ? String(exam.maxMarks) : "")} className={inputClass} />
          </label>
        </div>
        <div>
          <label className="block text-sm font-medium text-ink">
          <span className="mb-1 block">Exam date</span>
          <input name="examDate" type="date" required defaultValue={value("examDate", exam?.examDate ?? "")} className={inputClass} />
          </label>
        </div>
      </div>
      <FormMessage state={state} />
      <button disabled={pending} className={buttonClass}>{pending ? "Saving..." : exam ? "Save changes" : "Add mark"}</button>
    </form>
  );
}
