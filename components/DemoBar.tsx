const FIVERR = process.env.NEXT_PUBLIC_FIVERR_URL || "https://www.fiverr.com/"; // [TODO] set Dip's gig URL

export function DemoBar() {
  return (
    <div className="on-dark bg-ink text-paper">
      <div className="mx-auto flex min-h-10 max-w-[1200px] items-center justify-between gap-4 px-6 py-2 text-[13px] sm:text-sm md:px-12">
        <p className="leading-5">
          <span className="font-semibold">Demo by Dip Saha.</span>{" "}
          <span className="hidden text-paper/75 sm:inline">Harbor Dental is made up.</span>
        </p>
        <a href={FIVERR} target="_blank" rel="noopener noreferrer" className="shrink-0 font-semibold underline decoration-paper/40 underline-offset-4 hover:decoration-paper">
          Want this for your business?
        </a>
      </div>
    </div>
  );
}
