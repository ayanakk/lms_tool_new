// Coloured labels for the users list. The words are always shown, so colour is never the only clue.
import type { Role, UserStatus } from "@/data/users";

const roleStyles: Record<Role, string> = {
  admin: "bg-navy text-white",
  teacher: "bg-orange/20 text-orange-900",
  student: "bg-blue-100 text-blue-800",
};
const roleLabels: Record<Role, string> = { admin: "Admin", teacher: "Teacher", student: "Student" };

export function RoleBadge({ role }: { role: Role }) {
  return <span className={`inline-block rounded-full px-3 py-0.5 text-xs font-semibold ${roleStyles[role]}`}>{roleLabels[role]}</span>;
}

export function UserStatusBadge({ status }: { status: UserStatus }) {
  return status === "active" ? (
    <span className="inline-block rounded-full bg-green-100 px-3 py-0.5 text-xs font-semibold text-green-800">Active</span>
  ) : (
    <span className="inline-block rounded-full bg-accent/15 px-3 py-0.5 text-xs font-semibold text-accent-dark">Suspended</span>
  );
}
