import BatchForm from "./BatchForm";
import SiteAdminFrame from "./SiteAdminFrame";

export default function NewBatchPage() {
  return (
    <SiteAdminFrame active="batches" crumbs={[{ label: "Batches", href: "/admin/site-administration/batches" }, { label: "Create batch" }]}>
      <section className="rounded-xl border border-line bg-surface p-5 shadow-sm">
        <h2 className="mb-4 font-bold text-ink">Create batch</h2>
        <BatchForm />
      </section>
    </SiteAdminFrame>
  );
}
