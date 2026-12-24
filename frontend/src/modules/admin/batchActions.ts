"use server";
// Admin-only server actions for batches. Each one first checks on the server that the logged-in user is an admin.
import { redirect } from "next/navigation";
import { logActivity } from "@/data/activity";
import {
  addBatchCourses,
  addBatchStudents,
  createBatch,
  enrolWholeBatch,
  getBatch,
  isBatchNameTaken,
  removeBatchCourses,
  removeBatchStudents,
  updateBatch,
} from "@/data/batches";
import { NOT_ALLOWED, refreshPages, text, userWithRole } from "@/modules/shared/lib/actionHelpers";
import type { ActionState } from "@/modules/shared/lib/actionState";

const BATCHES_URL = "/admin/site-administration/batches";

function checkName(name: string): string | null {
  return !name || name.length > 100 ? "Please enter a batch name (up to 100 characters)." : null;
}

// ---------- Create ----------
export async function createBatchAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await userWithRole("admin");
  if (!admin) return NOT_ALLOWED;

  const name = text(formData, "name");
  const problem = checkName(name) ?? (isBatchNameTaken(name) ? "A batch with this name already exists." : null);
  if (problem) return { error: problem, values: { name } };

  const id = createBatch(name);
  logActivity(admin, "Batch created", name);
  refreshPages();
  redirect(`${BATCHES_URL}/${id}?notice=created`);
}

// ---------- Rename / open or close ----------
export async function updateBatchAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await userWithRole("admin");
  if (!admin) return NOT_ALLOWED;

  const batch = getBatch(Number(text(formData, "batchId")));
  if (!batch) return { error: "This batch no longer exists." };
  const name = text(formData, "name");
  const status = text(formData, "status");
  const problem =
    checkName(name) ??
    (isBatchNameTaken(name, batch.id) ? "A batch with this name already exists." : null) ??
    (status === "active" || status === "closed" ? null : "Unknown status.");
  if (problem) return { error: problem, values: { name, status } };

  updateBatch(batch.id, name, status as "active" | "closed");
  logActivity(admin, "Batch changed", `${name} (${status})`);
  refreshPages();
  return { success: "Batch saved." };
}

// ---------- Members ----------
// One helper for the four add/remove actions: check admin + batch, read the ticked ids, run `change`.
function memberAction(label: string, field: "studentId" | "courseId", change: (batchId: number, ids: string[]) => number, done: (n: number) => string) {
  return async (_prev: ActionState, formData: FormData): Promise<ActionState> => {
    const admin = await userWithRole("admin");
  if (!admin) return NOT_ALLOWED;
    const batch = getBatch(Number(text(formData, "batchId")));
    if (!batch) return { error: "This batch no longer exists." };
    const ids = [...new Set(formData.getAll(field).map(String))].slice(0, 500);
    if (ids.length === 0) return { error: "Tick at least one item first." };

    const n = change(batch.id, ids);
    logActivity(admin, label, `${n} in batch "${batch.name}"`);
    refreshPages();
    return { success: done(n) };
  };
}
const many = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export const addBatchStudentsAction = memberAction(
  "Students added to batch","studentId", addBatchStudents, (n) => `${many(n, "student")} added to the batch.`);
export const removeBatchStudentsAction = memberAction(
  "Students removed from batch",
  "studentId",
  removeBatchStudents,
  (n) => `${many(n, "student")} removed from the batch. Course enrollments are not changed.`,
);
export const addBatchCoursesAction = memberAction(
  "Courses added to batch",
  "courseId",
  (batchId, ids) => addBatchCourses(batchId, ids.map(Number).filter(Number.isInteger)),
  (n) => `${many(n, "course")} added to the batch.`,
);
export const removeBatchCoursesAction = memberAction(
  "Courses removed from batch",
  "courseId",
  (batchId, ids) => removeBatchCourses(batchId, ids.map(Number).filter(Number.isInteger)),
  (n) => `${many(n, "course")} removed from the batch. Course enrollments are not changed.`,
);

// ---------- Enrol the whole batch ----------
export async function enrolBatchAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await userWithRole("admin");
  if (!admin) return NOT_ALLOWED;

  const batch = getBatch(Number(text(formData, "batchId")));
  if (!batch) return { error: "This batch no longer exists." };
  if (batch.status !== "active") return { error: "This batch is closed. Open it again before enrolling." };

  const { enrolled, students, courses } = enrolWholeBatch(batch.id);
  if (students === 0 || courses === 0) return { error: "Add at least one student and one course to the batch first." };
  logActivity(admin, "Batch enrolled", `"${batch.name}": ${enrolled} new enrolments`);
  refreshPages();
  return { success: `Done. ${enrolled} new enrollment${enrolled === 1 ? "" : "s"} (${students} students × ${courses} courses; people already enrolled were skipped).` };
}
