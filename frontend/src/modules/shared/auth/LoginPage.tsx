import { Suspense } from "react";
import Image from "next/image";
import { Raleway } from "next/font/google";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getSettings } from "@/data/settings";
import { dashboardPath, getCurrentUser } from "@/modules/shared/lib/session";
import LoginForm from "./LoginForm";

// The font used on eclatinternational.com (only the login page uses it).
const raleway = Raleway({ subsets: ["latin"] });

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
    <p className="mt-1">
      Need help? <a href={`mailto:${contactEmail}`} className="font-semibold text-navy underline">{contactEmail}</a>
    </p>
  );
}

// The large faded "CMA" behind the page. Drawn as SVG so it stretches to any screen width.
function Watermark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 1000 400" className="pointer-events-none absolute inset-x-0 top-28 -z-10 h-44 w-full lg:top-0 lg:h-full">
      <defs>
        <linearGradient id="cma-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.2" stopColor="#fff" stopOpacity="0.14" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.03" />
        </linearGradient>
      </defs>
      <text x="500" y="345" textAnchor="middle" textLength="970" lengthAdjust="spacingAndGlyphs" fontSize="400" fontWeight="900" fill="url(#cma-fade)">
        CMA
      </text>
    </svg>
  );
}

export default function LoginPage() {
  return (
    <main className={`${raleway.className} relative isolate flex min-h-screen flex-col overflow-hidden bg-[#171717] px-5 py-6 lining-nums sm:px-10 lg:px-16`}>
      <Suspense>
        <RedirectIfLoggedIn />
      </Suspense>
      <Watermark />

      <header className="mx-auto flex w-full max-w-7xl justify-center lg:justify-start">
        <Image src="/eclat-logo-white.png" alt="Éclat International" width={130} height={68} priority />
      </header>

      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col items-center justify-center gap-8 py-6 lg:flex-row lg:justify-between lg:gap-12">
        {/* Computers: the introduction on the left */}
        <section className="hidden text-white lg:block">
          <p className="text-sm font-semibold uppercase tracking-[0.2em]">Learning Management System</p>
          <p className="mt-6 text-3xl font-bold text-accent">Chart Your Success Story.</p>
          <h1 className="mt-2 text-[clamp(2.5rem,3.9vw,4.25rem)] font-bold leading-[1.15]">
            <span className="block whitespace-nowrap">Experience the</span>
            <span className="block whitespace-nowrap">Best in CMA Coaching.</span>
          </h1>
          <p className="mt-6 max-w-lg text-balance text-lg leading-relaxed text-white/75">
            Your classes, notes, assignments and progress in one place.
          </p>
        </section>

        {/* Phones and small tablets: a short heading above the card */}
        <div className="text-center lg:hidden">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white">Learning Management System</p>
          <h1 className="mt-2 text-xl font-bold text-accent sm:text-2xl">Chart Your Success Story.</h1>
        </div>

        <section className="w-full max-w-md shrink-0 border-t-4 border-accent bg-white px-6 py-8 shadow-2xl sm:px-10">
          <h2 className="text-2xl font-bold text-navy">Student portal</h2>
          <p className="mb-7 mt-1 text-gray-600">Sign in to continue learning.</p>
          <LoginForm />
          <div className="mt-7 border-t border-gray-200 pt-5 text-center text-sm text-gray-500">
            <p>For students, teachers and administrators.</p>
            <Suspense>
              <ContactLine />
            </Suspense>
          </div>
        </section>
      </div>

      <footer className="mx-auto w-full max-w-7xl text-center text-xs text-white/50 lg:text-left">
        <Suspense fallback="Éclat International"><SchoolName /></Suspense>
      </footer>
    </main>
  );
}
