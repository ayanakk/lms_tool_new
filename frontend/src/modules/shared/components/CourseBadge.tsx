// A course's logo, drawn from its title: "CMA USA" shows "CMA" over a "USA" band, with the three Eclat stripes on top.
// Our own design, not the official logo of any certifying body. It is decoration: always show the course title next to it.
export default function CourseBadge({ title, size = 48 }: { title: string; size?: number }) {
  const [first = "", ...others] = title.trim().toUpperCase().split(/\s+/);
  const main = first.slice(0, 4);
  const label = others.join(" ").slice(0, 8);
  // India courses get a red band, all others a navy one.
  const band = label === "INDIA" ? "fill-accent-dark" : "fill-navy";

  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" width={size} height={size} className="shrink-0 font-bold">
      <rect x="0.5" y="0.5" width="47" height="47" rx="11" className="fill-white stroke-gray-200" />
      <path d="M13 8h6l-2 4h-6z" className="fill-orange" />
      <path d="M22 8h6l-2 4h-6z" className="fill-accent" />
      <path d="M31 8h6l-2 4h-6z" className="fill-accent-dark" />
      <text x="24" y={label ? 27 : 32} textAnchor="middle" fontSize="14" className="fill-navy">
        {main}
      </text>
      {label && (
        <>
          <path d="M0.5 32h47v4.5a11 11 0 0 1-11 11h-25a11 11 0 0 1-11-11z" className={band} />
          <text x="24" y="42.5" textAnchor="middle" fontSize="8" letterSpacing="1" className="fill-white">
            {label}
          </text>
        </>
      )}
    </svg>
  );
}
