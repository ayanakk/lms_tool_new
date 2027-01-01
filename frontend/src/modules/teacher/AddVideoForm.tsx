"use client";
import { useActionState, useEffect, useRef } from "react";
import { addVideoAction } from "./videoActions";
import { ActionPanel, buttonClass, FormMessage, inputClass } from "@/modules/shared/components/formParts";

export default function AddVideoForm({ sectionId }: { sectionId: number }) {
  const [state, action, pending] = useActionState(addVideoAction, {});
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.success) form.current?.reset();
  }, [state]);

  return (
    <ActionPanel label="Add video">
      <form ref={form} action={action} className="space-y-3">
        <input type="hidden" name="sectionId" value={sectionId} />
        <input name="title" aria-label="Video title" placeholder="Title, for example: Lecture 1" required maxLength={120} className={inputClass} />
        <input name="link" aria-label="YouTube link" placeholder="YouTube link, for example: https://www.youtube.com/watch?v=..." required className={inputClass} />
        <p className="text-xs text-muted">The video must be public or unlisted, and the owner must allow embedding.</p>
        <FormMessage state={state} />
        <button disabled={pending} className={buttonClass}>
          {pending ? "Adding..." : "Add video"}
        </button>
      </form>
    </ActionPanel>
  );
}
