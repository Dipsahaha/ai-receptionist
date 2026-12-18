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
      <div className="mx-auto flex max-w-[1200px] flex-col gap-1 px-6 pb-2 pt-4 sm:h-16 sm:flex-row sm:items-center sm:justify-between sm:gap-0 sm:py-0 md:h-20 md:px-12">
        <Link href="/" className="flex items-center gap-2 sm:gap-3" aria-label={`${clinic.name} home`}>
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
            <path d="M4 17c3 0 3-3 6-3s3 3 6 3 3-3 6-3 2 1 2 1" stroke="#2F6A52" strokeWidth="2" strokeLinecap="round" />
            <path d="M4 22c3 0 3-3 6-3s3 3 6 3 3-3 6-3 2 1 2 1" stroke="#16231F" strokeWidth="2" strokeLinecap="round" />
            <path d="M14 3v8M10 7h8" stroke="#16231F" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <span className="whitespace-nowrap font-serif text-lg tracking-tight sm:text-xl">{clinic.name}</span>
        </Link>
        <nav aria-label="Main" className="-mx-2 flex items-center gap-1 whitespace-nowrap text-sm font-semibold sm:mx-0 md:gap-2">
          {nav.map((n) => {
            const active = n.href === "/" ? path === "/" : path.startsWith(n.href);
            return (
              <Link
                key={n.href}
                href={n.href}
                aria-current={active ? "page" : undefined}
                className={`rounded px-2 py-2 transition-colors md:px-3 ${active ? "text-accent underline decoration-2 underline-offset-8" : "text-ink-2 hover:text-ink"}`}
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
