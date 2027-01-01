// What a list shows when there is nothing in it.
export default function EmptyState({ children }: { children: React.ReactNode }) {
  return <p className="rounded-lg border border-dashed border-line px-3 py-2 text-sm text-muted">{children}</p>;
}
