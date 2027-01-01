import { Suspense } from "react";
import Image from "next/image";
import { redirect } from "next/navigation";
import { dashboardPath, getCurrentUser } from "@/modules/shared/lib/session";
import { logout } from "./actions";
import Spark from "@/modules/shared/spark/Spark";
import ChangePasswordForm from "./ChangePasswordForm";
import { buttonStyle } from "@/modules/shared/components/formStyles";

// Shown to users whom the admin forced to choose a new password. Nothing else works until they do.
async function Content() {
  const user = await getCurrentUser();
  if (!user) redirect("/");
  if (!user.forcePasswordChange) redirect(dashboardPath(user.role)); // nothing to do here

  return (
    <div className="w-full max-w-md rounded-xl border border-line bg-surface p-8 shadow-sm">
      <h1 className="text-2xl font-bold text-ink">Choose a new password</h1>
      <p className="mb-6 mt-1 text-sm text-muted">
        Hello {user.name}. Your administrator asked you to change your password before you continue.
      </p>
      <ChangePasswordForm />
      <form action={logout} className="mt-4 text-center">
        <button className={buttonStyle("normal")}>Log out instead</button>
      </form>
    </div>
  );
}

export default function ChangePasswordPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 bg-canvas px-6 py-12">
      <div className="rounded-xl bg-navy p-4">
        <Image src="/eclat-logo-white.png" alt="Éclat International" width={130} height={68} />
      </div>
      <Suspense fallback={<p className="text-muted">Loading...</p>}>
        <Content />
      </Suspense>
      <Spark className="sticky bottom-0 flex w-full justify-end bg-subtle py-1" />
    </main>
  );
}
