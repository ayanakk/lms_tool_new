// A white card with a heading and a list, or a plain message when the list is empty.
export default function ListCard({
  title,
  empty,
  isEmpty,
  children,
}: {
  title: string;
  empty: string;
  isEmpty: boolean;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-line bg-surface p-5 shadow-sm">
      <h2 className="font-bold text-ink">{title}</h2>
      {isEmpty ? <p className="mt-2 text-sm text-muted">{empty}</p> : <ul className="mt-2 divide-y divide-line">{children}</ul>}
    </section>
  );
}
