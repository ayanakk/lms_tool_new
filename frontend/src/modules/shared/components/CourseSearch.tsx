"use client";
// "Jump to a course" box in the top bar. It only gets the courses this user may see (chosen on the server),
// and the course page checks access again.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function CourseSearch({ courses }: { courses: { id: number; title: string }[] }) {
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const matches = courses.filter((c) => c.title.toLowerCase().includes(text.trim().toLowerCase())).slice(0, 8);

  function done() {
    setText("");
    setOpen(false);
  }

  return (
    <div
      className="relative min-w-0 max-w-sm flex-1"
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
      onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
    >
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault(); // Enter opens the first match
          if (!text.trim() || !matches[0]) return;
          router.push(`/courses/${matches[0].id}`);
          done();
        }}
      >
        <input
          type="search"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          aria-label="Find a course"
          placeholder="Find a course"
          maxLength={100}
          autoComplete="off"
          className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink outline-none placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/30"
        />
      </form>
      {open && (
        <ul className="absolute inset-x-0 z-50 mt-2 min-w-56 overflow-hidden rounded-xl border border-line bg-surface py-1 shadow-lg">
          {matches.map((c) => (
            <li key={c.id}>
              <Link href={`/courses/${c.id}`} onClick={done} className="block break-words px-3 py-2 text-sm text-ink hover:bg-subtle focus:bg-subtle">
                {c.title}
              </Link>
            </li>
          ))}
          {matches.length === 0 && <li className="px-3 py-2 text-sm text-muted">No course found.</li>}
        </ul>
      )}
    </div>
  );
}
