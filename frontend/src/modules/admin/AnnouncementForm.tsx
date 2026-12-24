"use client";
import { useActionState } from "react";
import { buttonClass, FormMessage, inputClass } from "@/modules/shared/components/formParts";
import { createAnnouncementAction } from "./announcementActions";

export default function AnnouncementForm({ courses }: { courses: { id: number; title: string }[] }) {
  const [state, action, pending] = useActionState(createAnnouncementAction, {});
  const v = state.values ?? {};
  return (
    <form action={action} className="space-y-4">
      <div>
        <label htmlFor="title" className="mb-1 block text-sm font-medium text-navy">Title</label>
        <input id="title" name="title" required maxLength={120} defaultValue={v.title ?? ""} key={`t-${v.title ?? ""}`} className={inputClass} />
      </div>
      <div>
        <label htmlFor="body" className="mb-1 block text-sm font-medium text-navy">Message</label>
        <textarea id="body" name="body" required maxLength={2000} rows={4} defaultValue={v.body ?? ""} key={`b-${v.body ?? ""}`} className={inputClass} />
      </div>
      <div className="sm:w-1/2">
        <label htmlFor="audience" className="mb-1 block text-sm font-medium text-navy">Who should see it</label>
        <select id="audience" name="audience" defaultValue={v.audience ?? "all"} key={`a-${v.audience ?? ""}`} className={inputClass}>
          <option value="all">Everyone</option>
          <optgroup label="A role">
            <option value="role:student">All students</option>
            <option value="role:teacher">All teachers</option>
            <option value="role:admin">All admins</option>
          </optgroup>
          <optgroup label="A course (its teacher and enrolled students)">
            {courses.map((c) => <option key={c.id} value={`course:${c.id}`}>{c.title}</option>)}
          </optgroup>
        </select>
      </div>
      <FormMessage state={state} />
      <button disabled={pending} className={buttonClass}>{pending ? "Publishing..." : "Publish announcement"}</button>
    </form>
  );
}
