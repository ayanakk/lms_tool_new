// Coloured labels for the users list. The words are always shown, so colour is never the only clue.
import type { Role, UserStatus } from "@/data/users";
import Badge, { type Tone } from "@/modules/shared/components/ui/Badge";

const roles: Record<Role, { label: string; tone: Tone }> = {
  admin: { label: "Admin", tone: "solid" },
  teacher: { label: "Teacher", tone: "orange" },
  student: { label: "Student", tone: "blue" },
};

export function RoleBadge({ role }: { role: Role }) {
  return <Badge tone={roles[role].tone}>{roles[role].label}</Badge>;
}

export function UserStatusBadge({ status }: { status: UserStatus }) {
  return status === "active" ? <Badge tone="green">Active</Badge> : <Badge tone="red">Suspended</Badge>;
}
