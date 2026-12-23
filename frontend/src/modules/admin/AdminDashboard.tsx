import type { User } from "@/data/users";
import DashboardView from "@/modules/shared/components/DashboardView";

// The admin dashboard only needs the shared counts. Admin lists can be added here later.
export default function AdminDashboard({ user }: { user: User }) {
  return <DashboardView user={user} title="Admin Dashboard" />;
}
