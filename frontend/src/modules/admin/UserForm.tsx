"use client";
// One form for both "Add user" and "Edit user" (edit when a `user` is given).
import { useActionState, useRef, useState } from "react";
import { buttonClass, checkboxClass, FormMessage, inputClass, PasswordField } from "@/modules/shared/components/formParts";
import { createUserAction, updateUserAction } from "./actions";
import CoursePicker, { type CourseOption } from "./CoursePicker";

type Existing = { id: string; firstName: string; lastName: string; email: string; phone: string | null; role: string };

export default function UserForm({
  user,
  courses,
  assignedCourseIds = [],
}: {
  user?: Existing;
  courses: CourseOption[]; // every course, with its current teacher
  assignedCourseIds?: number[]; // edit: courses this teacher teaches / this student is enrolled in
}) {
  const editing = !!user;
  const [state, action, pending] = useActionState(editing ? updateUserAction : createUserAction, {});
  const v = state.values ?? {}; // what was typed, if the last try had an error
  const value = (name: string, saved: string) => v[name] ?? saved;

  const [role, setRole] = useState(user?.role ?? v.role ?? "");
  const [selected, setSelected] = useState<number[]>(assignedCourseIds);
  const [confirming, setConfirming] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const confirmed = useRef<HTMLInputElement>(null);

  // What the admin must confirm (the server works this out again and refuses without the confirmation).
  const nameForText = "this teacher";
  const messages: string[] = [];
  if (role === "teacher") {
    for (const c of courses.filter((c) => selected.includes(c.id) && !assignedCourseIds.includes(c.id))) {
      messages.push(`"${c.title}" is taught by ${c.teacherName}. ${c.teacherName} will be replaced by ${nameForText}.`);
    }
  } else if (role === "student") {
    for (const c of courses.filter((c) => assignedCourseIds.includes(c.id) && !selected.includes(c.id))) {
      messages.push(`Remove the student from "${c.title}". Their submissions and marks are kept.`);
    }
  }
  // A form action resets the visible fields. A new key makes React build the course boxes and the role select again from the state.
  const resetKey = `${pending}-${state.error ?? ""}-${state.success ?? ""}`;
  function confirmAndSave() {
    if (confirmed.current) confirmed.current.value = "yes";
    form.current?.requestSubmit(); // the form data is read right now, so the value can be cleared again straight away
    if (confirmed.current) confirmed.current.value = "";
    setConfirming(false);
  }

  return (
    <form ref={form} action={action} className="space-y-4">
      {user && <input type="hidden" name="id" value={user.id} />}
      <input type="hidden" name="confirmed" ref={confirmed} defaultValue="" />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="firstName" className="mb-1 block text-sm font-medium text-navy">First name</label>
          <input id="firstName" name="firstName" required maxLength={50} defaultValue={value("firstName", user?.firstName ?? "")} className={inputClass} />
        </div>
        <div>
          <label htmlFor="lastName" className="mb-1 block text-sm font-medium text-navy">Last name</label>
          <input id="lastName" name="lastName" required maxLength={50} defaultValue={value("lastName", user?.lastName ?? "")} className={inputClass} />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="email" className="mb-1 block text-sm font-medium text-navy">Email</label>
          <input id="email" name="email" type="email" required maxLength={254} defaultValue={value("email", user?.email ?? "")} className={inputClass} />
        </div>
        <div>
          <label htmlFor="phone" className="mb-1 block text-sm font-medium text-navy">Phone (optional)</label>
          <input id="phone" name="phone" type="tel" maxLength={20} defaultValue={value("phone", user?.phone ?? "")} className={inputClass} />
        </div>
      </div>

      {editing ? (
        <p className="text-sm text-gray-600">
          Role: <span className="font-semibold capitalize text-navy">{user.role}</span> (the role cannot be changed after the user is created)
        </p>
      ) : (
        <>
          <div className="sm:w-1/2 sm:pr-2">
            <label htmlFor="role" className="mb-1 block text-sm font-medium text-navy">Role</label>
            {/* The role is sent from the hidden input (state): a form action resets the visible fields, so this select is for display only. */}
            <input type="hidden" name="role" value={role} />
            <select id="role" key={resetKey} required value={role} onChange={(e) => { setRole(e.target.value); setSelected([]); setConfirming(false); }} className={inputClass}>
              <option value="" disabled>Choose a role...</option>
              <option value="teacher">Teacher</option>
              <option value="student">Student</option>
            </select>
          </div>
          <div className="sm:w-1/2 sm:pr-2">
            <PasswordField name="password" label="Password" />
          </div>
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm text-navy">
              <input type="checkbox" name="suspended" key={`s-${v.suspended ?? ""}`} defaultChecked={v.suspended === "on"} className={checkboxClass} /> Suspended (the user cannot log in)
            </label>
            <label className="flex items-center gap-2 text-sm text-navy">
              <input type="checkbox" name="forcePasswordChange" key={`f-${v.forcePasswordChange ?? ""}`} defaultChecked={v.forcePasswordChange === "on"} className={checkboxClass} /> Force password change (the user must choose a new password at the next login)
            </label>
          </div>
        </>
      )}

      {(role === "teacher" || role === "student") && (
        <CoursePicker
          role={role}
          courses={courses}
          selected={selected}
          resetKey={resetKey}
          lockedIds={role === "teacher" ? assignedCourseIds : []}
          onChange={(ids) => { setSelected(ids); setConfirming(false); }}
        />
      )}

      <FormMessage state={state} />

      {confirming && messages.length > 0 && (
        <div role="alertdialog" aria-label="Please confirm" className="rounded-lg border border-accent/40 bg-accent/5 p-4">
          <p className="text-sm font-semibold text-navy">Please confirm:</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-navy">
            {messages.map((m) => <li key={m}>{m}</li>)}
          </ul>
          <div className="mt-3 flex gap-3">
            <button type="button" onClick={confirmAndSave} className={buttonClass}>Yes, confirm and save</button>
            <button type="button" onClick={() => setConfirming(false)} className="text-sm font-semibold text-gray-600 hover:underline">Cancel</button>
          </div>
        </div>
      )}

      <button
        disabled={pending}
        onClick={(e) => {
          if (messages.length > 0 && !confirming) {
            e.preventDefault(); // ask first
            setConfirming(true);
          }
        }}
        className={buttonClass}
      >
        {pending ? "Saving..." : editing ? "Save changes" : "Add user"}
      </button>
    </form>
  );
}
