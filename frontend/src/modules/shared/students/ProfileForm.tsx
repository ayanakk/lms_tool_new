"use client";
// One profile section. Fields the viewer may not change are shown as plain text; the others are inputs.
// The action is passed in from the route file (admin or student), so this shared file knows no role module.
import { useActionState } from "react";
import { buttonClass, FormMessage, inputClass } from "@/modules/shared/components/formParts";
import type { ActionState } from "@/modules/shared/lib/actionState";
import type { Field } from "./fields";

export type FormField = Field & { value: string; editable: boolean };

export default function ProfileForm({
  action: saveAction,
  studentId,
  section,
  fields,
}: {
  action?: (prev: ActionState, formData: FormData) => Promise<ActionState>; // none = read-only view (a teacher)
  studentId: string;
  section: string;
  fields: FormField[];
}) {
  const [state, action, pending] = useActionState<ActionState, FormData>(saveAction ?? (async () => ({})), {});
  const typed = state.values ?? {}; // what was typed, if the last try had an error
  const anyEditable = fields.some((f) => f.editable);

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="studentId" value={studentId} />
      <input type="hidden" name="section" value={section} />
      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map((f) => {
          if (!f.editable) {
            if (f.type === "photo") return null;
            return (
              <div key={f.name}>
                <p className="mb-1 text-sm font-medium text-navy">{f.label}</p>
                <p className="min-h-[2.5rem] rounded-lg bg-gray-50 px-3 py-2 text-sm text-gray-700">{f.value || "Not given"}</p>
              </div>
            );
          }
          const common = { id: `${section}-${f.name}`, name: f.name, className: inputClass, defaultValue: typed[f.name] ?? f.value };
          return (
            <div key={f.name} className={f.type === "textarea" || f.type === "photo" ? "sm:col-span-2" : ""}>
              <label htmlFor={common.id} className="mb-1 block text-sm font-medium text-navy">{f.label} (optional)</label>
              {f.type === "textarea" ? (
                <textarea {...common} rows={3} maxLength={f.maxLength} />
              ) : f.type === "photo" ? (
                <>
                  <input id={common.id} name="photo" type="file" accept="image/jpeg,image/png" className="block w-full text-sm text-gray-600 file:mr-3 file:rounded-lg file:border-0 file:bg-navy file:px-3 file:py-2 file:text-sm file:font-semibold file:text-white" />
                  <p className="mt-1 text-xs text-gray-500">JPG or PNG, up to 2 MB. Choosing a new photo replaces the old one.</p>
                </>
              ) : (
                <input {...common} type={f.type} maxLength={f.maxLength} step={f.step} min={f.min} max={f.max} />
              )}
            </div>
          );
        })}
      </div>
      {anyEditable && (
        <>
          <FormMessage state={state} />
          <button disabled={pending} className={buttonClass}>{pending ? "Saving..." : "Save"}</button>
        </>
      )}
    </form>
  );
}
