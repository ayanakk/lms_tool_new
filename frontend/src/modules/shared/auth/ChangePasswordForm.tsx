"use client";
import { useActionState } from "react";
import { buttonClass, FormMessage, PasswordField } from "@/modules/shared/components/formParts";
import { changePassword } from "./actions";

export default function ChangePasswordForm() {
  const [state, action, pending] = useActionState(changePassword, {});
  return (
    <form action={action} className="space-y-4">
      <PasswordField name="currentPassword" label="Current password" autoComplete="current-password" showRules={false} />
      <PasswordField name="newPassword" label="New password" />
      <PasswordField name="confirmPassword" label="Confirm new password" showRules={false} />
      <FormMessage state={state} />
      <button disabled={pending} className={`${buttonClass} w-full py-2.5`}>
        {pending ? "Saving..." : "Change password"}
      </button>
    </form>
  );
}
