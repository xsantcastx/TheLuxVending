# TheLuxVending

Landing pages for TheLuxVending: ATM, claw and vending machine placement.

- One page at `/` for Florida. The old `/stamford` and `/miami` addresses redirect to it (`vercel.json`).
- The area and its contact details live in `src/app/locations.ts`. A detail left out shows as "to confirm".
- Leads are emailed with the area in the subject.
- The top of the page is the kit's 3D stage: one chapter per machine. Stage files: `src/styles/stage.css`, `public/kit/stage.js` (unchanged from the kit); the model: `public/kit/models/lux-machines.js`. three.js r128 loads from a CDN after the page starts; without it the copy still reads.

- Angular 20, standalone components, prerendered to static HTML (`outputMode: "static"`).
- UI follows the house style kit, version 1.2.0. Brand colour: emerald `#047857` (dark theme `#34d399`).
- Logo: a crown with a coin slot, in `public/assets/brand/` (mark, white mark, app icon, horizontal and stacked lockups, favicon and touch icon). The lockups set their words in Urbanist, so they need that font installed outside the site.
  Tokens and parts live in `src/styles/`; interactions in `public/kit/kit.js` (uses Motion from a CDN when it loads).
- Hosted on Vercel. The contact form posts to a Vercel Function at `api/submitContactForm.ts`, which emails each lead.

## Commands

```bash
npm start            # dev server on http://localhost:4200 (the form API is not served here)
npm run build        # static build into dist/vending-landing/browser
npm run test:ci      # unit tests, headless Chrome
npx vercel dev       # site + /api function together, locally
```

## Deploying (Vercel)

Vercel builds from `vercel.json`: `npm run build`, output `dist/vending-landing/browser`.
Connect the GitHub repo in Vercel and every push to `main` deploys; pull requests get preview URLs.

Environment variables (Vercel → Project → Settings → Environment Variables):

| Name | What |
|---|---|
| `BREVO_API_KEY` | Brevo → SMTP & API → API keys. Lead emails are sent through Brevo's API |
| `EMAIL_FROM` | Sender address on theluxvending.com (the domain is authenticated in Brevo) |
| `EMAIL_TO` | Where new leads are sent (several allowed, comma-separated) |

Without them the form returns an error and the visitor is asked to call instead.

## History

Until December 2026 the site ran on Firebase Hosting with a Cloud Function that also saved leads to Firestore.
That setup (`firebase.json`, `functions/`, the Firebase GitHub workflows) was removed in the move to Vercel; see git history.
