"use client";
// Forms for adding, editing and removing sections and lessons (shown to the course's teacher and to admins only).
import { useActionState, useEffect, useRef } from "react";
import { ActionPanel, buttonClass, buttonStyle, FormMessage, inputClass } from "@/modules/shared/components/formParts";
import {
  addLessonAction,
  addSectionAction,
  removeLessonAction,
  removeSectionAction,
  updateLessonAction,
  updateSectionAction,
} from "./contentActions";

// Clears the form after a successful "add".
function useResetOnSuccess(success?: string) {
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (success) form.current?.reset();
  }, [success]);
  return form;
}

// A "Remove" button that asks first. `idName` is the hidden field the action reads.
function RemoveButton({ action, idName, id, label, confirmText }: { action: typeof removeSectionAction; idName: string; id: number; label: string; confirmText: string }) {
  const [state, run, pending] = useActionState(action, {});
  return (
    <form action={run} onSubmit={(e) => { if (!confirm(confirmText)) e.preventDefault(); }} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name={idName} value={id} />
      <button disabled={pending} className={buttonStyle("remove")}>
        {pending ? "Removing..." : label}
      </button>
      {state.error && <span role="alert" className="text-sm text-danger">{state.error}</span>}
    </form>
  );
}

export function AddSectionForm({ courseId }: { courseId: number }) {
  const [state, action, pending] = useActionState(addSectionAction, {});
  const form = useResetOnSuccess(state.success);
  return (
    <ActionPanel label="Add section">
      <form ref={form} action={action} className="space-y-3">
        <input type="hidden" name="courseId" value={courseId} />
        <input name="title" aria-label="Section title" placeholder="Section title, for example: Cost Management" required maxLength={120} className={inputClass} />
        <FormMessage state={state} />
        <button disabled={pending} className={buttonClass}>{pending ? "Adding..." : "Add section"}</button>
      </form>
    </ActionPanel>
  );
}

export function SectionEditor({ sectionId, title }: { sectionId: number; title: string }) {
  const [state, action, pending] = useActionState(updateSectionAction, {});
  return (
    <div className="flex flex-wrap items-start gap-3">
      <div className="min-w-0 flex-1">
        <ActionPanel label="Edit section" plus={false}>
          <form action={action} className="space-y-3">
            <input type="hidden" name="sectionId" value={sectionId} />
            <input name="title" defaultValue={title} required maxLength={120} aria-label="Section title" className={inputClass} />
            <FormMessage state={state} />
            <button disabled={pending} className={buttonClass}>{pending ? "Saving..." : "Save"}</button>
          </form>
        </ActionPanel>
      </div>
      <div className="mt-3">
        <RemoveButton action={removeSectionAction} idName="sectionId" id={sectionId} label="Remove section" confirmText="Remove this section? It can only be removed when it is empty." />
      </div>
    </div>
  );
}

export function AddLessonForm({ sectionId }: { sectionId: number }) {
  const [state, action, pending] = useActionState(addLessonAction, {});
  const form = useResetOnSuccess(state.success);
  return (
    <ActionPanel label="Add lesson">
      <form ref={form} action={action} className="space-y-3">
        <input type="hidden" name="sectionId" value={sectionId} />
        <input name="title" aria-label="Lesson title" placeholder="Lesson title" required maxLength={120} className={inputClass} />
        <textarea name="description" aria-label="Lesson description" placeholder="Short description (optional)" maxLength={500} rows={2} className={inputClass} />
        <FormMessage state={state} />
        <button disabled={pending} className={buttonClass}>{pending ? "Adding..." : "Add lesson"}</button>
      </form>
    </ActionPanel>
  );
}

// Edit and remove for one lesson, shown under its row.
export function LessonEditor({ lessonId, title, description }: { lessonId: number; title: string; description: string }) {
  const [state, action, pending] = useActionState(updateLessonAction, {});
  return (
    <div className="flex flex-wrap items-start gap-3">
      <div className="min-w-0 flex-1">
        <ActionPanel label="Edit" plus={false}>
          <form action={action} className="space-y-3">
            <input type="hidden" name="lessonId" value={lessonId} />
            <input name="title" defaultValue={title} required maxLength={120} aria-label="Lesson title" className={inputClass} />
            <textarea name="description" defaultValue={description} maxLength={500} rows={2} aria-label="Lesson description" className={inputClass} />
            <FormMessage state={state} />
            <button disabled={pending} className={buttonClass}>{pending ? "Saving..." : "Save"}</button>
          </form>
        </ActionPanel>
      </div>
      <div className="mt-3">
        <RemoveButton action={removeLessonAction} idName="lessonId" id={lessonId} label="Remove" confirmText="Remove this lesson? Students' completed marks for it are removed too." />
      </div>
    </div>
  );
}
