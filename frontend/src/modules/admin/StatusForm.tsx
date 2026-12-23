"use client";
// Suspend (asks "are you sure?" first) or reactivate a user.
import { useActionState } from "react";
import { buttonClass, FormMessage } from "@/modules/shared/components/formParts";
import { setStatusAction } from "./actions";

export default function StatusForm({ userId, userName, status, isSelf }: { userId: string; userName: string; status: "active" | "suspended"; isSelf: boolean }) {
  const [state, action, pending] = useActionState(setStatusAction, {});

  if (isSelf) {
    return <p className="text-sm text-gray-600">This is your own account, so it cannot be suspended.</p>;
  }

  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="id" value={userId} />
      {status === "suspended" ? (
        <>
          <input type="hidden" name="status" value="active" />
          <p className="text-sm text-gray-600">This user is suspended and cannot log in.</p>
          <button disabled={pending} className={buttonClass}>
            {pending ? "Saving..." : "Reactivate user"}
          </button>
        </>
      ) : (
        <>
          <input type="hidden" name="status" value="suspended" />
          <details className="rounded-lg border border-accent/40 p-3">
            <summary className="cursor-pointer text-sm font-semibold text-accent-dark">Suspend user...</summary>
            <p className="mt-3 text-sm text-navy">
              Suspend <strong>{userName}</strong>? They will be logged out straight away and cannot log in until you reactivate them.
            </p>
            <button disabled={pending} className={`${buttonClass} mt-3`}>
              {pending ? "Saving..." : "Yes, suspend this user"}
            </button>
          </details>
        </>
      )}
      <FormMessage state={state} />
    </form>
  );
}
