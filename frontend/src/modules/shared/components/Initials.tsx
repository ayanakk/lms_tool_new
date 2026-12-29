// A round badge with a person's initials, e.g. "DT" for Demo Teacher.
export default function Initials({ name, size = 36 }: { name: string; size?: number }) {
  const words = name.replace(/^\[DEMO\]\s*/, "").trim().split(/\s+/);
  const letters = words.slice(0, 2).map((w) => w.charAt(0).toUpperCase()).join("");
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size, fontSize: size * 0.36 }}
      className="flex shrink-0 items-center justify-center rounded-full bg-slate-700 font-bold text-white"
    >
      {letters || "?"}
    </span>
  );
}
