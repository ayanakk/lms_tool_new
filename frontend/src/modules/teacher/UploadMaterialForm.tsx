"use client";
import { useActionState, useEffect, useRef } from "react";
import { uploadMaterial } from "./actions";
import { buttonClass, FormMessage, inputClass, PdfInput } from "@/modules/shared/components/formParts";

export default function UploadMaterialForm({ sectionId }: { sectionId: number }) {
  const [state, action, pending] = useActionState(uploadMaterial, {});
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.success) form.current?.reset();
  }, [state]);

  return (
    <details className="mt-3 rounded-lg border border-gray-200 p-3">
      <summary className="cursor-pointer text-sm font-semibold text-navy">Upload PDF notes to this section</summary>
      <form ref={form} action={action} className="mt-3 space-y-3">
        <input type="hidden" name="sectionId" value={sectionId} />
        <input name="title" placeholder="Title, for example: Chapter 1 notes" required maxLength={120} className={inputClass} />
        <PdfInput />
        <FormMessage state={state} />
        <button disabled={pending} className={buttonClass}>
          {pending ? "Uploading..." : "Upload"}
        </button>
      </form>
    </details>
  );
}
