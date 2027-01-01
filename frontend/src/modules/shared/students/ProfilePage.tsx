import type { ReactNode } from "react";
import type { AssignmentMark, ExamMark } from "@/data/marks";
import type { StudentProfile } from "@/data/profiles";
import type { User } from "@/data/users";
import Breadcrumbs from "@/modules/shared/components/Breadcrumbs";
import type { ActionState } from "@/modules/shared/lib/actionState";
import { dashboardPath } from "@/modules/shared/lib/session";
import { SECTION_FIELDS, STUDENT_EDITABLE, type Section } from "./fields";
import MarksTab from "./MarksTab";
import ProfileForm from "./ProfileForm";
import ProfileTabs, { type TabKey } from "./ProfileTabs";
import StudentPhoto from "./StudentPhoto";

export type ProfileStudent = { id: string; name: string; email: string; phone: string | null };

function valueOf(name: string, p: StudentProfile, student: ProfileStudent): string {
  switch (name) {
    case "dateOfBirth": return p.dateOfBirth ?? "";
    case "phone": return student.phone ?? "";
    case "address": return p.address ?? "";
    case "fatherName": return p.fatherName ?? "";
    case "motherName": return p.motherName ?? "";
    case "parentPhone": return p.parentPhone ?? "";
    case "prevQualification": return p.prevQualification ?? "";
    case "prevInstitution": return p.prevInstitution ?? "";
    case "prevYear": return p.prevYear === null ? "" : String(p.prevYear);
    case "prevPercentage": return p.prevPercentage === null ? "" : String(p.prevPercentage);
    default: return "";
  }
}

// The student profile (every tab except Analysis, which is the existing analysis page).
// What the viewer may see or change was decided by the route file; here the server only draws it.
export default function ProfilePage({
  viewer,
  student,
  profile,
  tab,
  saveAction,
  courses,
  assignments,
  exams,
  marksEditor,
  examRowActions,
}: {
  viewer: User;
  student: ProfileStudent;
  profile: StudentProfile;
  tab: Exclude<TabKey, "analysis">;
  saveAction?: (prev: ActionState, formData: FormData) => Promise<ActionState>; // admin or student action; none for a teacher
  courses: { id: number; title: string }[];
  assignments: AssignmentMark[];
  exams: ExamMark[];
  marksEditor?: ReactNode; // teacher only: the "add exam mark" form
  examRowActions?: (exam: ExamMark) => ReactNode; // teacher only: edit / delete
}) {
  const isTeacher = viewer.role === "teacher";
  const isStudent = viewer.role === "student";
  const title = isStudent ? "My profile" : student.name;
  const section = tab !== "marks" ? (tab as Section) : null;

  return (
    <>
      <Breadcrumbs
        items={[
          { label: "Dashboard", href: dashboardPath(viewer.role) },
          ...(isStudent ? [] : [{ label: "Student analysis", href: "/analysis" }]),
          { label: title },
        ]}
      />
      <div className="flex items-center gap-4">
        <StudentPhoto studentId={student.id} name={student.name} hasPhoto={!!profile.photoStoredName} />
        <div>
          <h1 className="text-2xl font-bold text-ink">{title}</h1>
          {!isTeacher && <p className="text-sm text-muted">{isStudent ? student.name : student.email}</p>}
        </div>
      </div>
      <ProfileTabs viewer={viewer} studentId={student.id} active={tab} />

      {section && (
        <section className="mt-4 rounded-xl border border-line bg-surface p-5 shadow-sm">
          <ProfileForm
            action={saveAction}
            studentId={student.id}
            section={section}
            fields={SECTION_FIELDS[section].map((f) => ({
              ...f,
              value: valueOf(f.name, profile, student),
              editable: !!saveAction && (viewer.role === "admin" || (isStudent && STUDENT_EDITABLE.includes(f.name))),
            }))}
          />
          {isStudent && section !== "personal" && (
            <p className="mt-3 text-xs text-muted">Only the administrator can change these details. You can change your photo, phone and address on the Personal tab.</p>
          )}
        </section>
      )}

      {tab === "marks" && (
        <>
          {isTeacher && <p className="mt-4 text-sm text-muted">Only marks from your own courses are shown.</p>}
          {marksEditor}
          <MarksTab courses={courses} assignments={assignments} exams={exams} rowActions={examRowActions} />
        </>
      )}
    </>
  );
}
