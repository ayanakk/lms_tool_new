"use client";
import { useActionState, useEffect, useRef } from "react";
import { submitAssignment } from "./actions";
import { buttonStyle, FormMessage, PdfInput } from "@/modules/shared/components/formParts";

export default function SubmitForm({ assignmentId, hasSubmitted }: { assignmentId: number; hasSubmitted: boolean }) {
  const [state, action, pending] = useActionState(submitAssignment, {});
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.success) form.current?.reset();
  }, [state]);

  return (
    <form ref={form} action={action} className="mt-4 space-y-3">
      <input type="hidden" name="assignmentId" value={assignmentId} />
      <p className="text-sm font-medium text-navy">
        {hasSubmitted ? "Replace your file (allowed until it is graded)" : "Upload your answer as a PDF"}
      </p>
      <PdfInput />
      <FormMessage state={state} />
      <button disabled={pending} className={buttonStyle("key")}>
        {pending ? "Uploading..." : hasSubmitted ? "Replace submission" : "Submit"}
      </button>
    </form>
  );
}
