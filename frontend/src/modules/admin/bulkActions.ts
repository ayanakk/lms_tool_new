"use server";
// Admin-only: bulk student upload. "Preview" only checks the file. Nothing is saved until the admin presses "Import".
import { addBatchStudents, getBatch, enrolStudentsInBatch } from "@/data/batches";
import { logActivity } from "@/data/activity";
import { enrolStudents, getCourseById } from "@/data/courses";
import { createStudents } from "@/data/users";
import { NOT_ALLOWED, refreshPages, text, userWithRole } from "@/modules/shared/lib/actionHelpers";
import { hashPassword } from "@/modules/shared/lib/passwords";
import { fingerprint, type BulkState } from "./bulkShared";
import { readStudentCsv, withoutPasswords } from "./bulkUpload";

export async function bulkStudentsAction(_prev: BulkState, formData: FormData): Promise<BulkState> {
  const admin = await userWithRole("admin");
  if (!admin) return NOT_ALLOWED;

  const csv = String(formData.get("csv") ?? "");
  const target = text(formData, "target"); // "", "course:ID" or "batch:ID"
  const checked = readStudentCsv(csv);
  if ("problem" in checked) return { error: checked.problem };
  const { rows } = checked;
  const invalid = rows.filter((r) => r.errors.length > 0).length;

  if (formData.get("intent") !== "import") {
    return { rows: withoutPasswords(rows), checked: fingerprint(csv) };
  }

  // ----- Import: check everything again, then save all rows or none -----
  if (invalid > 0) return { error: `${invalid} row(s) have errors. Fix the file and check it again. Nothing was saved.`, rows: withoutPasswords(rows), checked: fingerprint(csv) };

  const [kind, idText] = target.split(":");
  const course = kind === "course" ? getCourseById(Number(idText)) : undefined;
  const batch = kind === "batch" ? getBatch(Number(idText)) : undefined;
  if (target && !course && !batch) return { error: "The chosen course or batch no longer exists. Nothing was saved." };
  if (batch && batch.status !== "active") return { error: "That batch is closed. Nothing was saved." };

  const hashed = [];
  for (const r of rows) hashed.push({ firstName: r.firstName, lastName: r.lastName, email: r.email, phone: r.phone || null, passwordHash: await hashPassword(r.password) });
  let ids: string[];
  try {
    ids = createStudents(hashed); // one transaction
  } catch {
    return { error: "Could not save the students (an email may have been added by someone else just now). Nothing was saved." };
  }

  // courses named in the CSV row (the optional "courses" column)
  rows.forEach((r, i) => r.courseIds.forEach((courseId) => enrolStudents(courseId, [ids[i]])));
  const own = rows.reduce((n, r) => n + r.courseIds.length, 0);

  const parts: string[] = [];
  if (own) parts.push(`${own} course enrolment(s) from the file`);
  if (course) { enrolStudents(course.id, ids); parts.push(`all enrolled in course "${course.title}"`); }
  if (batch) {
    addBatchStudents(batch.id, ids);
    enrolStudentsInBatch(batch.id, ids);
    parts.push(`all added to batch "${batch.name}" and its courses`);
  }
  const where = parts.length ? parts.join(", ") : "no enrolment";
  logActivity(admin, "Bulk student upload", `${ids.length} students created, ${where}`);
  refreshPages();
  return { success: `${ids.length} students created (${where}). They must choose a new password at their first login.` };
}
