import { notFound } from "next/navigation";
import { getBatch } from "@/data/batches";
import BatchManagePage from "@/modules/admin/BatchManagePage";
import { requireRole } from "@/modules/shared/lib/session";

export default async function Page({ params, searchParams }: PageProps<"/admin/site-administration/batches/[id]">) {
  await requireRole("admin");
  const { id } = await params;
  const batch = getBatch(Number(id));
  if (!batch) notFound();

  const query = await searchParams;
  const pick = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
  return <BatchManagePage batch={batch} search={pick(query.q).trim().slice(0, 100)} created={pick(query.notice) === "created"} />;
}
