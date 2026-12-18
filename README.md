# AI receptionist for a dental clinic

A demo I built to show one thing: a small business site, a chatbot and an automation that all work from the same facts.

Live demo: https://ai-receptionist-one-phi.vercel.app

Harbor Dental is a made up clinic. The staff and the photos are fictional and AI generated. This is a portfolio project I built, not client work.

![Home page at 1280 wide](docs/desktop-home.png)

## The problem

Clinic sites lose people at the same three points. The answer is not on the page. Nobody replies after 5 pm. The website, the FAQ and the person on the phone all say slightly different things.

## What it does

1. A clinic website with prices, hours, team, first visit steps and an FAQ.
2. A chat receptionist that answers only from the clinic's own content and shows which part it used. When it does not know, it says so and gives the phone number. It can take a booking request inside the chat.
3. A request form. A few seconds after you send it you see the reply email the AI wrote for you.
4. A dashboard with leads, the AI reply for each one, chat transcripts and simple stats. It starts with 6 sample leads and adds yours.
5. A How it works page with the flow and the n8n workflow.

| Chat | Dashboard |
|---|---|
| ![Chat](docs/chat.png) | ![Dashboard](docs/dashboard.png) |

Mobile: [docs/mobile-home.png](docs/mobile-home.png)

## How it works

```
Visitor -> Next.js site + chat panel
              |
              v
   /api/chat  /api/lead   (validate, rate limit, gate)
              |                 |
     content/clinic.ts      Gemini 2.5 Flash
   (one file, one truth)   (only gets matching lines)
              |
      +-------+--------+
      v                v
 Browser dashboard   Optional n8n webhook
 (localStorage)      Sheets, owner email, reply email
```

- `content/clinic.ts` holds hours, prices, team and FAQ. The pages render it and the chatbot answers from it. Change a price once and everything agrees.
- Before any model call, code decides if the question is about the clinic. Off topic questions and prompt injection attempts are refused by code. If the topic is the clinic but nothing matches, it answers "I do not know" with the phone number. Only grounded questions reach Gemini, and only with the matching lines.
- Without a Gemini key the app still runs. The chat shows a "Demo mode" notice and answers straight from the clinic file, so you can try everything.
- Leads and chats are saved in your browser (localStorage). There is no database and no visitor data on a server.

## Safety

- Key only on the server, never sent to the browser.
- 500 character cap on every message, checked twice.
- Rate limit per IP: 12 chat messages a minute, 5 form requests in 10 minutes.
- Temperature 0.2.
- Tests cover the rate limit, input checks and the off topic refusal.

The rate limiter is in memory. On a serverless host each instance counts on its own. For real traffic I would move it to Upstash or Redis.

## Run it

```bash
npm install
cp .env.example .env.local   # optional, add GEMINI_API_KEY
npm run dev                  # http://localhost:3000
npm test                     # 15 tests
npm run build
```

Environment variables, all optional:

| Name | What it does |
|---|---|
| `GEMINI_API_KEY` | Turns on live Gemini answers and reply emails. Server only. |
| `N8N_WEBHOOK_URL` | Also posts each lead to your n8n webhook. |
| `NEXT_PUBLIC_FIVERR_URL` | Overrides the demo bar link (default is my Fiverr profile). |

## The n8n workflow

Import `n8n/receptionist-flow.json`. It receives the lead, logs it to Google Sheets, emails the owner and emails the reply to the patient. There are no credentials in the file. Add your own Google and Gmail credentials and replace `[YOUR_SHEET_ID]` and `[OWNER_EMAIL]`. Then set `N8N_WEBHOOK_URL` to the production webhook URL.

## Deploy

1. Push the repo and import it in Vercel.
2. Add `GEMINI_API_KEY` in the project settings.
3. Optional: add `N8N_WEBHOOK_URL`.

## Checks I ran

- `npm run build` passes. `npm test` passes (15 tests). Lint is clean.
- Lighthouse on the production build, mobile and desktop: Accessibility 100, Best Practices 96, SEO 100. The only failed audit is a console error from a browser extension, not the app.
- Performance trace on mobile: LCP 225 ms, CLS 0 (on localhost, no throttling). I have not measured it on the deployed site.

## Design

The design rules are in [DESIGN.md](DESIGN.md): colors, type, spacing, components and motion.

## What I would add for a real client

Calendar booking (Google Calendar or Cal.com), a real inbox for the owner, SMS replies, and analytics on which questions the bot could not answer.

Want something like this for your business? I build sites, chatbots and n8n automations. [My Fiverr profile](https://www.fiverr.com/dipsaha2002).
