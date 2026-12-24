import { getSettings } from "@/data/settings";
import SettingsForm from "./SettingsForm";
import SiteAdminFrame from "./SiteAdminFrame";

export default function SettingsPage() {
  return (
    <SiteAdminFrame active="settings" crumbs={[{ label: "Settings" }]}>
      <section className="rounded-2xl bg-white p-5 shadow">
        <h2 className="mb-4 text-lg font-bold text-navy">Settings</h2>
        <SettingsForm settings={getSettings()} />
      </section>
    </SiteAdminFrame>
  );
}
