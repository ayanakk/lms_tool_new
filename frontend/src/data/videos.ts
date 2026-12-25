// YouTube videos and what each student watched. The server actions check role, enrolment and course ownership before calling these.
import "server-only";
import { db } from "./db";

export type Video = { id: number; sectionId: number; courseId: number; title: string; youtubeId: string; createdAt: string };

export type VideoProgress = {
  userId: string;
  videoId: number;
  plays: number;
  watchSeconds: number;
  durationSeconds: number;
  coveredSeconds: number; // how many different seconds of the video were watched
  lastWatchedAt: string;
  lastSavedAt: string;
};

const videoSelect = `
  SELECT v.id, v.section_id AS sectionId, s.course_id AS courseId, v.title, v.youtube_id AS youtubeId, v.created_at AS createdAt
  FROM videos v JOIN sections s ON s.id = v.section_id`;

// Removed videos are hidden everywhere (their watch records stay in the database).
export function listVideos(courseId: number): Video[] {
  return db.prepare(`${videoSelect} WHERE s.course_id = ? AND v.removed_at IS NULL ORDER BY v.id`).all(courseId) as Video[];
}

export function getVideo(id: number): Video | undefined {
  return db.prepare(`${videoSelect} WHERE v.id = ? AND v.removed_at IS NULL`).get(id) as Video | undefined;
}

export function addVideo(sectionId: number, title: string, youtubeId: string, userId: string) {
  db.prepare("INSERT INTO videos (section_id, title, youtube_id, created_by, created_at) VALUES (?, ?, ?, ?, ?)").run(
    sectionId,
    title,
    youtubeId,
    userId,
    new Date().toISOString(),
  );
}

export function removeVideo(id: number) {
  db.prepare("UPDATE videos SET removed_at = ? WHERE id = ?").run(new Date().toISOString(), id);
}

// The number of '1' characters = seconds watched. Computed in SQL so a long string never has to be loaded for a report.
const progressSelect = `
  SELECT user_id AS userId, video_id AS videoId, plays, watch_seconds AS watchSeconds, duration_seconds AS durationSeconds,
    length(replace(covered, '0', '')) AS coveredSeconds, last_watched_at AS lastWatchedAt, last_saved_at AS lastSavedAt
  FROM video_progress`;

export function getVideoProgress(userId: string, videoId: number): VideoProgress | undefined {
  return db.prepare(`${progressSelect} WHERE user_id = ? AND video_id = ?`).get(userId, videoId) as VideoProgress | undefined;
}

// The watched seconds of one student for one video, as a list of second numbers (so the player can skip what is already covered).
export function getCoveredSeconds(userId: string, videoId: number): number[] {
  const row = db.prepare("SELECT covered FROM video_progress WHERE user_id = ? AND video_id = ?").get(userId, videoId) as
    | { covered: string }
    | undefined;
  const seconds: number[] = [];
  if (row) for (let i = 0; i < row.covered.length; i++) if (row.covered[i] === "1") seconds.push(i);
  return seconds;
}

// One student's figures for every video of a course.
export function listProgressForStudent(userId: string, courseId: number): VideoProgress[] {
  return db
    .prepare(
      `${progressSelect} WHERE user_id = ? AND video_id IN
         (SELECT v.id FROM videos v JOIN sections s ON s.id = v.section_id WHERE s.course_id = ?)`,
    )
    .all(userId, courseId) as VideoProgress[];
}

// Every student's figures for every video of a course (for the teacher and admin view).
export function listProgressForCourse(courseId: number): VideoProgress[] {
  return db
    .prepare(
      `${progressSelect} WHERE video_id IN
         (SELECT v.id FROM videos v JOIN sections s ON s.id = v.section_id WHERE s.course_id = ?)`,
    )
    .all(courseId) as VideoProgress[];
}

// Adds new watched seconds and watch time. The covered string only ever gets more '1's; nothing is ever taken away.
// The action has already checked every value. `now` is passed in so one clock is used for the rate check and the save.
export function recordVideoProgress(
  userId: string,
  videoId: number,
  durationSeconds: number,
  seconds: number[],
  watchSeconds: number,
  newPlay: boolean,
  now: string,
) {
  const row = db.prepare("SELECT covered FROM video_progress WHERE user_id = ? AND video_id = ?").get(userId, videoId) as
    | { covered: string }
    | undefined;
  const covered = (row?.covered ?? "0".repeat(durationSeconds)).split("");
  for (const s of seconds) covered[s] = "1";
  const playsToAdd = newPlay ? 1 : 0;
  if (!row) {
    db.prepare(
      `INSERT INTO video_progress (user_id, video_id, plays, watch_seconds, duration_seconds, covered, last_watched_at, last_saved_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(userId, videoId, playsToAdd, watchSeconds, durationSeconds, covered.join(""), now, now);
  } else {
    db.prepare(
      `UPDATE video_progress SET plays = plays + ?, watch_seconds = watch_seconds + ?, covered = ?, last_watched_at = ?, last_saved_at = ?
       WHERE user_id = ? AND video_id = ?`,
    ).run(playsToAdd, watchSeconds, covered.join(""), now, now, userId, videoId);
  }
}
