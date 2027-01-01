// Small outline icons (24x24, drawn with the text colour).
const paths = {
  lessons:
    "M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25",
  notes:
    "M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z",
  videos:
    "M21 12a9 9 0 11-18 0 9 9 0 0118 0zM15.91 11.672a.375.375 0 010 .656l-5.603 3.113a.375.375 0 01-.557-.328V8.887c0-.286.307-.466.557-.327l5.603 3.112z",
  assignments:
    "M9 12h6m-6 4h4M9 3.75h6a1.5 1.5 0 011.5 1.5V6h-9v-.75A1.5 1.5 0 019 3.75zM7.5 5.25H6A1.5 1.5 0 004.5 6.75v12.75A1.5 1.5 0 006 21h12a1.5 1.5 0 001.5-1.5V6.75A1.5 1.5 0 0018 5.25h-1.5",
  chevron: "M19.5 8.25l-7.5 7.5-7.5-7.5",
  plus: "M12 4.5v15m7.5-7.5h-15",
  dashboard: "M3 11l9-8 9 8M5 9.5V20a1 1 0 001 1h4v-6h4v6h4a1 1 0 001-1V9.5",
  progress: "M4 20V10m6 10V4m6 16v-7m4 7H2",
  profile: "M16 7a4 4 0 11-8 0 4 4 0 018 0zM4.5 20.5a7.5 7.5 0 0115 0",
  admin: "M4 6h10m4 0h2M4 12h4m4 0h8M4 18h12m4 0h0M16 4v4m-6 2v4m8 2v4",
  logout: "M15 17l5-5-5-5m5 5H9m3 9H5a2 2 0 01-2-2V5a2 2 0 012-2h7",
  key: "M15 7a4 4 0 11-3.4 6.1L9 15.7V18H6.7v2.3H4v-3.2l6.9-6.9A4 4 0 0115 7zm1 3h.01",
  moon: "M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5z",
  check: "M4.5 12.75l5 5 10-11",
  message: "M21 11.5a8 8 0 01-8 8H4l2-3a8 8 0 1115-5z",
  students: "M12.5 8a3.5 3.5 0 11-7 0 3.5 3.5 0 017 0zM2.5 20a6.5 6.5 0 0113 0M16 4.8a3.5 3.5 0 010 6.4M18 14.2a6.5 6.5 0 013.5 5.8",
  upload: "M7 18H6a4 4 0 01-.5-8A6.5 6.5 0 0118 9.5a4.25 4.25 0 010 8.5h-1M12 20v-8m-3 3l3-3 3 3",
  layers: "M12 3l9 5-9 5-9-5zM3 12.5l9 5 9-5M3 17l9 5 9-5",
};

export type IconName = keyof typeof paths;

export default function Icon({ name, className = "h-4 w-4" }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d={paths[name]} />
    </svg>
  );
}
