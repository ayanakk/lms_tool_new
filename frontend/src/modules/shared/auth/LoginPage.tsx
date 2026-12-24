import { Suspense } from "react";
import Image from "next/image";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getSettings } from "@/data/settings";
import { dashboardPath, getCurrentUser } from "@/modules/shared/lib/session";
import LoginForm from "./LoginForm";

// Already logged in? Go straight to your dashboard. (Reads the cookie, so it sits in its own Suspense.)
async function RedirectIfLoggedIn() {
  const user = await getCurrentUser();
  if (user) redirect(dashboardPath(user.role));
  return null;
}

// The institute name and contact email come from the settings (read at request time, not baked in at build time).
async function SchoolName() {
  await connection();
  return <>{getSettings().instituteName}</>;
}
async function ContactLine() {
  await connection();
  const { contactEmail } = getSettings();
  if (!contactEmail) return null;
  return (
    <p className="mt-6 text-center text-sm text-gray-500">
      Need help? <a href={`mailto:${contactEmail}`} className="font-semibold text-accent hover:underline">{contactEmail}</a>
    </p>
  );
}

export default function LoginPage() {
  return (
    <main className="flex min-h-screen flex-col md:flex-row">
      <Suspense>
        <RedirectIfLoggedIn />
      </Suspense>

      {/* Left: logo and introduction */}
      <section className="flex flex-1 flex-col justify-center bg-navy px-8 py-12 text-white md:px-16">
        <Image src="/eclat-logo-white.png" alt="Éclat International" width={220} height={115} priority />
        <h1 className="mt-10 text-3xl font-bold md:text-4xl">Learning Management System</h1>
        <p className="mt-4 max-w-md text-lg text-white/80">
          <Suspense fallback="Our institute"><SchoolName /></Suspense> trains students for the CMA USA and CMA India certifications.
          Open your courses, submit assignments and track your progress in one place.
        </p>
        <div className="mt-8 h-1 w-20 rounded bg-accent" />
      </section>

      {/* Right: login form */}
      <section className="flex flex-1 items-center justify-center bg-gray-100 px-6 py-12">
        <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">
          <h2 className="text-2xl font-bold text-navy">Login</h2>
          <p className="mb-6 mt-1 text-sm text-gray-500">Sign in with your account.</p>
          <LoginForm />
          <Suspense>
            <ContactLine />
          </Suspense>
        </div>
      </section>
    </main>
  );
}
