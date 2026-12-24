// Checks and reads the profile forms. Pure code (no database). Every field is optional: an empty value is stored as nothing.
import type { ProfileChange } from "@/data/profiles";
import { isRealDate, todayIST } from "@/modules/shared/lib/dates";
import type { Section } from "./fields";

export const PHONE_PATTERN = /^\+?[0-9][0-9 ()-]{6,19}$/;
// Marks and percentages: digits with at most 2 decimals (checked on the text, so 1.15 is fine).
export const DECIMAL_PATTERN = /^\d{1,4}(\.\d{1,2})?$/;

const read = (fd: FormData, name: string) => String(fd.get(name) ?? "").trim();
const orNull = (s: string) => (s === "" ? null : s);

type Result = { error: string } | { change: ProfileChange; phone?: string | null };

// canEditDob is false for a student: they may change their phone and address, but not their date of birth.
export function readSection(fd: FormData, section: Section, canEditDob: boolean): Result {
  if (section === "personal") {
    const phone = read(fd, "phone");
    const address = read(fd, "address");
    if (phone && !PHONE_PATTERN.test(phone)) return { error: "Please enter a valid phone number, or leave it empty." };
    if (address.length > 300) return { error: "The address is too long (up to 300 characters)." };
    let dateOfBirth: string | null | undefined;
    if (canEditDob) {
      const dob = read(fd, "dateOfBirth");
      if (dob && (!isRealDate(dob) || dob > todayIST() || dob < "1900-01-01")) return { error: "Please enter a real date of birth that is not in the future." };
      dateOfBirth = orNull(dob);
    }
    return { change: { section, dateOfBirth, address: orNull(address) }, phone: orNull(phone) };
  }

  if (section === "parents") {
    const fatherName = read(fd, "fatherName");
    const motherName = read(fd, "motherName");
    const parentPhone = read(fd, "parentPhone");
    if (fatherName.length > 100 || motherName.length > 100) return { error: "A name is too long (up to 100 characters)." };
    if (parentPhone && !PHONE_PATTERN.test(parentPhone)) return { error: "Please enter a valid phone number for the parents, or leave it empty." };
    return { change: { section, fatherName: orNull(fatherName), motherName: orNull(motherName), parentPhone: orNull(parentPhone) } };
  }

  const qualification = read(fd, "prevQualification");
  const institution = read(fd, "prevInstitution");
  const year = read(fd, "prevYear");
  const percentage = read(fd, "prevPercentage");
  if (qualification.length > 100) return { error: "The qualification is too long (up to 100 characters)." };
  if (institution.length > 150) return { error: "The institution name is too long (up to 150 characters)." };
  if (year && (!/^\d{4}$/.test(year) || Number(year) < 1950 || Number(year) > Number(todayIST().slice(0, 4)))) return { error: "Please enter a year between 1950 and this year." };
  if (percentage && (!DECIMAL_PATTERN.test(percentage) || Number(percentage) > 100)) return { error: "The percentage must be between 0 and 100 (up to 2 decimals)." };
  return {
    change: {
      section,
      prevQualification: orNull(qualification),
      prevInstitution: orNull(institution),
      prevYear: year ? Number(year) : null,
      prevPercentage: percentage ? Number(percentage) : null,
    },
  };
}
