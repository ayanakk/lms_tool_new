import SiteAdminFrame from "./SiteAdminFrame";
import UserForm from "./UserForm";

export default function NewUserPage() {
  return (
    <SiteAdminFrame crumbs={[{ label: "Users", href: "/admin/site-administration/users" }, { label: "Add user" }]}>
      <div className="rounded-2xl bg-white p-5 shadow">
        <h2 className="mb-4 text-lg font-bold text-navy">Add user</h2>
        <UserForm />
      </div>
    </SiteAdminFrame>
  );
}
