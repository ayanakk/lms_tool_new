"use client"; // error pages must be Client Components
import ErrorMessage from "@/modules/shared/components/ErrorMessage";

// If any page inside the layout crashes, show a friendly message here. The sidebar and top bar stay.
export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  return <ErrorMessage error={error} retry={retry} />;
}
