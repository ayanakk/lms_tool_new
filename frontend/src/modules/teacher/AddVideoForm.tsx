"use client";
import { useActionState, useEffect, useRef } from "react";
import { addVideoAction } from "./videoActions";
import { buttonClass, FormMessage, inputClass } from "@/modules/shared/components/formParts";

export default function AddVideoForm({ sectionId }: { sectionId: number }) {
  const [state, action, pending] = useActionState(addVideoAction, {});
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.success) form.current?.reset();
  }, [state]);

  return (
    <details className="mt-3 rounded-lg border border-gray-200 p-3">
      <summary className="cursor-pointer text-sm font-semibold text-navy">Add a YouTube video to this module</summary>
      <form ref={form} action={action} className="mt-3 space-y-3">
        <input type="hidden" name="sectionId" value={sectionId} />
        <input name="title" placeholder="Title, for example: Lecture 1" required maxLength={120} className={inputClass} />
        <input name="link" placeholder="YouTube link, for example: https://www.youtube.com/watch?v=..." required className={inputClass} />
        <p className="text-xs text-gray-500">The video must be public or unlisted, and the owner must allow embedding.</p>
        <FormMessage state={state} />
        <button disabled={pending} className={buttonClass}>
          {pending ? "Adding..." : "Add video"}
        </button>
      </form>
    </details>
  );
}
