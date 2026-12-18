"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { clinic } from "../content/clinic";

const nav = [
  { href: "/", label: "Clinic" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/how-it-works", label: "How it works" },
];

export function Header() {
  const path = usePathname();
  return (
    <header className="border-b border-line bg-paper">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-6 md:h-20 md:px-12">
        <Link href="/" className="flex items-center gap-2 sm:gap-3" aria-label={`${clinic.name} home`}>
          <svg className="hidden sm:block" width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
            <path d="M4 17c3 0 3-3 6-3s3 3 6 3 3-3 6-3 2 1 2 1" stroke="#2F6A52" strokeWidth="2" strokeLinecap="round" />
            <path d="M4 22c3 0 3-3 6-3s3 3 6 3 3-3 6-3 2 1 2 1" stroke="#16231F" strokeWidth="2" strokeLinecap="round" />
            <path d="M14 3v8M10 7h8" stroke="#16231F" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <span className="whitespace-nowrap font-serif text-lg tracking-tight sm:text-xl">{clinic.name}</span>
        </Link>
        <nav aria-label="Main" className="flex items-center gap-0 whitespace-nowrap text-[13px] font-semibold sm:gap-1 sm:text-sm md:gap-2">
          {nav.map((n) => {
            const active = n.href === "/" ? path === "/" : path.startsWith(n.href);
            return (
              <Link
                key={n.href}
                href={n.href}
                aria-current={active ? "page" : undefined}
                className={`rounded px-1.5 py-2 transition-colors sm:px-2 md:px-3 ${active ? "text-accent underline decoration-2 underline-offset-8" : "text-ink-2 hover:text-ink"}`}
              >
                {n.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
