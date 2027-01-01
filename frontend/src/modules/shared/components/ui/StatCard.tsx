import Icon, { type IconName } from "@/modules/shared/components/icons";

// One figure on a dashboard: a tinted icon, the number and what it counts.
export default function StatCard({
  icon,
  tint,
  value,
  label,
  note,
}: {
  icon: IconName;
  tint: string; // background and text colour of the icon tile
  value: React.ReactNode;
  label: string;
  note?: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-line bg-surface p-4 shadow-sm">
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tint}`}>
        <Icon name={icon} className="h-5 w-5" />
      </span>
      <div className="min-w-0 break-words">
        <p className="text-xl font-bold leading-tight text-ink">{value}</p>
        <p className="text-sm text-ink">{label}</p>
        {note && <p className="text-xs text-muted">{note}</p>}
      </div>
    </div>
  );
}
