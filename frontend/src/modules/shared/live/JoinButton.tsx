"use client";
// "Join class", active from 10 minutes before until the class ends. It never holds the meeting link:
// it opens /live/[id], where the server checks access and time again and then forwards to the link.
import { useEffect, useState } from "react";
import { buttonStyle } from "@/modules/shared/components/formStyles";

export default function JoinButton({ classId, opensAt, endsAt, serverNow }: { classId: number; opensAt: number; endsAt: number; serverNow: number }) {
  const [now, setNow] = useState(serverNow);
  // Keeps the button right on a page that stays open.
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(timer);
  }, []);

  if (now >= opensAt && now < endsAt) {
    return (
      <a href={`/live/${classId}`} target="_blank" rel="noopener noreferrer" className={buttonStyle("key")}>
        Join class
      </a>
    );
  }
  return <span className="inline-block rounded-lg bg-navy/5 px-4 py-2 text-sm font-semibold text-gray-600">{now < opensAt ? "Opens 10 min before" : "Ended"}</span>;
}
