"use client";
import { useActionState } from "react";
import { removeVideoAction } from "./videoActions";

export default function RemoveVideoButton({ videoId }: { videoId: number }) {
  const [state, action, pending] = useActionState(removeVideoAction, {});
  return (
    <form action={action} onSubmit={(e) => { if (!confirm("Remove this video? Students will no longer see it.")) e.preventDefault(); }}>
      <input type="hidden" name="videoId" value={videoId} />
      {state.error && <span role="alert" className="mr-2 text-xs text-accent-dark">{state.error}</span>}
      <button disabled={pending} className="rounded-lg border border-accent px-3 py-1 text-xs font-semibold text-accent-dark hover:bg-accent/10 disabled:opacity-60">
        {pending ? "Removing..." : "Remove video"}
      </button>
    </form>
  );
}
