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
    <section className="rounded-2xl bg-surface p-5 shadow">
      <h2 className="text-lg font-bold text-ink">{title}</h2>
      {isEmpty ? <p className="mt-2 text-sm text-muted">{empty}</p> : <ul className="mt-2 divide-y divide-line">{children}</ul>}
    </section>
  );
}
