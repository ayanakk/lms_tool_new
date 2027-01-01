"use client";
// Spark, a small help chat. Frontend only: nothing is sent anywhere or saved.
// It never floats over the page. Whoever shows it gives it a place of its own (className).
import { useEffect, useRef, useState } from "react";
import { answerFor, GREETING, TOPICS } from "./answers";

type Message = { from: "spark" | "you"; text: string };

export default function Spark({ className = "" }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([{ from: "spark", text: GREETING }]);
  const [typed, setTyped] = useState("");
  const button = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);

  // Show the newest question at the top, so its answer can be read from the start.
  useEffect(() => {
    const asked = log.current?.querySelectorAll<HTMLElement>("[data-you]");
    const last = asked?.[asked.length - 1];
    if (log.current && last) log.current.scrollTop = last.offsetTop - 12;
  }, [messages, open]);

  function ask(question: string) {
    const text = question.trim();
    if (!text) return;
    setMessages((old) => [...old, { from: "you", text }, { from: "spark", text: answerFor(text) }]);
    setTyped("");
  }

  function close() {
    setOpen(false);
    button.current?.focus();
  }

  return (
    <div className={className} onKeyDown={(e) => e.key === "Escape" && open && close()}>
      <div className="relative">
        {open && (
          // Phones: a full-width sheet at the bottom. Bigger screens: a small window above the button.
          <div
            role="dialog"
            aria-label="Spark, your Éclat study assistant"
            className="fixed inset-x-0 bottom-0 z-50 flex h-[80dvh] flex-col overflow-hidden rounded-t-xl border-t-4 border-accent bg-surface text-left shadow-2xl sm:absolute sm:inset-x-auto sm:bottom-full sm:right-0 sm:mb-3 sm:rounded-xl sm:h-[min(32rem,calc(100dvh-6rem))] sm:w-96"
          >
            <div className="flex items-center justify-between gap-3 bg-navy px-4 py-3 text-white">
              <h2 className="text-sm font-bold">Spark, your Éclat study assistant</h2>
              <button type="button" onClick={close} aria-label="Close chat" className="px-2 text-2xl leading-none text-white/80 hover:text-white">
                ×
              </button>
            </div>

            <div ref={log} aria-live="polite" className="relative flex-1 space-y-3 overflow-y-auto p-4 text-sm">
              {messages.map((m, i) => (
                <p
                  key={i}
                  data-you={m.from === "you" ? true : undefined}
                  className={`w-fit max-w-[85%] rounded-lg px-3 py-2 ${m.from === "you" ? "ml-auto bg-primary text-on-primary" : "bg-subtle text-ink"}`}
                >
                  {m.text}
                </p>
              ))}
              <div className="flex flex-wrap gap-2">
                {TOPICS.map((t) => (
                  <button
                    key={t.question}
                    type="button"
                    onClick={() => ask(t.question)}
                    className="rounded-lg border border-line px-3 py-1.5 text-left text-xs font-semibold text-ink hover:border-accent hover:text-accent"
                  >
                    {t.question}
                  </button>
                ))}
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                ask(typed);
              }}
              className="flex gap-2 border-t border-line p-3"
            >
              <input
                ref={input}
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                aria-label="Type your question"
                placeholder="Type your question"
                maxLength={200}
                className="min-w-0 flex-1 rounded-lg border border-line bg-surface px-3 py-2 text-base text-ink outline-none focus:border-accent focus:ring-2 focus:ring-accent/30 sm:text-sm"
              />
              <button className="rounded-lg bg-primary px-4 text-sm font-semibold text-on-primary hover:bg-primary/90">Send</button>
            </form>
          </div>
        )}

        <button
          ref={button}
          type="button"
          onClick={() => (open ? close() : setOpen(true))}
          aria-label={open ? "Close Spark" : "Open Spark, your study assistant"}
          aria-expanded={open}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-on-primary shadow-lg transition hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange"
        >
          <svg aria-hidden viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5Z" />
          </svg>
        </button>
      </div>
    </div>
  );
}
