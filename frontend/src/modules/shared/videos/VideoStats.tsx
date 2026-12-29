import type { ReactNode } from "react";
import type { Person } from "@/data/courses";
import type { Video, VideoProgress } from "@/data/videos";
import { formatIST } from "@/modules/shared/lib/dates";
import { formatSeconds, percentCovered } from "./format";

// What a teacher or admin sees for one video: the title, an optional button (teacher: "Remove"),
// and every enrolled student's figures. A student who never pressed play shows "Not watched".
export default function VideoStats({
  video,
  students,
  progress,
  actions,
}: {
  video: Video;
  students: Person[];
  progress: VideoProgress[]; // the progress rows of this video only
  actions?: ReactNode;
}) {
  const byStudent = new Map(progress.map((p) => [p.userId, p]));
  const watchedCount = students.filter((s) => byStudent.has(s.id)).length;
  return (
    <div className="rounded-xl border border-gray-200 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-medium text-navy">{video.title}</p>
          <a href={`https://www.youtube.com/watch?v=${video.youtubeId}`} target="_blank" rel="noreferrer" className="text-xs font-semibold text-accent hover:underline">
            Open on YouTube
          </a>
        </div>
        {actions}
      </div>
      <details className="mt-2">
        <summary className="cursor-pointer text-sm font-semibold text-navy">
          Student progress ({watchedCount} of {students.length} watched)
        </summary>
        {students.length === 0 ? (
          <p className="mt-2 text-sm text-gray-500">No students are enrolled in this course.</p>
        ) : (
          <div className="relative mt-2 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="py-1 pr-3">Student</th>
                  <th className="py-1 pr-3">Plays</th>
                  <th className="py-1 pr-3">Watch time</th>
                  <th className="py-1 pr-3">Covered</th>
                  <th className="py-1">Last watched</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {students.map((s) => {
                  const p = byStudent.get(s.id);
                  return (
                    <tr key={s.id}>
                      <td className="py-1 pr-3 text-navy">{s.name}</td>
                      {p ? (
                        <>
                          <td className="py-1 pr-3">{p.plays}</td>
                          <td className="py-1 pr-3">{formatSeconds(p.watchSeconds)}</td>
                          <td className="py-1 pr-3">{percentCovered(p.coveredSeconds, p.durationSeconds)}%</td>
                          <td className="py-1">{formatIST(p.lastWatchedAt)}</td>
                        </>
                      ) : (
                        <td colSpan={4} className="py-1 text-gray-500">
                          Not watched
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </details>
    </div>
  );
}
