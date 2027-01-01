"use client";
import { useActionState, useEffect, useRef } from "react";
import { uploadMaterial } from "./actions";
import { ActionPanel, buttonClass, FormMessage, inputClass, PdfInput } from "@/modules/shared/components/formParts";

export default function UploadMaterialForm({ sectionId }: { sectionId: number }) {
  const [state, action, pending] = useActionState(uploadMaterial, {});
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.success) form.current?.reset();
  }, [state]);

  return (
    <ActionPanel label="Upload notes">
      <form ref={form} action={action} className="space-y-3">
        <input type="hidden" name="sectionId" value={sectionId} />
        <input name="title" aria-label="Notes title" placeholder="Title, for example: Chapter 1 notes" required maxLength={120} className={inputClass} />
        <PdfInput />
        <FormMessage state={state} />
        <button disabled={pending} className={buttonClass}>
          {pending ? "Uploading..." : "Upload"}
        </button>
      </form>
    </ActionPanel>
  );
}
