"use client";
// Choose a CSV, check it (Preview), then Import. Nothing is saved until "Import" is pressed.
import { useActionState, useState } from "react";
import { buttonClass, buttonStyle, FormMessage, inputClass } from "@/modules/shared/components/formParts";
import { bulkStudentsAction } from "./bulkActions";
import { fingerprint, type BulkState } from "./bulkShared";
import { fileInputClass } from "@/modules/shared/components/formStyles";
import { tableClass, theadClass } from "@/modules/shared/components/ui/table";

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
        <label htmlFor="file" className="mb-1 block text-sm font-medium text-ink">CSV file</label>
        <input
          id="file"
          type="file"
          accept=".csv,text/csv"
          onChange={(e) => chooseFile(e.target.files?.[0])}
          className={fileInputClass}
        />
        {fileName && <p className="mt-1 text-xs text-muted">Chosen: {fileName}</p>}
        {tooBig && <p className="mt-1 text-xs font-semibold text-danger">This file is too large (up to 100 KB).</p>}
      </div>
      <div className="sm:w-1/2">
        <label htmlFor="target" className="mb-1 block text-sm font-medium text-ink">Enrol the new students in (optional)</label>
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
          <p className="mb-2 text-sm font-semibold text-ink">
            {rows.length} row{rows.length === 1 ? "" : "s"} checked: {rows.length - errorCount} fine, {errorCount} with errors.
          </p>
          <div className="relative overflow-x-auto rounded-lg border border-line">
            <table className={`min-w-[44rem] ${tableClass}`}>
              <thead className={theadClass}>
                <tr><th className="px-3 py-2">Line</th><th className="px-3 py-2">Name</th><th className="px-3 py-2">Email</th><th className="px-3 py-2">Phone</th><th className="px-3 py-2">Courses</th><th className="px-3 py-2">Check</th></tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((r) => (
                  <tr key={r.line} className={r.errors.length ? "bg-accent/5" : ""}>
                    <td className="px-3 py-2 text-muted">{r.line}</td>
                    <td className="px-3 py-2 text-ink">{r.firstName} {r.lastName}</td>
                    <td className="px-3 py-2 text-muted">{r.email}</td>
                    <td className="px-3 py-2 text-muted">{r.phone}</td>
                    <td className="px-3 py-2 text-muted">{r.courses.join(", ")}</td>
                    <td className="px-3 py-2">
                      {r.errors.length ? <span className="font-semibold text-danger">{r.errors.join(" ")}</span> : <span className="text-green-800">OK</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <button name="intent" value="preview" disabled={pending || !csv} className={buttonStyle("normal")}>
          {pending ? "Checking..." : "Preview (nothing is saved)"}
        </button>
        {canImport && (
          <button name="intent" value="import" disabled={pending} className={buttonClass}>
            {pending ? "Importing..." : `Confirm and import ${rows.length} student${rows.length === 1 ? "" : "s"}`}
          </button>
        )}
      </div>
    </form>
  );
}
