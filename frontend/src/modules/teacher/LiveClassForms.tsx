"use client";
// The teacher's forms for live classes: add a class, and edit or remove one.
import { useActionState } from "react";
import { ActionPanel, buttonClass, buttonStyle, FormMessage, inputClass } from "@/modules/shared/components/formParts";
import { addClassAction, removeClassAction, updateClassAction } from "./liveActions";

type Values = Record<string, string>; // title, date, time (India time), minutes, link

function Fields({ values }: { values: Values }) {
  const label = "block text-sm font-medium text-navy";
  return (
    <>
      <label className={label}>
        Title
        <input name="title" defaultValue={values.title} required maxLength={120} className={inputClass} />
      </label>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className={label}>
          Date
          <input name="date" type="date" defaultValue={values.date} required className={inputClass} />
        </label>
        <label className={label}>
          Time (India)
          <input name="time" type="time" defaultValue={values.time} required className={inputClass} />
        </label>
        <label className={label}>
          Length (minutes)
          <input name="minutes" type="number" min={10} max={480} defaultValue={values.minutes ?? "60"} required className={inputClass} />
        </label>
      </div>
      <label className={label}>
        Zoom or Google Meet link
        <input name="link" type="url" defaultValue={values.link} required maxLength={500} placeholder="https://..." className={inputClass} />
      </label>
    </>
  );
}

export function AddClassForm({ courseId }: { courseId: number }) {
  const [state, action, pending] = useActionState(addClassAction, {});
  return (
    <ActionPanel label="Add live class">
      <form action={action} className="space-y-3">
        <input type="hidden" name="courseId" value={courseId} />
        {/* After an error the typed values are shown again; after success the form is empty. */}
        <Fields values={state.values ?? {}} />
        <FormMessage state={state} />
        <button disabled={pending} className={buttonClass}>{pending ? "Adding..." : "Add live class"}</button>
      </form>
    </ActionPanel>
  );
}

export function ClassEditor({ classId, values }: { classId: number; values: Values }) {
  const [state, action, pending] = useActionState(updateClassAction, {});
  const [removal, remove, removing] = useActionState(removeClassAction, {});
  return (
    <div className="flex flex-wrap items-start gap-3">
      <div className="min-w-0 flex-1">
        <ActionPanel label="Edit" plus={false}>
          <form action={action} className="space-y-3">
            <input type="hidden" name="classId" value={classId} />
            <Fields values={state.values ?? values} />
            <FormMessage state={state} />
            <button disabled={pending} className={buttonClass}>{pending ? "Saving..." : "Save"}</button>
          </form>
        </ActionPanel>
      </div>
      <form action={remove} onSubmit={(e) => { if (!confirm("Remove this class? Students will no longer see it.")) e.preventDefault(); }} className="mt-3">
        <input type="hidden" name="classId" value={classId} />
        <button disabled={removing} className={buttonStyle("remove")}>{removing ? "Removing..." : "Remove"}</button>
        {removal.error && <span role="alert" className="ml-2 text-sm text-accent-dark">{removal.error}</span>}
      </form>
    </div>
  );
}
