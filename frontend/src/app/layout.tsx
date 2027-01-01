import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { prefsScript } from "@/modules/shared/lib/prefs";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Éclat International LMS",
  description: "Learning Management System for CMA USA and CMA India courses",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The script in <head> changes <html> before React starts, hence suppressHydrationWarning.
    <html lang="en" className={`${inter.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: prefsScript }} />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
