import type { Submission } from "@/data/assignments";

// File name with View and Download links for one submission.
export default function FileLinks({ submission }: { submission: Submission }) {
  return (
    <div className="flex flex-wrap items-center gap-3 text-sm">
      <span className="text-gray-600">{submission.fileName}</span>
      <a href={`/files/submission/${submission.id}`} target="_blank" className="font-semibold text-accent hover:underline">
        View
      </a>
      <a href={`/files/submission/${submission.id}?download=1`} className="font-semibold text-accent hover:underline">
        Download
      </a>
    </div>
  );
}
