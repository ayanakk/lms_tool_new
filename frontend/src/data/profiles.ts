// Optional student details (personal, parents, education). The phone number is kept in users.phone.
// Only reads and writes. Who may see or change what is decided by the callers (modules/shared/students and the server actions).
import "server-only";
import { db } from "./db";

export type StudentProfile = {
  dateOfBirth: string | null; // YYYY-MM-DD
  address: string | null;
  photoStoredName: string | null;
  fatherName: string | null;
  motherName: string | null;
  parentPhone: string | null;
  prevQualification: string | null;
  prevInstitution: string | null;
  prevYear: number | null;
  prevPercentage: number | null;
};

const empty: StudentProfile = {
  dateOfBirth: null, address: null, photoStoredName: null, fatherName: null, motherName: null, parentPhone: null,
  prevQualification: null, prevInstitution: null, prevYear: null, prevPercentage: null,
};

export function getProfile(studentId: string): StudentProfile {
  const row = db
    .prepare(
      `SELECT date_of_birth AS dateOfBirth, address, photo_stored_name AS photoStoredName, father_name AS fatherName,
         mother_name AS motherName, parent_phone AS parentPhone, prev_qualification AS prevQualification,
         prev_institution AS prevInstitution, prev_year AS prevYear, prev_percentage AS prevPercentage
       FROM student_profiles WHERE user_id = ?`,
    )
    .get(studentId) as StudentProfile | undefined;
  return row ? { ...row } : { ...empty };
}

// Each section changes only its own columns (a row is created the first time).
export type ProfileChange =
  | { section: "personal"; dateOfBirth?: string | null; address: string | null }
  | { section: "parents"; fatherName: string | null; motherName: string | null; parentPhone: string | null }
  | { section: "education"; prevQualification: string | null; prevInstitution: string | null; prevYear: number | null; prevPercentage: number | null };

export function saveProfileSection(studentId: string, c: ProfileChange) {
  db.prepare("INSERT OR IGNORE INTO student_profiles (user_id) VALUES (?)").run(studentId);
  if (c.section === "personal") {
    // dateOfBirth is left out when the person saving is not allowed to change it (a student).
    if (c.dateOfBirth !== undefined) db.prepare("UPDATE student_profiles SET date_of_birth = ? WHERE user_id = ?").run(c.dateOfBirth, studentId);
    db.prepare("UPDATE student_profiles SET address = ? WHERE user_id = ?").run(c.address, studentId);
  } else if (c.section === "parents") {
    db.prepare("UPDATE student_profiles SET father_name = ?, mother_name = ?, parent_phone = ? WHERE user_id = ?").run(c.fatherName, c.motherName, c.parentPhone, studentId);
  } else {
    db.prepare("UPDATE student_profiles SET prev_qualification = ?, prev_institution = ?, prev_year = ?, prev_percentage = ? WHERE user_id = ?").run(
      c.prevQualification, c.prevInstitution, c.prevYear, c.prevPercentage, studentId,
    );
  }
}

// Saves the new photo name and returns the old one, so the caller can delete the old file.
export function setPhoto(studentId: string, storedName: string): string | null {
  const old = getProfile(studentId).photoStoredName;
  db.prepare("INSERT OR IGNORE INTO student_profiles (user_id) VALUES (?)").run(studentId);
  db.prepare("UPDATE student_profiles SET photo_stored_name = ? WHERE user_id = ?").run(storedName, studentId);
  return old;
}

export function getPhotoName(studentId: string): string | null {
  return getProfile(studentId).photoStoredName;
}
