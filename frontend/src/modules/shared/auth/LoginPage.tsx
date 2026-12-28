import { Suspense } from "react";
import Image from "next/image";
import { Raleway } from "next/font/google";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getSettings } from "@/data/settings";
import { dashboardPath, getCurrentUser } from "@/modules/shared/lib/session";
import Spark from "@/modules/shared/spark/Spark";
import LoginForm from "./LoginForm";

// The font used on eclatinternational.com (only the login page uses it).
const raleway = Raleway({ subsets: ["latin"] });

// Already logged in? Go straight to your dashboard. (Reads the cookie, so it sits in its own Suspense.)
async function RedirectIfLoggedIn() {
  const user = await getCurrentUser();
  if (user) redirect(dashboardPath(user.role));
  return null;
}

// The contact email comes from the settings (read at request time, not baked in at build time).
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

// The large faded "CMA" behind the writing. It is as wide as the writing, so it never reaches the card.
function Watermark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 1000 300" className="pointer-events-none absolute inset-x-0 top-3 -z-10 w-full">
      <text x="500" y="292" textAnchor="middle" textLength="990" lengthAdjust="spacingAndGlyphs" fontSize="400" fontWeight="900" fill="#fff" fillOpacity="0.08">
        CMA
      </text>
    </svg>
  );
}

export default function LoginPage() {
  return (
    <main className={`${raleway.className} relative flex min-h-dvh flex-col items-center justify-center gap-6 bg-[#171717] px-5 py-6 lining-nums lg:px-16`}>
      <Suspense>
        <RedirectIfLoggedIn />
      </Suspense>

      {/* Top left on computers, centred above the card on smaller screens */}
      <header className="mt-auto lg:absolute lg:left-16 lg:top-6">
        <Image src="/eclat-logo-white.png" alt="Éclat International" width={130} height={68} priority />
      </header>

      {/* Two equal columns. Both blocks have the same width, so the space on the far left and far right matches. */}
      <div className="grid w-full max-w-7xl justify-items-center lg:grid-cols-2 lg:items-center lg:gap-12">
        {/* Computers only: the introduction on the left */}
        <section className="relative isolate hidden w-full max-w-lg text-white lg:block">
          <Watermark />
          <p className="text-sm font-bold uppercase tracking-widest">Learning Management System</p>
          <p className="mt-2 text-xl font-bold text-accent">Chart Your Success Story.</p>
          <h1 className="mt-3 text-[clamp(2rem,3.3vw,2.875rem)] font-extrabold leading-[1.2]">
            <span className="block whitespace-nowrap">Experience the</span>
            <span className="block whitespace-nowrap">Best in CMA Coaching.</span>
          </h1>
          <p className="mt-4 text-balance text-base text-white/85">Your classes, notes, assignments and progress in one place.</p>
        </section>

        <section className="w-full max-w-md border-t-4 border-accent bg-white px-6 py-6 shadow-2xl sm:px-10 lg:max-w-lg">
          <h2 className="text-2xl font-bold text-navy">Student portal</h2>
          <p className="mb-5 mt-1 text-gray-600">Sign in to continue learning.</p>
          <LoginForm />
          <div className="mt-5 border-t border-gray-200 pt-4 text-center text-sm text-gray-500">
            <p>For students, teachers and administrators.</p>
            <Suspense>
              <ContactLine />
            </Suspense>
          </div>
        </section>
      </div>


      {/* Bottom right. On small screens it has its own strip, so it does not sit on the form. */}
      <Spark className="sticky bottom-0 z-10 mt-auto flex w-full justify-end bg-[#171717] py-1 lg:absolute lg:bottom-4 lg:right-4 lg:w-auto lg:bg-transparent lg:py-0" />
    </main>
  );
}
