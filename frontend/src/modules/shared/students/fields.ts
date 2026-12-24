// The fields of the three profile sections, in one place. Used by the form, the read-only view and the server checks.
export type Section = "personal" | "parents" | "education";
export type Field = {
  name: string;
  label: string;
  type: "text" | "date" | "tel" | "number" | "textarea" | "photo";
  maxLength?: number;
  step?: string;
  min?: number;
  max?: number;
};

export const SECTION_FIELDS: Record<Section, Field[]> = {
  personal: [
    { name: "photo", label: "Photo", type: "photo" },
    { name: "dateOfBirth", label: "Date of birth", type: "date" },
    { name: "phone", label: "Phone", type: "tel", maxLength: 20 },
    { name: "address", label: "Address", type: "textarea", maxLength: 300 },
  ],
  parents: [
    { name: "fatherName", label: "Father's name", type: "text", maxLength: 100 },
    { name: "motherName", label: "Mother's name", type: "text", maxLength: 100 },
    { name: "parentPhone", label: "Parents' phone", type: "tel", maxLength: 20 },
  ],
  education: [
    { name: "prevQualification", label: "Previous qualification", type: "text", maxLength: 100 },
    { name: "prevInstitution", label: "Institution", type: "text", maxLength: 150 },
    { name: "prevYear", label: "Year of passing", type: "number", step: "1", min: 1950, max: 2100 },
    { name: "prevPercentage", label: "Percentage", type: "number", step: "0.01", min: 0, max: 100 },
  ],
};

// A student may change only these fields of their own profile. The server enforces it (see modules/student/profileActions.ts).
export const STUDENT_EDITABLE = ["photo", "phone", "address"];
