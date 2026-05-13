## Problem Statement

Private professionals (lawyers, surgeons, accountants) need a credible online presence but lack the time, technical knowledge, or budget to build and maintain a quality website. Existing solutions (Wix, Fiverr, agencies) require the professional to drive the process — writing copy, choosing layouts, managing hosting — and deliver a one-time product with no ongoing relationship. When something needs to change, the professional is stuck waiting or starts over.

## Solution

Praxis is an operator-run platform that turns a 1-on-1 Q&A meeting with a professional into a live, hosted website in minutes. The operator fills a structured intake form during the meeting; Claude generates a complete, profession-specific HTML/CSS site; the operator previews and publishes it to a live subdomain (`clientname.praxis.co`). Clients get a private management URL where they can request changes via an AI-powered chat. Small changes (text, contact info, photos) are applied automatically. Large changes (new features, integrations) are routed to the team for review. The professional never has to think about their website again.

## User Stories

### Operator (internal team)

1. As an operator, I want to select a profession from a visual picker, so that the correct Q&A form and Claude base prompt are loaded automatically.
2. As an operator, I want to fill in a client's Q&A answers in a single form during a live meeting, so that I can capture everything in one session without switching tools.
3. As an operator, I want to submit the form and watch the website stream into a preview in real time, so that I can see what the client will receive before publishing.
4. As an operator, I want to regenerate the site if the first output is not right, without losing the answers I typed.
5. As an operator, I want to review the full site in a sandboxed preview before it goes live, so that I catch any issues before the client sees it.
6. As an operator, I want to hit a single Publish button to make the site live at `clientname.praxis.co`, so that deployment requires no technical steps.
7. As an operator, I want the client to automatically receive an email with their site URL and management link upon publish, so that I do not have to send it manually.
8. As an operator, I want to see a dashboard listing all clients with their site status, last change date, and monthly price, so that I have a full picture of the business at a glance.
9. As an operator, I want to suspend a client's site (returns 503) or cancel it (returns 404) directly from the dashboard, so that I can act on non-payment or cancellation immediately.
10. As an operator, I want to edit a client's monthly price directly from the dashboard, so that I can update pricing without a developer.
11. As an operator, I want to resend a client's management link from the dashboard, so that I can help a client who lost their access link.
12. As an operator, I want to view the full version history of any client's site with timestamps and change summaries, so that I can audit every change ever made.
13. As an operator, I want to restore a previous version of a client's site from the version history, so that I can roll back a bad change instantly.
14. As an operator, I want to add a new profession via an admin UI without touching code, so that the platform can expand without a deployment.
15. As an operator, I want to write and edit the Claude base prompt for each profession in the admin UI, so that I control the tone and structure of generated sites.
16. As an operator, I want to define the Q&A questions for each profession in the admin UI, so that new professions are fully configurable.
17. As an operator, I want to receive an email notification when a large change request is submitted by any client, so that I never miss a request that needs my attention.

### Client (the professional)

18. As a client, I want to receive an email with my live site URL immediately after the operator publishes it, so that I can share it the same day.
19. As a client, I want a private management URL that I can bookmark to access my site controls, so that I never need to remember a password.
20. As a client, I want to receive a magic link by email if I lose my management URL, so that I can regain access without contacting the team.
21. As a client, I want to see a preview of my live site when I visit my management URL, so that I always know what my site looks like.
22. As a client, I want to open a chat on my management page to request changes to my site, so that I have a single place to ask for updates.
23. As a client, I want the chat to ask me follow-up questions until my change request is fully understood, so that the team or AI executes it correctly the first time.
24. As a client, I want small changes (phone number, text, address) to be applied to my site automatically without waiting, so that urgent updates are live quickly.
25. As a client, I want to be notified when a change has been applied to my site, so that I can verify it without checking manually.
26. As a client, I want large change requests (new features, integrations) to be acknowledged and routed to the team, so that I know my request was received.
27. As a client, I want my site to support two languages with a toggle on the page, so that I can serve both Hebrew and English-speaking clients from one URL.
28. As a client, I want my site to be live at a subdomain I can share immediately, so that there is zero delay between purchase and having a web presence.
29. As a client, I want the option to move to a custom domain later, so that my brand is not tied to the platform's domain forever.

### Visitor (the professional's potential client)

30. As a visitor, I want to land on a professional, fast-loading site that clearly communicates the professional's expertise, so that I can decide quickly whether to contact them.
31. As a visitor, I want to see the professional's specializations, experience, and contact info without scrolling through irrelevant content, so that I can find what I need in seconds.
32. As a visitor, I want to find a clear call-to-action (WhatsApp, phone, contact form) above the fold, so that I can reach the professional without hunting for contact details.
33. As a visitor, I want to read genuine testimonials from past clients, so that I feel confident enough to make contact.
34. As a visitor on a bilingual site, I want to switch the site language with one click, so that I can read in the language I am most comfortable with.

## Implementation Decisions

### Architecture
- Single Next.js 14 (App Router) application hosted on Vercel
- Wildcard subdomain routing handled by Next.js middleware: reads subdomain from Host header, fetches HTML from Supabase, returns raw HTML response
- Custom domain support added per client via Vercel project settings with no architecture change needed
- No per-client repos or deployments; all client sites are database records served dynamically

### Database (Supabase + Postgres)
Four tables:
- `professions`: id, name, base_prompt, qa_questions (JSONB), languages, created_at
- `clients`: id, name, profession_id, subdomain, email, status (active/suspended/cancelled), price, token (UUID), languages (text[]), answers (JSONB), created_at
- `sites`: id, client_id, html (text), published_at
- `versions`: id, client_id, html (text), changed_at, change_summary

### Core Modules (deep, independently testable)
- **PromptBuilder**: pure function — takes profession base prompt + Q&A answers + target languages and returns an assembled Claude prompt string. No side effects.
- **GenerationEngine**: takes a prompt config, calls Claude API with streaming, returns a ReadableStream of HTML chunks. Accepts a Claude client as a dependency for testing.
- **HtmlPatcher**: takes current HTML + change description, calls Claude, returns updated HTML string. Accepts a Claude client as a dependency for testing.
- **ChangeClassifier**: pure function — takes a change description string and returns "small" or "large" based on predefined keyword/category rules.
- **SiteStore**: wraps all Supabase operations for the sites and versions tables. Interface: saveSite, getSite, addVersion, getVersions, restoreVersion.
- **ClientStore**: wraps all Supabase operations for the clients table. Interface: createClient, getBySubdomain, getByToken, getByEmail, updateStatus, updatePrice.
- **ProfessionStore**: wraps all Supabase operations for the professions table. Interface: list, get, create, update.
- **IssueReporter**: wraps GitHub API, creates issues with small-change or admin-review label. Accepts GitHub client as a dependency.
- **Notifier**: wraps Resend — three email types: site-live (to client), admin-alert (to team), magic-link (to client). Accepts Resend client as a dependency.

### Generation Flow
1. Operator selects profession — ProfessionStore loads base prompt and questions
2. Operator fills answers and selects languages
3. Submit triggers POST /api/generate — PromptBuilder assembles prompt, GenerationEngine streams response
4. Client-side: streamed HTML rendered into iframe srcdoc in real time
5. Operator hits Publish via POST /api/publish: creates client record, saves site HTML, adds initial version, sends site-live email, returns live URL

### Change Request Flow
- Chat widget powered by Claude API with a system prompt that grills the client until the change is fully understood, then outputs structured JSON with type, description, and field hint
- POST /api/change-request receives classified change
- Small change: HtmlPatcher patches the current HTML, SiteStore saves the new version, IssueReporter creates a small-change issue as an audit record, client is notified
- Large change: IssueReporter creates an admin-review issue, Notifier sends admin alert email, client receives acknowledgement message

### Widget Injection
- Generated HTML includes a PRAXIS_WIDGET comment placeholder
- Subdomain middleware strips the comment before serving (public visitors see nothing)
- The /manage/[token] page injects the ChangeRequestChat React component in place of the comment

### Email (Resend)
- Site-live email: client name, site URL, management URL
- Admin alert email: client name, change description, GitHub issue link
- Magic link email: link to /manage/[token]

### AI Model
- Claude claude-sonnet-4-6 for all Claude API calls: generation, HTML patching, change request chat

## Testing Decisions

A good test verifies observable external behavior, not internal implementation. Tests call the module's public interface with real or realistic inputs and assert on outputs — never on which internal functions were called.

### Modules to test

- **PromptBuilder** — unit tests: given various profession configs and answer sets, assert the output string contains expected sections, language instructions, and RTL/LTR directives.
- **ChangeClassifier** — unit tests: given a variety of change descriptions (phone number update, add booking system, change address, new page), assert correct classification as small or large.
- **HtmlPatcher** — unit tests with a mocked Claude client: assert that the module sends the current HTML and change description to Claude and returns the patched string it receives back.
- **SiteStore** — integration tests against a Supabase test project: assert that save/get/version/restore operations produce the correct DB state.
- **ClientStore** — integration tests: assert correct creation, lookup by token/email/subdomain, and status updates.
- **IssueReporter** — unit tests with mocked GitHub client: assert correct label, title, and body are passed when creating small vs large issues.
- **Notifier** — unit tests with mocked Resend client: assert correct recipient, subject, and template variables for each email type.
- **SubdomainRouter (middleware)** — unit tests with mock requests: assert that a request with a known subdomain returns the stored HTML; a suspended client returns 503; a cancelled client returns 404.

## Out of Scope

- Client self-service site creation (operator-run only for v1)
- Automated billing or Stripe subscriptions (manual price field only)
- Native mobile app
- CMS or rich text editor for clients to edit their own site directly
- Analytics or traffic reporting per client site
- Custom booking system (Calendly embed is sufficient)
- Email marketing or newsletter features
- Multi-operator or team roles beyond admin vs demo mode
- White-label reselling

## Further Notes

- **Professions at launch:** Lawyer (Q&A exists in 3 languages), Surgeon (Q&A to be written — same structure, same 3 languages: Hebrew, English, Italian)
- **Bilingual sites:** Claude generates both language variants in the same HTML file. A small JS snippet toggles visibility of language-specific elements. Language toggle appears in the nav.
- **Version history is the rollback mechanism** — no Git per client. All versions stored in Supabase with timestamps and change summaries.
- **Q&A answers are stored** in clients.answers (JSONB) so a site can be fully regenerated from the original intake data if needed.
- **Platform name:** Praxis. Domain TBD (target: praxis.co).
