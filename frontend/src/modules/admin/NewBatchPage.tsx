import BatchForm from "./BatchForm";
import SiteAdminFrame from "./SiteAdminFrame";

export default function NewBatchPage() {
  return (
    <SiteAdminFrame active="batches" crumbs={[{ label: "Batches", href: "/admin/site-administration/batches" }, { label: "Create batch" }]}>
      <section className="rounded-2xl bg-white p-5 shadow">
        <h2 className="mb-4 text-lg font-bold text-navy">Create batch</h2>
        <BatchForm />
      </section>
    </SiteAdminFrame>
  );
}
