import Image from "next/image";
import { clinic, faqs, services, team } from "../content/clinic";
import { AskButton } from "../components/AskButton";
import { HeroChat } from "../components/HeroChat";
import { LeadForm } from "../components/LeadForm";

const steps = [
  { n: "01", t: "Arrive 10 minutes early", d: "Bring photo ID and your insurance card if you have one. Parking is free behind the building." },
  { n: "02", t: "Exam and X-rays", d: "About 60 minutes. Low dose digital X-rays, only the ones you need." },
  { n: "03", t: "A written plan with prices", d: "Dr. Marsh walks you through it. Nothing is started without your yes." },
];

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="mx-auto grid max-w-[1200px] gap-12 px-6 pb-16 pt-12 md:px-12 md:pb-24 md:pt-20 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-7 lg:pr-16 lg:pt-4">
          <p className="label">General and family dentistry in {clinic.area}</p>
          <h1 className="mt-6 text-[40px] leading-[44px] md:text-[64px] md:leading-[64px]">
            A dentist whose front desk gives you a straight answer.
          </h1>
          <p className="mt-6 max-w-[34rem] text-lg leading-7 text-ink-2">
            Prices on the website. Evening and Saturday slots. And a receptionist who is awake when you think of the question, at 9 pm or 6 am.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <AskButton>Ask the receptionist</AskButton>
            <a href="#book" className="btn btn-ghost">Request a visit</a>
          </div>
          <dl className="mt-12 grid max-w-md grid-cols-3 gap-6 border-t border-line pt-6">
            {[
              ["$95", "Same day emergency visit"],
              ["0%", "Payment plans, 6 or 12 months"],
              ["7 pm", "Late close on Thursdays"],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="font-serif text-[28px] leading-8 tnum">{k}</dt>
                <dd className="mt-1 text-sm leading-5 text-muted">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="relative lg:col-span-5">
          <div className="relative aspect-[4/3] overflow-hidden sm:aspect-[4/3] lg:aspect-[4/5] rounded-[12px] bg-paper-2">
            <Image src="/images/hero.jpg" alt="The Harbor Dental reception: a light oak desk, off white walls and plants in daylight" fill priority sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover object-[35%_50%]" />
          </div>
          <div className="relative z-10 -mt-24 px-3 sm:px-8 lg:absolute lg:-bottom-8 lg:-left-12 lg:mt-0 lg:w-[340px] lg:px-0">
            <HeroChat />
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="border-t border-line bg-paper-2">
        <div className="mx-auto grid max-w-[1200px] gap-12 px-6 py-16 md:px-12 md:py-24 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <p className="label">Services and prices</p>
            <h2 className="mt-4 text-[32px] leading-10 md:text-[40px] md:leading-[46px]">What it costs, before you ask.</h2>
            <p className="mt-4 text-ink-2">Prices are what we charge on the day. If your plan covers part of it, you pay less.</p>
            <div className="relative mt-8 aspect-[4/3] overflow-hidden rounded-[12px]">
              <Image src="/images/room.jpg" alt="A treatment room with soft daylight and sage green details" fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" />
            </div>
          </div>
          <ul className="lg:col-span-7">
            {services.map((s) => (
              <li key={s.id} className="grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1 border-t border-line py-5 first:border-t-0 first:pt-0">
                <h3 className="text-xl leading-7 md:text-2xl">{s.name}</h3>
                <p className="tnum text-lg font-semibold">{s.price}</p>
                <p className="text-[15px] leading-6 text-ink-2">{s.blurb}</p>
                <p className="tnum text-sm text-muted">{s.duration}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Team */}
      <section id="team" className="mx-auto max-w-[1200px] px-6 py-16 md:px-12 md:py-24">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <p className="label">The team</p>
            <h2 className="mt-4 text-[32px] leading-10 md:text-[40px] md:leading-[46px]">Two people you will see every visit.</h2>
            <p className="mt-4 text-sm leading-6 text-muted">Both are fictional. The portraits are AI generated for this demo.</p>
          </div>
          <div className="grid gap-8 sm:grid-cols-2 lg:col-span-8">
            {team.map((t) => (
              <figure key={t.id}>
                <div className="relative aspect-square overflow-hidden rounded-[12px] bg-paper-2">
                  <Image src={`/images/${t.id}.jpg`} alt={`${t.name}, ${t.role}`} fill sizes="(min-width: 640px) 30vw, 100vw" className="object-cover" />
                </div>
                <figcaption className="mt-4">
                  <p className="font-serif text-2xl leading-8">{t.name}</p>
                  <p className="label mt-1">{t.role}</p>
                  <p className="mt-3 text-[15px] leading-6 text-ink-2">{t.bio}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* First visit */}
      <section className="border-t border-line">
        <div className="mx-auto grid max-w-[1200px] gap-12 px-6 py-16 md:px-12 md:py-24 lg:grid-cols-12 lg:gap-16">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[12px] lg:col-span-5">
            <Image src="/images/detail.jpg" alt="The reception desk with a small plant and an appointment card" fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" />
          </div>
          <div className="lg:col-span-7">
            <p className="label">Your first visit</p>
            <h2 className="mt-4 text-[32px] leading-10 md:text-[40px] md:leading-[46px]">No surprises, in three steps.</h2>
            <ol className="mt-8">
              {steps.map((s) => (
                <li key={s.n} className="grid grid-cols-[48px_1fr] gap-4 border-t border-line py-5">
                  <span className="font-serif text-xl text-accent tnum">{s.n}</span>
                  <div>
                    <h3 className="text-xl leading-7">{s.t}</h3>
                    <p className="mt-1 text-[15px] leading-6 text-ink-2">{s.d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="border-t border-line bg-paper-2">
        <div className="mx-auto grid max-w-[1200px] gap-12 px-6 py-16 md:px-12 md:py-24 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <p className="label">Questions</p>
            <h2 className="mt-4 text-[32px] leading-10 md:text-[40px] md:leading-[46px]">The things people ask first.</h2>
            <p className="mt-4 text-ink-2">The receptionist answers from these same answers. Nothing is made up on the side.</p>
          </div>
          <div className="lg:col-span-8">
            {faqs.slice(0, 6).map((f) => (
              <details key={f.id} className="group border-t border-line py-5 last:border-b">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-lg font-semibold leading-7 marker:hidden [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <svg className="shrink-0 transition-transform duration-200 group-open:rotate-45" width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3v14M3 10h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
                </summary>
                <p className="mt-3 max-w-2xl text-ink-2">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Book */}
      <section id="book" className="on-dark bg-ink text-paper">
        <div className="mx-auto grid max-w-[1200px] gap-12 px-6 py-16 md:px-12 md:py-24 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <p className="label !text-paper/70">Request a visit</p>
            <h2 className="mt-4 text-[32px] leading-10 text-paper md:text-[40px] md:leading-[46px]">Send a request. Read the reply in seconds.</h2>
            <p className="mt-4 text-paper/80">
              In a live setup this goes to the front desk and an email goes to you straight away. Here you see that email on screen, and the lead lands in the dashboard.
            </p>
            <p className="mt-6 text-sm text-paper/70">Prefer to talk? {clinic.phone}</p>
          </div>
          <div className="rounded-[12px] bg-paper p-6 text-ink md:p-8 lg:col-span-7">
            <LeadForm />
          </div>
        </div>
      </section>
    </>
  );
}
