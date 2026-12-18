"use client";
import { useEffect, useState } from "react";
import { clinic } from "../content/clinic";
import { openChat } from "./ChatWidget";

const QUESTION = "Are you open on Saturday?";
const sat = clinic.hours.find((h) => h.days === "Saturday")!;
const thu = clinic.hours.find((h) => h.days === "Thursday")!;
const ANSWER = `Yes. On Saturday we are open ${sat.time}. If you work late, Thursday is our long day: ${thu.time}.`;

type Phase = "asking" | "thinking" | "answering" | "done";

export function HeroChat() {
  const [phase, setPhase] = useState<Phase>("done");
  const [n, setN] = useState(ANSWER.length);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    let iv: ReturnType<typeof setInterval>;
    const t0 = setTimeout(() => {
      setPhase("asking");
      setN(0);
      timers.push(setTimeout(() => setPhase("thinking"), 900));
      timers.push(setTimeout(() => {
        setPhase("answering");
        let i = 0;
        iv = setInterval(() => {
          i += 2;
          setN(i);
          if (i >= ANSWER.length) { clearInterval(iv); setPhase("done"); setN(ANSWER.length); }
        }, 22);
      }, 1700));
    }, 400);
    return () => { clearTimeout(t0); timers.forEach(clearTimeout); clearInterval(iv); };
  }, []);

  return (
    <div id="hero-chat" className="rounded-[12px] border border-line bg-surface p-5 shadow-[0_16px_48px_rgba(22,35,31,0.14)] md:p-6" aria-label="Example conversation with the receptionist" role="group">
      <div className="mb-4 flex items-center justify-between">
        <p className="label">Live example</p>
        <span className="flex items-center gap-2 text-xs font-semibold text-accent-deep"><span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />Receptionist</span>
      </div>
      <div className="flex justify-end">
        <p className="rise max-w-[85%] rounded-[12px] rounded-br-[4px] bg-ink px-4 py-3 text-[15px] leading-6 text-paper">{QUESTION}</p>
      </div>
      <div className="mt-3 min-h-[96px]">
        {phase === "asking" ? null : phase === "thinking" ? (
          <p className="dots flex gap-1 px-1 py-3" aria-hidden="true">
            <span className="h-1.5 w-1.5 rounded-full bg-muted" /><span className="h-1.5 w-1.5 rounded-full bg-muted" /><span className="h-1.5 w-1.5 rounded-full bg-muted" />
          </p>
        ) : (
          <>
            <p className={`max-w-[92%] rounded-[12px] rounded-bl-[4px] border border-line bg-paper px-4 py-3 text-[15px] leading-6 ${phase === "answering" ? "caret" : ""}`} aria-label={ANSWER}>
              {ANSWER.slice(0, n)}
            </p>
            {phase === "done" && <p className="rise mt-2 flex items-center gap-1.5 text-xs text-muted">From <span className="chip">Opening hours</span></p>}
          </>
        )}
      </div>
      <button onClick={() => openChat()} className="mt-4 w-full rounded border border-line bg-paper px-4 py-3 text-left text-sm text-muted transition-colors hover:border-accent">
        Ask your own question...
      </button>
    </div>
  );
}
