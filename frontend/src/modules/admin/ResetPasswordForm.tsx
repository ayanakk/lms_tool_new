"use client";
import { useActionState } from "react";
import { buttonClass, checkboxClass, FormMessage, PasswordField } from "@/modules/shared/components/formParts";
import { resetPasswordAction } from "./actions";

export default function ResetPasswordForm({ userId }: { userId: string }) {
  const [state, action, pending] = useActionState(resetPasswordAction, {});
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="id" value={userId} />
      <div className="sm:w-1/2 sm:pr-2">
        <PasswordField name="password" label="New password" />
      </div>
      <label className="flex items-center gap-2 text-sm text-navy">
        <input type="checkbox" name="forcePasswordChange" defaultChecked className={checkboxClass} /> Force password change at the next login
      </label>
      <FormMessage state={state} />
      <button disabled={pending} className={buttonClass}>
        {pending ? "Saving..." : "Reset password"}
      </button>
    </form>
  );
}
