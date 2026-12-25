"use client";
// Small pieces shared by all the forms.
import { useState, type ReactNode } from "react";
import type { ActionState } from "@/modules/shared/lib/actionState";
import Icon from "./icons";
import { inputClass } from "./formStyles";

export { buttonClass, checkboxClass, inputClass } from "./formStyles"; // so forms can import everything from here

// Password input with a Show / Hide button and the password rules underneath.
export function PasswordField({
  name,
  label,
  autoComplete = "new-password",
  showRules = true,
}: {
  name: string;
  label: string;
  autoComplete?: string;
  showRules?: boolean;
}) {
  const [show, setShow] = useState(false);
  const id = `field-${name}`;
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-navy">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          name={name}
          type={show ? "text" : "password"}
          autoComplete={autoComplete}
          required
          className={`${inputClass} pr-16`}
        />
        <button
          type="button"
          onClick={() => setShow(!show)}
          className="absolute inset-y-0 right-3 text-sm font-medium text-gray-500 hover:text-navy"
        >
          {show ? "Hide" : "Show"}
        </button>
      </div>
      {showRules && (
        <p className="mt-1 text-xs text-gray-500">
          At least 8 characters, with a digit, a lowercase letter, an uppercase letter and a special character.
        </p>
      )}
    </div>
  );
}

// Shows the result of an action: red for an error, green for success.
export function FormMessage({ state }: { state: ActionState }) {
  if (state.error)
    return (
      <p role="alert" className="rounded-lg border border-accent/30 bg-accent/10 px-3 py-2 text-sm text-accent-dark">
        {state.error}
      </p>
    );
  if (state.success)
    return (
      <p role="status" className="rounded-lg border border-green-300 bg-green-50 px-3 py-2 text-sm text-green-800">
        {state.success}
      </p>
    );
  return null;
}

// File picker that only accepts PDFs up to 5 MB (the server checks again; this is just a quick warning).
export function PdfInput({ name = "file" }: { name?: string }) {
  const [warning, setWarning] = useState("");
  return (
    <div>
      <input
        name={name}
        type="file"
        accept="application/pdf,.pdf"
        required
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file && file.size > 5 * 1024 * 1024) {
            setWarning("This file is larger than 5 MB.");
            e.target.value = "";
          } else {
            setWarning("");
          }
        }}
        className="block w-full text-sm text-gray-600 file:mr-3 file:rounded-lg file:border-0 file:bg-navy file:px-3 file:py-2 file:text-sm file:font-semibold file:text-white"
      />
      <p className="mt-1 text-xs text-gray-500">PDF only, up to 5 MB.</p>
      {warning && <p className="text-xs font-semibold text-accent-dark">{warning}</p>}
    </div>
  );
}

// A clear "+ Add ..." button that opens a form underneath (for teacher actions on the course page).
// It is a <details>/<summary>, so it opens and closes without extra code.
export function ActionPanel({ label, children, plus = true }: { label: string; children: ReactNode; plus?: boolean }) {
  return (
    <details className="group mt-3">
      <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 rounded-lg border border-navy/20 bg-white px-3 py-1.5 text-sm font-semibold text-navy transition hover:border-accent hover:text-accent group-open:border-accent group-open:text-accent [&::-webkit-details-marker]:hidden">
        {plus && <Icon name="plus" />}
        {label}
      </summary>
      <div className="mt-3 rounded-xl border border-gray-200 bg-gray-50 p-4">{children}</div>
    </details>
  );
}
