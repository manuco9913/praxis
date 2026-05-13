# Professional Website Builder — Project Brief
_Last updated: 2026-05-06 (session 2)_

---

## The Idea

Automated website builder for private professionals (doctors, lawyers, accountants, etc.).
Operator (us) conducts a 1-on-1 Q&A meeting with the professional, types answers live into an interface, batch-prompts them to Claude API, and gets a fully generated, live website.

---

## Core Pipeline

```
[Predefined Q&A list] → [Live meeting — operator types answers]
→ [Batch prompt: profession base prompt + Q&A answers]
→ [Claude API generates HTML/CSS]
→ [Rendered in browser / deployed to hosted URL]
```

---

## Key Decisions Made

### Output
- Static-first website, room to grow into dynamic features later
- Live hosted URL for clients (not files to self-deploy)
- Custom domain per client (we manage), subdomain-first for new clients (`name.ourplatform.com`), custom domain as upgrade

### Generation Approach
- No fixed templates — profession-specific **base prompt** (encodes tone, structure, trust signals, typical sections)
- Q&A answers appended to base prompt → Claude generates unique site every time
- Tech stack: **Next.js / React**, **Claude API**, hosted on custom domains

### Input Interface
- Predefined question list (~23 questions)
- Free-text answers typed by operator during meeting
- Batch-prompted all at once after meeting

### Demo Strategy (Sales Pitch)
- Walk into lawyer's office, conduct live Q&A, generate site in real time on laptop
- Output for demo: rendered HTML/CSS page in browser — no deployment needed
- Placeholders visible for future features (WhatsApp, booking, email, payments)
- Lawyer sees their own info become a website in front of their eyes → instant emotional buy-in

---

## Business Model

| | |
|---|---|
| **Setup fee** | One-time, covers meeting + generation + launch |
| **Monthly retainer** | Hosting + maintenance included up to ~1hr/month of changes |
| **Add-ons** | New features (booking, payments, extra pages) — one-time or tier bump |
| **Overage** | Beyond included hours → billed separately |

### Pricing Philosophy
Value-based by profession. A lawyer's new client = ~15,000 NIS → setup fee of 5,000–8,000 NIS + ~400–600 NIS/month is an easy ROI sell.

### Suggested Tiers
| Tier | Price/mo | Includes |
|---|---|---|
| Basic | ~50–80 NIS equiv. | Subdomain + 30min/month changes + email support |
| Pro | ~80–120 NIS equiv. | Custom domain + 1hr/month + priority |
| Growth | ~150–200 NIS equiv. | Everything + add-on features included |

### Sales Differentiator vs. Fiverr
- Ongoing relationship, not a one-time delivery
- We know their business (we did the meeting)
- Changes happen in hours, not days
- They never have to think about it again

### Guarantee (to define before pilot)
- Option: first 30 days free — not satisfied, no charge
- Option: site live within X days or setup fee waived

---

## Team
- 3 developers
- AI-assisted coding (Claude Code)

---

## Pilot Plan

### Design Partner: Lawyer (person already in network)
- Conduct live Q&A demo in their office
- Show generated HTML/CSS site on laptop in real time
- No deployment needed for demo — just browser render
- Goal: validate the wow factor + close first paid client

### What Needs to Be Built for Demo
1. Lawyer-specific Q&A question list ✅ (done — see `/Q&A/`)
2. Mock answers + static demo site ✅ (done — see `/demo/`)
3. Lawyer base prompt for Claude API
4. Operator input form (Next.js) — triggers Claude API → renders HTML in browser
5. HTML/CSS renderer in browser

---

## Q&A Question List
Location: `/Q&A/`
- `english.md` ✅
- `italian.md` ✅
- `hebrew.md` ✅

**23 questions total**, split into:
- Universal (13): identity, contact, experience, tone, photo, testimonials
- Lawyer-specific (8): specialization, education, bar membership, consultation, fees, geography, achievements
- Tone/design (2): colors, one-sentence feeling

---

## Demo Site — Design Decisions
Located at `/demo/index.html` + `/demo/lawyer.png`

- **Stack**: Single HTML/CSS file, no framework — for fast local preview in browser
- **Font**: Rubik (modern, native Hebrew RTL support)
- **Layout**: Split-panel hero — dark navy left (text + CTAs) / photo right
- **Direction**: RTL Hebrew throughout
- **Colors**: Navy `#0f1f3d` + Gold `#b8943f`
- **Photo**: AI-generated lawyer image (`lawyer.png`) — sits at desk, law books behind him
- **Placeholders**: WhatsApp button + email form clearly tagged "בקרוב" (coming soon)
- **Sections**: Nav → Hero → About → Services (3) → Why Us (4 points) → Testimonials (2) → Contact form → Footer
- **Animations**: Intersection Observer fade-in on scroll

The demo was generated from mock Q&A answers in `/demo/mock-answers-lawyer.md`. This file shows exactly the input → output relationship for the Claude prompt.

---

## Generation Architecture (decided)

```
[Profession base prompt]
+
[Q&A answers from operator form]
          ↓
     Claude API
          ↓
  Raw HTML/CSS string
          ↓
  Rendered in <iframe> or saved as .html
```

- No templates. Profession base prompt encodes: tone, section order, trust signals, typical services, RTL/LTR, color guidance.
- Every generated site is unique — same quality floor, different content and structure.
- Operator form: Next.js app. 23 predefined fields, free-text answers, one submit button.
- For the live demo: iframe preview on same page, no deployment needed.

---

## Open Questions (not yet decided)
- [ ] Exact guarantee wording for sales pitch
- [ ] Maintenance request tracking tool (shared email vs. ticket system)
- [ ] Billing/invoicing system for monthly retainers
- [ ] How updates are requested by the client (email? WhatsApp? portal?)
- [ ] What happens when a client wants to cancel — do they keep the site?
- [ ] Profession expansion roadmap beyond lawyers (doctors next?)
- [ ] Platform name / branding
- [ ] Where to scaffold the Next.js operator app (inside `/generator`?)

---

## Next Immediate Steps
1. Write the lawyer base prompt for Claude API (system prompt that encodes lawyer site structure)
2. Scaffold Next.js operator app in `/generator`
3. Build operator Q&A form → API route → Claude call → iframe preview
4. Book the demo meeting with the lawyer contact
