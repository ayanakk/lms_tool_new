// Reads and checks the CSV of the bulk student upload. Used by both "Preview" and "Import" (the server checks again on import).
import { listCourseTitles } from "@/data/courses";
import { isEmailTaken } from "@/data/users";
import { checkPassword } from "@/modules/shared/lib/passwords";
import type { PreviewRow } from "./bulkShared";
import { parseCsv } from "./csv";
import { checkUserFields } from "./validation";

export const MAX_ROWS = 100; // each password is hashed on import, which takes time
export const MAX_CSV_CHARS = 100_000;

// The sample file uses real course titles from this site, so it works as it is. Several courses are separated by ; (semicolon).
export function sampleCsv(titles: string[]): string {
  return [
    "first_name,last_name,email,phone,password,courses",
    `Sample,One,sample.one@example.com,+91 98765 43210,Welcome#2026,${titles.slice(0, 2).join(";")}`,
    `Sample,Two,sample.two@example.com,,Welcome#2026,${titles[0] ?? ""}`,
    "Sample,Three,sample.three@example.com,,Welcome#2026,",
  ].join("\r\n") + "\r\n";
}

export type ParsedRow = {
  line: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  courseIds: number[];
  courseTitles: string[];
  errors: string[];
};

const REQUIRED = ["first_name", "last_name", "email", "password"];

export function readStudentCsv(csv: string): { rows: ParsedRow[] } | { problem: string } {
  if (csv.length > MAX_CSV_CHARS) return { problem: "The file is too large." };
  const table = parseCsv(csv);
  if (table.length === 0) return { problem: "Please choose a CSV file." };

  const header = table[0].map((h) => h.trim().toLowerCase());
  const missing = REQUIRED.filter((name) => !header.includes(name));
  if (missing.length) return { problem: `The first row must contain these column names: ${REQUIRED.join(", ")} (phone and courses are optional). Missing: ${missing.join(", ")}.` };
  if (table.length === 1) return { problem: "The file has a header but no students." };
  if (table.length - 1 > MAX_ROWS) return { problem: `Please upload at most ${MAX_ROWS} students at a time.` };

  const col = (row: string[], name: string) => (row[header.indexOf(name)] ?? "").trim();
  const seen = new Set<string>();
  const allCourses = listCourseTitles();
  const rows = table.slice(1).map((row, i): ParsedRow => {
    const r = {
      line: i + 2, // line 1 is the header
      firstName: col(row, "first_name"),
      lastName: col(row, "last_name"),
      email: col(row, "email").toLowerCase(),
      phone: header.includes("phone") ? col(row, "phone") : "",
      password: (row[header.indexOf("password")] ?? "").replace(/\r?\n/g, ""), // not trimmed, like the add-user form
    };
    const errors: string[] = [];
    // Optional "courses" column: course titles separated by ;
    const courseIds: number[] = [];
    const courseTitles: string[] = [];
    for (const wanted of (header.includes("courses") ? col(row, "courses") : "").split(";").map((t) => t.trim()).filter(Boolean)) {
      const matches = allCourses.filter((c) => c.title.toLowerCase() === wanted.toLowerCase());
      if (matches.length === 0) errors.push(`Unknown course "${wanted}".`);
      else if (matches.length > 1) errors.push(`More than one course is called "${wanted}".`);
      else if (!courseIds.includes(matches[0].id)) { courseIds.push(matches[0].id); courseTitles.push(matches[0].title); }
    }
    const problem = checkUserFields(r) ?? checkPassword(r.password);
    if (problem) errors.push(problem);
    else if (seen.has(r.email)) errors.push("This email address appears more than once in the file.");
    else if (isEmailTaken(r.email)) errors.push("A user with this email address already exists.");
    seen.add(r.email);
    return { ...r, courseIds, courseTitles, errors };
  });
  return { rows };
}

export const withoutPasswords = (rows: ParsedRow[]): PreviewRow[] => rows.map(({ password, courseIds, courseTitles, ...rest }) => (void password, void courseIds, { ...rest, courses: courseTitles }));
