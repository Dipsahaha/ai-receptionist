"use client";
import { openChat } from "./ChatWidget";

export function AskButton({ children, className = "btn btn-primary", prompt }: { children: React.ReactNode; className?: string; prompt?: string }) {
  return <button onClick={() => openChat(prompt)} className={className}>{children}</button>;
}
