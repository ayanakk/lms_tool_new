import { getSettings } from "@/data/settings";
import SettingsForm from "./SettingsForm";
import SiteAdminFrame from "./SiteAdminFrame";

export default function SettingsPage() {
  return (
    <SiteAdminFrame active="settings" crumbs={[{ label: "Settings" }]}>
      <section className="rounded-xl border border-line bg-surface p-5 shadow-sm">
        <h2 className="mb-4 font-bold text-ink">Settings</h2>
        <SettingsForm settings={getSettings()} />
      </section>
    </SiteAdminFrame>
  );
}
