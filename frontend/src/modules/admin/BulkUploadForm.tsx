"use client";
// Choose a CSV, check it (Preview), then Import. Nothing is saved until "Import" is pressed.
import { useActionState, useState } from "react";
import { buttonClass, FormMessage, inputClass } from "@/modules/shared/components/formParts";
import { bulkStudentsAction } from "./bulkActions";
import { fingerprint, type BulkState } from "./bulkShared";

export default function BulkUploadForm({ targets }: { targets: { value: string; label: string }[] }) {
  const [state, action, pending] = useActionState<BulkState, FormData>(bulkStudentsAction, {});
  const [csv, setCsv] = useState("");
  const [fileName, setFileName] = useState("");
  const [tooBig, setTooBig] = useState(false);
  const [target, setTarget] = useState(""); // kept in state: a form action would otherwise reset the choice between Preview and Import

  async function chooseFile(file: File | undefined) {
    setTooBig(false);
    if (!file) { setCsv(""); setFileName(""); return; }
    if (file.size > 100_000) { setTooBig(true); setCsv(""); setFileName(""); return; }
    setCsv(await file.text());
    setFileName(file.name);
  }

  const rows = state.checked === fingerprint(csv) && csv ? state.rows : undefined; // hide a preview of an older file
  const errorCount = rows?.filter((r) => r.errors.length > 0).length ?? 0;
  const canImport = !!rows && rows.length > 0 && errorCount === 0 && !state.success;

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="csv" value={csv} />
      <div>
        <label htmlFor="file" className="mb-1 block text-sm font-medium text-navy">CSV file</label>
        <input
          id="file"
          type="file"
          accept=".csv,text/csv"
          onChange={(e) => chooseFile(e.target.files?.[0])}
          className="block w-full text-sm text-gray-600 file:mr-3 file:rounded-lg file:border-0 file:bg-navy file:px-3 file:py-2 file:text-sm file:font-semibold file:text-white"
        />
        {fileName && <p className="mt-1 text-xs text-gray-500">Chosen: {fileName}</p>}
        {tooBig && <p className="mt-1 text-xs font-semibold text-accent-dark">This file is too large (up to 100 KB).</p>}
      </div>
      <div className="sm:w-1/2">
        <label htmlFor="target" className="mb-1 block text-sm font-medium text-navy">Enrol the new students in (optional)</label>
        {/* The value is sent from the hidden input (state). A form action resets the visible fields, so they are only for display. */}
        <input type="hidden" name="target" value={target} />
        <select id="target" key={`${pending}-${state.checked ?? ""}-${state.success ?? ""}`} value={target} onChange={(e) => setTarget(e.target.value)} className={inputClass}>
          <option value="">Do not enrol anywhere</option>
          {targets.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
        </select>
      </div>

      <FormMessage state={state} />

      {rows && (
        <div>
          <p className="mb-2 text-sm font-semibold text-navy">
            {rows.length} row{rows.length === 1 ? "" : "s"} checked: {rows.length - errorCount} fine, {errorCount} with errors.
          </p>
          <div className="overflow-x-auto rounded-lg border border-gray-200">
            <table className="w-full min-w-[44rem] text-left text-sm">
              <thead className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500">
                <tr><th className="px-3 py-2">Line</th><th className="px-3 py-2">Name</th><th className="px-3 py-2">Email</th><th className="px-3 py-2">Phone</th><th className="px-3 py-2">Courses</th><th className="px-3 py-2">Check</th></tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {rows.map((r) => (
                  <tr key={r.line} className={r.errors.length ? "bg-accent/5" : ""}>
                    <td className="px-3 py-2 text-gray-500">{r.line}</td>
                    <td className="px-3 py-2 text-navy">{r.firstName} {r.lastName}</td>
                    <td className="px-3 py-2 text-gray-600">{r.email}</td>
                    <td className="px-3 py-2 text-gray-600">{r.phone}</td>
                    <td className="px-3 py-2 text-gray-600">{r.courses.join(", ")}</td>
                    <td className="px-3 py-2">
                      {r.errors.length ? <span className="font-semibold text-accent-dark">{r.errors.join(" ")}</span> : <span className="text-green-800">OK</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <button name="intent" value="preview" disabled={pending || !csv} className={buttonClass}>
          {pending ? "Checking..." : "Preview (nothing is saved)"}
        </button>
        {canImport && (
          <button name="intent" value="import" disabled={pending} className="rounded-lg bg-navy px-4 py-2 text-sm font-semibold text-white hover:bg-navy/90 disabled:opacity-60">
            {pending ? "Importing..." : `Confirm and import ${rows.length} student${rows.length === 1 ? "" : "s"}`}
          </button>
        )}
      </div>
    </form>
  );
}
