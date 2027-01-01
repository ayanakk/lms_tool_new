import Breadcrumbs from "@/modules/shared/components/Breadcrumbs";

// The top of a page: breadcrumbs, title, one line of explanation and the page's buttons.
export default function PageHeader({
  crumbs,
  title,
  note,
  actions,
}: {
  crumbs?: { label: string; href?: string }[];
  title: string;
  note?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-5">
      {crumbs && <Breadcrumbs items={crumbs} />}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="break-words text-2xl font-bold text-ink">{title}</h1>
          {note && <p className="mt-1 text-sm text-muted">{note}</p>}
        </div>
        {actions}
      </div>
    </div>
  );
}
