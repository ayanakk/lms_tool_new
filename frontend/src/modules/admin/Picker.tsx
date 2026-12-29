"use client";
// A list with a tick box on every row and one button that acts on all ticked rows.
// Used to enrol / remove students and to add / remove batch members, so there is only one list component.
import { useActionState, useRef } from "react";
import { buttonClass, buttonStyle, checkboxClass, FormMessage } from "@/modules/shared/components/formParts";
import type { ActionState } from "@/modules/shared/lib/actionState";

export type PickerItem = { id: string; label: string; sub?: string };

export default function Picker({
  action,
  hidden,
  field,
  items,
  buttonLabel,
  confirmText,
  emptyText,
}: {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  hidden: Record<string, string>; // e.g. { courseId: "3" }
  field: string; // the name of the tick boxes, e.g. "studentId"
  items: PickerItem[];
  buttonLabel: string;
  confirmText?: string; // when set, the button sits behind an "are you sure?" step
  emptyText: string;
}) {
  const [state, run, pending] = useActionState(action, {});
  const form = useRef<HTMLFormElement>(null);

  if (items.length === 0) {
    return (
      <>
        <p className="text-sm text-gray-500">{emptyText}</p>
        <FormMessage state={state} />
      </>
    );
  }

  const selectAll = (checked: boolean) =>
    form.current?.querySelectorAll<HTMLInputElement>(`input[name="${field}"]`).forEach((box) => (box.checked = checked));

  const button = (
    <button disabled={pending} className={confirmText ? buttonStyle("remove") : buttonClass}>
      {pending ? "Saving..." : confirmText ? "Yes, " + buttonLabel.toLowerCase() : buttonLabel}
    </button>
  );

  return (
    <form ref={form} action={run} className="space-y-3">
      {Object.entries(hidden).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <label className="flex items-center gap-2 text-sm font-semibold text-navy">
        <input type="checkbox" onChange={(e) => selectAll(e.target.checked)} className={checkboxClass} /> Select all ({items.length})
      </label>
      <ul className="max-h-72 divide-y divide-gray-100 overflow-y-auto rounded-lg border border-gray-200">
        {items.map((item) => (
          <li key={item.id}>
            <label className="flex cursor-pointer items-center gap-3 px-3 py-2 text-sm hover:bg-gray-50">
              <input type="checkbox" name={field} value={item.id} className={checkboxClass} />
              <span className="font-medium text-navy">{item.label}</span>
              {item.sub && <span className="text-gray-500">{item.sub}</span>}
            </label>
          </li>
        ))}
      </ul>
      <FormMessage state={state} />
      {confirmText ? (
        <details className="rounded-lg border border-accent/40 p-3">
          <summary className="cursor-pointer text-sm font-semibold text-accent-dark">{buttonLabel}...</summary>
          <p className="mt-3 text-sm text-navy">{confirmText}</p>
          <div className="mt-3">{button}</div>
        </details>
      ) : (
        button
      )}
    </form>
  );
}
