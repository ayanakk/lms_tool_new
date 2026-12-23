import type { Assignment } from "@/data/assignments";
import StudentWorkList from "@/modules/shared/assignments/StudentWorkList";
import GradeForm from "./GradeForm";

// The teacher's view of an assignment: every student, with a marks-and-feedback form for each submission.
export default function TeacherGrading({ assignment }: { assignment: Assignment }) {
  return (
    <StudentWorkList
      assignment={assignment}
      renderGrade={(submission) => (
        <GradeForm
          submissionId={submission.id}
          maxMarks={assignment.maxMarks}
          marks={submission.marks}
          feedback={submission.feedback}
        />
      )}
    />
  );
}
