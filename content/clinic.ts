// One source of truth. The website renders this file and the chatbot answers only from it.
// Harbor Dental is a made up clinic. Names, numbers and addresses are fictional.

export const clinic = {
  name: "Harbor Dental",
  tagline: "Dentistry that runs on time and explains itself.",
  area: "Marlow Bay",
  address: "14 Alder Quay, Marlow Bay",
  phone: "(555) 010-0142",
  email: "hello@harbordental.example",
  afterHoursPhone: "(555) 010-0199",
  hours: [
    { days: "Monday to Wednesday", time: "8:00 am to 5:00 pm" },
    { days: "Thursday", time: "8:00 am to 7:00 pm" },
    { days: "Friday", time: "8:00 am to 3:00 pm" },
    { days: "Saturday", time: "9:00 am to 1:00 pm" },
    { days: "Sunday", time: "Closed" },
  ],
} as const;

export type Service = {
  id: string;
  name: string;
  price: string;
  duration: string;
  blurb: string;
};

export const services: Service[] = [
  { id: "checkup", name: "Check-up and clean", price: "$120", duration: "45 min", blurb: "Exam, scale and polish, and a plain plan for the next year." },
  { id: "new-patient", name: "New patient exam with X-rays", price: "$165", duration: "60 min", blurb: "Full exam, digital X-rays and a written treatment plan with prices." },
  { id: "filling", name: "Fillings", price: "from $180", duration: "45 min", blurb: "Tooth coloured fillings, numbed well, usually done in one visit." },
  { id: "whitening", name: "Whitening", price: "$350", duration: "60 min", blurb: "In chair whitening plus a take home top up kit." },
  { id: "aligners", name: "Clear aligner consultation", price: "Free", duration: "30 min", blurb: "A scan, a preview of the result and a fixed price before you decide." },
  { id: "root-canal", name: "Root canal", price: "from $720", duration: "90 min", blurb: "Done under local anaesthetic. Most people are back at work the next day." },
  { id: "crown", name: "Crowns", price: "from $980", duration: "2 visits", blurb: "Made to match your teeth. Temporary crown fitted on day one." },
  { id: "emergency", name: "Emergency visit", price: "$95", duration: "30 min", blurb: "Pain, a broken tooth or a lost filling. Call before 4 pm for a same day slot." },
  { id: "kids", name: "Child check-up (ages 3 to 12)", price: "$85", duration: "30 min", blurb: "Short, gentle and explained to the child first." },
];

export const team = [
  { id: "dr-1", name: "Dr. Owen Marsh", role: "Principal dentist", bio: "Fifteen years in general and restorative dentistry. Likes to explain every step before he starts." },
  { id: "dr-2", name: "Priya Nair", role: "Dental hygienist", bio: "Runs the clean and polish visits. Known for making anxious patients feel at ease." },
];

export const faqs = [
  { id: "insurance", q: "Do you take insurance?", a: "We bill most major PPO plans directly and you pay only your share on the day. We do not take HMO plans. If you are unsure, send us your plan name and we will check before you book." },
  { id: "payment", q: "Can I pay in instalments?", a: "Yes. Treatment over $300 can be split into 6 or 12 monthly payments at 0% interest. We set it up at the front desk, no credit check." },
  { id: "first-visit", q: "What happens at a first visit?", a: "Plan for 60 minutes. Arrive 10 minutes early with photo ID and your insurance card if you have one. We do an exam and digital X-rays, then Dr. Marsh walks you through a written plan with prices. Nothing is started without your yes." },
  { id: "cancel", q: "What is your cancellation policy?", a: "Please give us 24 hours notice. Inside 24 hours there is a $40 fee. We waive it the first time it happens." },
  { id: "emergency-policy", q: "What if I have a dental emergency?", a: "Call us before 4 pm on a weekday and we will see you the same day for a $95 emergency visit. Out of hours call the after hours line on (555) 010-0199." },
  { id: "kids-policy", q: "Do you see children?", a: "Yes, from age 3. Child check-ups are $85 and last 30 minutes. A parent stays in the room." },
  { id: "anxiety", q: "I am nervous about the dentist. Can you help?", a: "Yes. Tell us when you book and we will give you a longer slot, go slowly and agree a stop signal. Many of our patients started out nervous." },
  { id: "parking", q: "Where do I park and is the clinic step free?", a: "There is a free car park behind the building with two accessible bays. The clinic is on the ground floor and fully step free." },
  { id: "x-rays", q: "Are X-rays safe?", a: "We use low dose digital X-rays, which use far less radiation than film. We only take the ones you need." },
];

const faqKeywords: Record<string, string[]> = {
  insurance: ["insurance", "insured", "ppo", "hmo", "plan", "plans", "cover", "covered", "coverage", "bill", "claim", "claims"],
  payment: ["payment", "payments", "instalment", "instalments", "installment", "installments", "finance", "financing", "afford", "monthly", "interest", "card", "cash", "pay"],
  "first-visit": ["first", "visit", "new", "patient", "bring", "expect", "arrive", "id", "happens"],
  cancel: ["cancel", "cancellation", "reschedule", "rebook", "late", "fee", "miss", "missed", "noshow", "move"],
  "emergency-policy": ["emergency", "urgent", "pain", "toothache", "after", "hours", "weekend", "broken", "swollen"],
  "kids-policy": ["kids", "child", "children", "son", "daughter", "age", "toddler", "parent"],
  anxiety: ["nervous", "anxious", "anxiety", "scared", "afraid", "fear", "phobia", "worried", "sedation", "gentle"],
  parking: ["parking", "park", "car", "accessible", "wheelchair", "step", "stairs", "disabled", "access", "ground"],
  "x-rays": ["xray", "xrays", "radiation", "safe", "safety", "scan"],
};

// Retrieval chunks. Each has an id the chatbot cites and keywords for matching.
export type Chunk = { id: string; title: string; text: string; answer?: string; keywords: string[] };

export const chunks: Chunk[] = [
  {
    id: "hours",
    title: "Opening hours",
    text: `Opening hours: ${clinic.hours.map((h) => `${h.days} ${h.time}`).join("; ")}.`,
    keywords: ["hours", "open", "opening", "close", "closing", "closed", "when", "weekend", "saturday", "sunday", "evening", "late", "thursday", "friday", "monday", "tuesday", "wednesday", "time", "today", "tomorrow"],
  },
  {
    id: "contact",
    title: "Contact and location",
    text: `${clinic.name} is at ${clinic.address}. Phone ${clinic.phone}. Email ${clinic.email}. After hours emergency line ${clinic.afterHoursPhone}.`,
    keywords: ["address", "where", "location", "located", "find", "phone", "call", "email", "contact", "reach", "number", "directions", "map", "marlow"],
  },
  ...services.map((s) => ({
    id: `service-${s.id}`,
    title: s.name,
    text: `${s.name}: ${s.price}, about ${s.duration}. ${s.blurb}`,
    keywords: [
      ...s.name.toLowerCase().replace(/[()]/g, "").replace(/-/g, " ").split(/\s+/).filter((w) => w.length > 2),
      "price", "cost", "how", "much", "fee", "charge", "pay",
      ...(s.id === "checkup" ? ["check", "checkup", "clean", "cleaning", "scale", "polish", "exam"] : []),
      ...(s.id === "new-patient" ? ["new", "first", "xray", "xrays", "patient", "exam"] : []),
      ...(s.id === "filling" ? ["cavity", "cavities", "filling", "fillings", "decay"] : []),
      ...(s.id === "whitening" ? ["whiten", "whitening", "bleach", "stain", "stains", "yellow", "white"] : []),
      ...(s.id === "aligners" ? ["aligner", "aligners", "braces", "invisalign", "straighten", "straight", "crooked", "clear"] : []),
      ...(s.id === "root-canal" ? ["root", "canal", "nerve", "infection", "abscess"] : []),
      ...(s.id === "crown" ? ["crown", "crowns", "cap", "caps"] : []),
      ...(s.id === "emergency" ? ["emergency", "urgent", "pain", "painful", "ache", "toothache", "broken", "chipped", "cracked", "swollen", "swelling", "lost", "knocked"] : []),
      ...(s.id === "kids" ? ["child", "children", "kid", "kids", "son", "daughter", "toddler", "baby", "age"] : []),
    ],
  })),
  {
    id: "services",
    title: "Services and prices",
    text: `Services and prices: ${services.map((s) => `${s.name} ${s.price}`).join("; ")}.`,
    keywords: ["services", "treatments", "offer", "price", "prices", "pricing", "cost", "costs", "how", "much", "list", "menu", "do"],
  },
  ...team.map((t) => ({
    id: t.id,
    title: t.name,
    text: `${t.name}, ${t.role}. ${t.bio}`,
    keywords: [...t.name.toLowerCase().replace(".", "").split(/\s+/), "dentist", "doctor", "hygienist", "team", "who", "staff", "marsh", "priya", "nair", "owen"],
  })),
  ...faqs.map((f) => ({
    id: `faq-${f.id}`,
    title: f.q,
    text: `${f.q} ${f.a}`,
    answer: f.a,
    keywords: faqKeywords[f.id] ?? [],
  })),
];

export const suggestedQuestions = [
  "How much is a check-up and clean?",
  "Are you open on Saturday?",
  "Do you take my insurance?",
  "I have a toothache. Can I come today?",
];
