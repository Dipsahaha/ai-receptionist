import { clinic } from "../content/clinic";

export function Footer() {
  return (
    <footer className="border-t border-line bg-paper-2">
      <div className="mx-auto grid max-w-[1200px] gap-8 px-6 py-12 text-sm md:grid-cols-3 md:px-12">
        <div>
          <p className="font-serif text-xl">{clinic.name}</p>
          <p className="mt-2 max-w-xs text-muted">A fictional clinic built to show an AI receptionist. No real patients, staff or bookings.</p>
        </div>
        <div>
          <p className="label">Visit</p>
          <p className="mt-2 text-ink-2">{clinic.address}</p>
          <p className="text-ink-2">{clinic.phone}</p>
        </div>
        <div>
          <p className="label">Hours</p>
          <ul className="mt-2 text-ink-2">
            {clinic.hours.map((h) => (
              <li key={h.days} className="flex justify-between gap-4"><span>{h.days}</span><span className="tnum">{h.time}</span></li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
