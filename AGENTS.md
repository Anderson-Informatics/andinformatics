# Project conventions

## Architecture
- Nuxt 4 and Vue with TypeScript. The marketing page is in `app/app.vue`; shared slide-in dialog and contact behavior live in `app/components/`.
- Static generation only. `netlify/functions/contact.ts` is a separate native Netlify Function at `/api/contact`; it is not a Nuxt server route. Deploy `.output/public` and the native function directory configured in `netlify.toml`.
- Fonts are bundled locally through Fontsource. `scripts/postbuild.mjs` generates hash-based script CSP headers, robots/sitemap behavior, and font license notices.
- The finalized header wordmark uses Manrope on both lines. A max-content grid sizes the lower line to Anderson; flex spacing distributes the INFORMATICS letters evenly without a trailing letter-spacing gap. The name has a small negative optical offset so the A sits slightly left of the I. Previous typography-study query parameters no longer change the design.
- Never publish the source RFP, personal contact information, rates, or secrets. The recipient address belongs only in function-scoped environment configuration. Source packet and original raster logo are ignored by Git; only selected public brand assets are published.

## Local commands
- Use Node 24. `npm ci` installs dependencies and prepares Nuxt types.
- `npm run dev -- --port 4317` starts the development app. Port 3000 may already be used by another local service.
- `npm run generate` creates static output and headers. `npm run preview` serves it at port 4173, without Netlify Functions or Netlify header/routing enforcement.
- Run `npm run lint`, `npm run typecheck`, `npm run generate`, and `npm run test:unit` for source and artifact checks.
- Run `npx playwright install chromium` once, then `npm run test:e2e`. This generates the static site and starts temporary development/static servers on ports 4317/4318. Do not run generation concurrently with a development server using the same Nuxt build directory.
- Browser tests mock Turnstile and the contact endpoint; unit tests mock all provider requests. Tests must never send real email. Browser coverage includes desktop/mobile accessibility scans, keyboard focus, reduced motion, validation/failure/success, 320px layout, and hydration under generated CSP.
- `npm run preview` alone does not provide a working contact backend. Missing verification keys intentionally disable submission.

## Environment and launch
- `.env.example` contains placeholders only. `NUXT_PUBLIC_TURNSTILE_SITE_KEY` is public and compiled at build time; all mail settings and the verification secret stay in the function environment. Never pass mail settings into Nuxt public runtime configuration.
- `SITE_URL` is the production HTTPS origin. Without it, output is marked noindex. Netlify non-production contexts are also noindex and the contact function refuses to send, regardless of inherited mail secrets.
- `CONTACT_ALLOWED_ORIGINS` is a comma-separated list of exact origins with no trailing slash. The verified Turnstile hostname must match the request origin; its action must be `contact`.
- `CONTACT_ENABLED=true` is required to activate dispatch, after account/DNS verification and owner approval. Select Mailgun region `US`, `EU`, or `AU` to match the verified domain; use a fixed sender in that domain and the visitor address as Reply-To only.
- Netlify native rate limiting is eventually enforced and needs a real preview/production platform check; automated local tests do not establish its live enforcement. Real Turnstile operation, DNS authentication, inbox delivery, and final privacy retention wording also need pre-launch checks.
- Do not change account plans, upload source documents, connect accounts, publish a repository, modify DNS, deploy, or send test emails without explicit owner approval.
