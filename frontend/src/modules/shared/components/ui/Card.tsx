// The one card: surface colour, thin border, light shadow. With a title it gets a heading, and `action` sits beside it.
export default function Card({
  title,
  action,
  id,
  className = "",
  children,
}: {
  title?: string;
  action?: React.ReactNode;
  id?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className={`rounded-xl border border-line bg-surface p-5 shadow-sm ${className}`}>
      {title && (
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="font-bold text-ink">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
