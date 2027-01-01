import Link from "next/link";

export default function CourseNotFound() {
  return (
    <div className="rounded-xl border border-line bg-surface p-6 shadow-sm">
      <h1 className="text-xl font-bold text-ink">Course not found</h1>
      <p className="mt-2 text-muted">This course does not exist, or you do not have access to it.</p>
      <Link href="/courses" className="mt-4 inline-block font-semibold text-accent hover:underline">
        ← Back to courses
      </Link>
    </div>
  );
}
