import Link from "next/link";

// Example: Dashboard > My Courses > CMA USA. The last item is the current page (no link).
export default function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-4 text-sm text-gray-500">
      {items.map((item, i) => (
        <span key={item.label}>
          {i > 0 && <span className="mx-2">/</span>}
          {item.href ? (
            <Link href={item.href} className="hover:text-accent hover:underline">
              {item.label}
            </Link>
          ) : (
            <span className="font-medium text-navy">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
