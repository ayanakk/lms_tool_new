"use client";
// Edit (opens the form under the row) and Delete (asks first) for one exam mark.
import { useActionState } from "react";
import type { ExamMark } from "@/data/marks";
import { FormMessage } from "@/modules/shared/components/formParts";
import ExamMarkForm from "./ExamMarkForm";
import { deleteExamMarkAction } from "./markActions";
import { buttonStyle } from "@/modules/shared/components/formStyles";

export default function ExamRowActions({ exam }: { exam: ExamMark }) {
  const [state, action, pending] = useActionState(deleteExamMarkAction, {});
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-3">
        <details>
          <summary className={`${buttonStyle("normal", true)} cursor-pointer list-none`}>Edit</summary>
          <div className="mt-1 min-w-[20rem] rounded-xl border border-gray-200 bg-gray-50 p-3">
            <ExamMarkForm studentId={exam.studentId} courses={[]} exam={exam} />
          </div>
        </details>
        <form action={action} onSubmit={(e) => { if (!window.confirm("Delete this exam mark?")) e.preventDefault(); }}>
          <input type="hidden" name="examId" value={exam.id} />
          <button disabled={pending} className={buttonStyle("remove", true)}>Delete</button>
        </form>
      </div>
      <FormMessage state={state} />
    </div>
  );
}
