// Site settings. Only settings the app really uses are here:
//   instituteName     -> sidebar and page footer
//   contactEmail      -> login page and the footer ("need help?")
//   passingPercentage -> pass / fail in the reports and on the student's graded work
import "server-only";
import { db } from "./db";

export type Settings = { instituteName: string; contactEmail: string; passingPercentage: number };

export const DEFAULT_SETTINGS: Settings = { instituteName: "Éclat International", contactEmail: "", passingPercentage: 40 };

export function getSettings(): Settings {
  const rows = db.prepare("SELECT key, value FROM settings").all() as { key: string; value: string }[];
  const saved = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  const passing = Number(saved.passingPercentage);
  return {
    instituteName: saved.instituteName || DEFAULT_SETTINGS.instituteName,
    contactEmail: saved.contactEmail ?? DEFAULT_SETTINGS.contactEmail,
    passingPercentage: saved.passingPercentage !== undefined && Number.isFinite(passing) ? passing : DEFAULT_SETTINGS.passingPercentage,
  };
}

export function saveSettings(settings: Settings) {
  const put = db.prepare("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value");
  db.exec("BEGIN");
  try {
    put.run("instituteName", settings.instituteName);
    put.run("contactEmail", settings.contactEmail);
    put.run("passingPercentage", String(settings.passingPercentage));
    db.exec("COMMIT");
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}
