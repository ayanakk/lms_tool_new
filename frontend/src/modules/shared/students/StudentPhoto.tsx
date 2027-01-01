// The student's photo (served by /files/photo/[id], which checks access), or their initials when there is none.
export default function StudentPhoto({ studentId, name, hasPhoto, size = 80 }: { studentId: string; name: string; hasPhoto: boolean; size?: number }) {
  const style = { width: size, height: size };
  if (!hasPhoto) {
    return (
      <span style={style} className="flex shrink-0 items-center justify-center rounded-full bg-primary text-xl font-bold text-on-primary" aria-hidden="true">
        {name.replace(/^\[DEMO\]\s*/, "").trim().charAt(0).toUpperCase() || "?"}
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element -- a private, access-checked URL: next/image would cache and re-serve it
    <img src={`/files/photo/${studentId}`} alt={`Photo of ${name}`} style={style} className="shrink-0 rounded-full object-cover" />
  );
}
