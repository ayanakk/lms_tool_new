import { notFound } from "next/navigation";
import { getCourseContent, getCourseForUser, listCourseStudents } from "@/data/courses";
import { completedLessonIds } from "@/data/progress";
import { getCoveredSeconds, getVideoProgress, listProgressForCourse } from "@/data/videos";
import CourseView from "@/modules/shared/courses/CourseView";
import { requireUser } from "@/modules/shared/lib/session";
import { istDay } from "@/modules/shared/live/rules";
import VideoStats from "@/modules/shared/videos/VideoStats";
import CompleteLessonButton from "@/modules/student/CompleteLessonButton";
import VideoPlayer from "@/modules/student/VideoPlayer";
import AddVideoForm from "@/modules/teacher/AddVideoForm";
import { AddClassForm, ClassEditor } from "@/modules/teacher/LiveClassForms";
import NewAssignmentForm from "@/modules/teacher/NewAssignmentForm";
import RemoveVideoButton from "@/modules/teacher/RemoveVideoButton";
import UploadMaterialForm from "@/modules/teacher/UploadMaterialForm";

export default async function Page({ params }: PageProps<"/courses/[id]">) {
  const user = await requireUser();
  const { id } = await params;

  // The server checks access: a course this user may not see gives the same "not found" as a missing one.
  const course = getCourseForUser(user, Number(id));
  if (!course) notFound();

  // Only teachers get the forms (the server actions check the role again).
  const isTeacher = user.role === "teacher";
  const done = user.role === "student" ? completedLessonIds(user.id, course.id) : new Set<number>();
  // Teacher and admin see every student's video figures; a student only ever gets their own.
  const students = user.role === "student" ? [] : listCourseStudents(course.id);
  const allProgress = user.role === "student" ? [] : listProgressForCourse(course.id);
  return (
    <CourseView
      canEditContent={user.role !== "student"}
      user={user}
      course={course}
      classTools={isTeacher ? <AddClassForm courseId={course.id} /> : null}
      // The current link goes into the edit form, so only the course's teacher gets this.
      classEditor={
        isTeacher
          ? (c) => {
              const start = Date.parse(c.startsAt);
              const time = new Date(start).toLocaleTimeString("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" });
              return <ClassEditor classId={c.id} values={{ title: c.title, date: istDay(start), time, minutes: String(c.minutes), link: c.link }} />;
            }
          : undefined
      }
      assignmentTools={isTeacher ? <NewAssignmentForm courseId={course.id} sections={getCourseContent(course.id).map((s) => ({ id: s.id, title: s.title }))} /> : null}
      sectionTools={isTeacher ? (sectionId) => <UploadMaterialForm sectionId={sectionId} /> : undefined}
      videoView={(video) => {
        if (user.role !== "student") {
          return (
            <VideoStats
              video={video}
              students={students}
              progress={allProgress.filter((p) => p.videoId === video.id)}
              actions={isTeacher ? <RemoveVideoButton videoId={video.id} /> : null}
            />
          );
        }
        const mine = getVideoProgress(user.id, video.id);
        const start = {
          plays: mine?.plays ?? 0,
          watchSeconds: mine?.watchSeconds ?? 0,
          durationSeconds: mine?.durationSeconds ?? 0,
          lastWatchedAt: mine?.lastWatchedAt ?? null,
          covered: getCoveredSeconds(user.id, video.id),
        };
        return <VideoPlayer video={{ id: video.id, title: video.title, youtubeId: video.youtubeId }} start={start} />;
      }}
      videoTools={isTeacher ? (sectionId) => <AddVideoForm sectionId={sectionId} /> : undefined}
      lessonTools={user.role === "student" ? (lessonId) => <CompleteLessonButton lessonId={lessonId} completed={done.has(lessonId)} /> : undefined}
    />
  );
}
