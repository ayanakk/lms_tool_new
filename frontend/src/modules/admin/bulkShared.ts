// Pieces of the bulk upload that the browser form also uses (no server-only imports here).

export type PreviewRow = { line: number; firstName: string; lastName: string; email: string; phone: string; courses: string[]; errors: string[] };

export type BulkState = {
  error?: string;
  success?: string;
  rows?: PreviewRow[];
  checked?: string; // fingerprint of the CSV that was checked, so the page knows the preview is still current (never the text itself)
};

// A short fingerprint of the file text (not secret, only used to tell whether the file changed since the preview).
// Browsers change line breaks to \r\n when a form is sent, so the breaks are made equal first.
export function fingerprint(rawCsv: string): string {
  const csv = rawCsv.replace(/\r\n?/g, "\n");
  let hash = 5381;
  for (let i = 0; i < csv.length; i++) hash = ((hash * 33) ^ csv.charCodeAt(i)) >>> 0;
  return `${csv.length}-${hash}`;
}
