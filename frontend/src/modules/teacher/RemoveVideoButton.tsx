"use client";
import { useActionState } from "react";
import { removeVideoAction } from "./videoActions";
import { buttonStyle } from "@/modules/shared/components/formStyles";

export default function RemoveVideoButton({ videoId }: { videoId: number }) {
  const [state, action, pending] = useActionState(removeVideoAction, {});
  return (
    <form action={action} onSubmit={(e) => { if (!confirm("Remove this video? Students will no longer see it.")) e.preventDefault(); }}>
      <input type="hidden" name="videoId" value={videoId} />
      {state.error && <span role="alert" className="mr-2 text-xs text-accent-dark">{state.error}</span>}
      <button disabled={pending} className={buttonStyle("remove", true)}>
        {pending ? "Removing..." : "Remove video"}
      </button>
    </form>
  );
}
