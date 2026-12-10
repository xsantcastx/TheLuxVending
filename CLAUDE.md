# CLAUDE.md

## Project
- Name: TheLuxVending (theluxvending.com)
- Client / owner: TheLuxVending, Florida. Contact on the site goes to diego@theluxvending.com.
- What it does: a one-page site for business owners. TheLuxVending places ATMs, claw machines, vending machines and pool tables for free, services them, and pays the business a monthly share. The page collects leads through a contact form.
- Status: live

## Stack
- Frontend: Angular 20, standalone components and signals. Prerendered to static HTML (`outputMode: static`); routes `/`, `/privacy`, `/terms`.
- Backend: one Vercel function, `api/submitContactForm.ts`, which sends leads through Brevo's API. `api/package.json` has `{"type":"module"}` so Vercel loads it as ESM; keep it.
- Hosting: Vercel, project `theluxvending` (team xsantcastxs-projects). Connected to GitHub `xsantcastx/TheLuxVending`: a push to `main` deploys to production.
- Domain and DNS: GoDaddy. Email is Microsoft 365 through GoDaddy.
- Other: house style kit 1.2.0 (`public/kit/`, `src/styles/`), three.js r128 and Motion 15 from cdnjs. No npm UI libraries.
- Production env vars (Vercel): `BREVO_API_KEY`, `EMAIL_FROM`, `EMAIL_TO`.

## Commands
- Install: `npm ci`
- Dev server: `npm start`
- Build: `npm run build`
- Test: `npm run test:ci` (Karma, Chrome headless)
- Lint: none set up
- Deploy: push to `main` (Vercel builds it). `npm run deploy` (`vercel --prod`) also works.

## Structure
- `src/app/pages/home`: the one page; sets its SEO and structured data.
- `src/app/pages/legal`: privacy and terms, picked by route data `page`.
- `src/app/components/*`: page sections (hero with the 3D stage, how it works, machines, earnings calculator, contact, FAQ, header, footer).
- `src/app/locations.ts`: `AREA` and `BUSINESS`, the client's facts. Leave a fact undefined until the client confirms it; pages show "to confirm".
- `src/app/seo.ts`: `setSeo()` sets title, description, canonical, Open Graph and Twitter tags, and JSON-LD.
- `src/app/components/faq/faq.component.ts`: `FAQS` feeds both the FAQ section and the FAQPage structured data.
- `public/kit/stage.js`: the scroll-driven 3D stage (house style kit). `public/kit/models/lux-machines.js`: the four-shop model and its hotspot reactions.
- `public/assets/brand/`: crown logo, icons, `share.png` (1200x630 share image).
- `public/robots.txt`, `public/sitemap.xml`: update the sitemap when a page is added.
- `vercel.json`: rewrites, cache headers, and redirects (www and vercel.app to theluxvending.com, old `/stamford` and `/miami` to `/`).

## Conventions
- UI follows the house style kit, version 1.2.0. Brand colour: #047857 (dark theme #34d399).
- Copy is plain and short. Earnings are always "estimated", never promised.
- Commits: one-line summary, then bullet points of what changed and why.
- Language: code, comments and site copy in English.

## Rules (project-specific; global rules live in ~/.claude/CLAUDE.md)
- Never invent client facts (phone, email, address, legal name). They go in `locations.ts` only when the client confirms them.
- Claw machine copy must follow Florida s. 546.10: game of skill, no "adjustable difficulty", merchandise prizes only (no cash, gift cards, alcohol or tobacco), and only qualifying places (restaurants, stores, hotels, arcades, bowling centers, truck stops, some veterans' clubs).
- Keep the DNS records at GoDaddy: the `google-site-verification` TXT (Search Console), the `brevo-code` TXT and `brevo1`/`brevo2` DKIM CNAMEs, and the Microsoft 365 records. There must be exactly one SPF record.
- A push to `main` is a production deploy: ask first.

## Current focus
- Waiting on the client for phone, email and legal name (`src/app/locations.ts`).
- Google Business Profile: not set up yet (skipped on 2026-12-10). Use the same Google account as Search Console.
- Vercel project avatar still shows the Angular logo; upload `public/assets/brand/lux-icon-512.png` in Settings → Avatar.
- Speed: PageSpeed mobile 68 (SEO/a11y/best practices 100). Its 3.8 s blocking time is mostly software WebGL in the test (creating the context takes 1.2 s there, 10 ms on a real GPU). Raising the lab score would need a still image in the hero until the first interaction.
- Known issues / tech debt: no lint script. `public/kit/stage.js` has two changes not yet in the house style kit (camera hold near chapters, crane move between close views, phone quality: no antialiasing on dense screens, pixel ratio 1.5 and 1024 shadows on phones).

## Decisions log
- 2026-12-10: Contact form sends through Brevo's API instead of Office 365 SMTP, which needed a mailbox password on the server.
- 2026-12-10: Firebase Hosting shut down; the domain points to Vercel (A records 216.150.1.1 and 216.150.16.1, www CNAME to Vercel).
- 2026-12-10: Site serves Florida only; Stamford and Miami pages redirect to the home page.
- 2026-12-10: Privacy and terms are separate prerendered pages. No cookies are set (theme is in localStorage), so no cookie banner.
- 2026-12-10: Florida review: claw copy changed for s. 546.10; breach notice added for s. 501.171; form consent names the contact details given (Florida Telephone Solicitation Act). The Florida Digital Bill of Rights and the Business Opportunity Act do not apply (revenue threshold; no upfront fee). Not legal advice: the client's lawyer should sign off.
- 2026-12-10: 3D stage: the camera rises and pulls back between shop chapters, and shops fade one after the other instead of together, which had made mid-move frames hazy.
- 2026-12-10: SEO: home title targets "Free ATM & Vending Machine Placement in Florida"; structured data uses Organization with areaServed Florida (not LocalBusiness, which needs an address we don't have).
- 2026-12-10: Search Console verified as a domain property by DNS TXT, sitemap submitted. www and vercel.app redirect permanently to theluxvending.com.
- 2026-12-10: SPF is `v=spf1 include:secureserver.net include:spf.brevo.com -all`, so Brevo's mail passes SPF; secureserver.net also covers Microsoft 365.
- 2026-12-10: Vercel Web Analytics (Pro, no cookies) counts page views and a "Lead" event on form send (business type only). Bing Webmaster Tools imported from Search Console; sitemap submitted.
- 2026-12-10: Speed: the 3D stage starts once the page has loaded and the browser is idle, with lighter settings on phones. `/kit/*` is cached for a day like `/assets/*`.
