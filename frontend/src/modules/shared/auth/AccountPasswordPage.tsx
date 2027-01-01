import PageHeader from "@/modules/shared/components/ui/PageHeader";
import Card from "@/modules/shared/components/ui/Card";
import ChangePasswordForm from "./ChangePasswordForm";

// Any logged-in user can change their own password here. The action asks for the current one.
export default function AccountPasswordPage({ homeHref, changed }: { homeHref: string; changed: boolean }) {
  return (
    <>
      <PageHeader crumbs={[{ label: "Dashboard", href: homeHref }, { label: "Change password" }]} title="Change password" />
      <Card className="max-w-md">
        {changed && (
          <p role="status" className="mb-4 rounded-lg border border-green-300 bg-green-50 px-3 py-2 text-sm text-green-800">
            Your password has been changed.
          </p>
        )}
        <ChangePasswordForm />
      </Card>
    </>
  );
}
