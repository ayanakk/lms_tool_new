"use client";
// One form for both "Add user" and "Edit user" (edit when a `user` is given).
import { useActionState } from "react";
import { buttonClass, checkboxClass, FormMessage, inputClass, PasswordField } from "@/modules/shared/components/formParts";
import { createUserAction, updateUserAction } from "./actions";

type Existing = { id: string; firstName: string; lastName: string; email: string; phone: string | null; role: string };

export default function UserForm({ user }: { user?: Existing }) {
  const editing = !!user;
  const [state, action, pending] = useActionState(editing ? updateUserAction : createUserAction, {});
  const v = state.values ?? {}; // what was typed, if the last try had an error
  const value = (name: string, saved: string) => v[name] ?? saved;

  return (
    <form action={action} className="space-y-4">
      {user && <input type="hidden" name="id" value={user.id} />}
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
            {/* key: a new key makes React build the field again, so it shows the value that was typed before the error */}
            <select id="role" name="role" required key={`role-${v.role ?? ""}`} defaultValue={value("role", "")} className={inputClass}>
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

      <FormMessage state={state} />
      <button disabled={pending} className={buttonClass}>
        {pending ? "Saving..." : editing ? "Save changes" : "Add user"}
      </button>
    </form>
  );
}
