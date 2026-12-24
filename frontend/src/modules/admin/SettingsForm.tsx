"use client";
import { useActionState } from "react";
import { buttonClass, FormMessage, inputClass } from "@/modules/shared/components/formParts";
import type { Settings } from "@/data/settings";
import { saveSettingsAction } from "./settingsActions";

export default function SettingsForm({ settings }: { settings: Settings }) {
  const [state, action, pending] = useActionState(saveSettingsAction, {});
  const v = state.values ?? {};
  return (
    <form action={action} className="space-y-4">
      <div className="sm:w-2/3">
        <label htmlFor="instituteName" className="mb-1 block text-sm font-medium text-navy">Institute name</label>
        <input id="instituteName" name="instituteName" required maxLength={100} defaultValue={v.instituteName ?? settings.instituteName} className={inputClass} />
        <p className="mt-1 text-xs text-gray-500">Shown on the login page and in the page footer.</p>
      </div>
      <div className="sm:w-2/3">
        <label htmlFor="contactEmail" className="mb-1 block text-sm font-medium text-navy">Contact email (optional)</label>
        <input id="contactEmail" name="contactEmail" type="email" maxLength={254} defaultValue={v.contactEmail ?? settings.contactEmail} className={inputClass} />
        <p className="mt-1 text-xs text-gray-500">Shown on the login page and in the footer as &quot;need help?&quot;.</p>
      </div>
      <div className="sm:w-1/3">
        <label htmlFor="passingPercentage" className="mb-1 block text-sm font-medium text-navy">Passing percentage</label>
        <input id="passingPercentage" name="passingPercentage" type="number" min={1} max={100} step={1} required defaultValue={v.passingPercentage ?? settings.passingPercentage} className={inputClass} />
        <p className="mt-1 text-xs text-gray-500">Used for Passed / Failed in the reports and on a student&apos;s graded work.</p>
      </div>
      <FormMessage state={state} />
      <button disabled={pending} className={buttonClass}>{pending ? "Saving..." : "Save settings"}</button>
    </form>
  );
}
