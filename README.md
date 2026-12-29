# projectsixxx-next

House site for [projectsixxx.com](https://projectsixxx.com). App Router. Journal shelves live at `/journal` and `/overmind/journal`. Deploy this repo on Vercel. Do not commit secrets or `.env` files.

## Founder desk

Role-gated consoles under `/admin`. Wrong role is a public 404 (`notFound()`), not a 403.

| Path | Who |
| --- | --- |
| `/admin/journal` | Founder + Blog Admin |
| `/admin/homepage` | Founder + Blog Admin |
| `/admin/shop` | Founder + Shop Admin |
| `/admin/gallery` | Founder |
| `/admin/library` | Founder |
| `/admin/house` | Founder |
| `/admin/submissions` | Founder |

- Journal: create / edit / publish. Status `draft` or `published`. House and Overmind lanes. Public routes stay published-only.
- House: list emails and roles. Grant or revoke `blog_admin` and `shop_admin`. Founder is never self-serve — only `FOUNDER_EMAILS`.
- Gallery: artists, works, media URLs, homepage feature flags.
- Homepage: quote / excerpt / literature slots.
- Shop: affiliate product CRUD. Public outbound keeps `rel="sponsored nofollow"`.
- Library: titles, sample paragraphs, homepage feature flags.
- Submissions: incoming work from public `/submit`. Review only; listing stays a house decision.

Seed MDX and config stay in the tree. Desk writes overlay that store and win on the same slug.

## Vercel environment names

Set these in the Vercel project. Values stay in the dashboard. This list is names only — never invent live values in git.

### Auth (required for `/admin`)

Set these on the Vercel project for Production (and Preview if you sign in there). Values stay in the dashboard.

House login is self-managed credentials only: username or email + password on `/signin`. `/login` permanently redirects to `/signin`. First signup is a Member. Founder is seeded only through `FOUNDER_EMAILS` (case-insensitive). There is no role switcher and no self-serve Founder.

| Name | Why |
| --- | --- |
| `AUTH_SECRET` | Auth.js session signing. Generate with `openssl rand -base64 32`. `NEXTAUTH_SECRET` is also read. |
| `AUTH_URL` | Production: `https://projectsixxx.com`. Preview: leave unset so Auth.js uses the preview host. |
| `AUTH_TRUST_HOST` | `true` on Vercel. The app also sets `trustHost: true`. |
| `FOUNDER_EMAILS` | Comma-separated allowlist, case-insensitive. Include `hornsandhalos619@gmail.com`. After sign-in, that address lands as Founder on `/account`. |

Production also needs a durable house-accounts store (passwords are bcrypt-hashed; never commit them):

| Name | Why |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Preferred store. Apply `supabase/migrations/0002_house_accounts.sql`. |
| `SUPABASE_SERVICE_ROLE_KEY` | Server reads and writes `house_accounts`. |
| `DATABASE_URL` or `POSTGRES_URL` | Fallback store (Neon / Vercel Postgres). Creates `house_accounts` if needed. |

After changing `FOUNDER_EMAILS`, sign out and sign in again so the session re-seeds Founder.

### Unused / later auth names

| Name | Why |
| --- | --- |
| `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` | Optional leftovers (`GOOGLE_CLIENT_*` aliases too). Not required. Google is not a sign-in option. |
| `AUTH_TWITTER_ID` / `AUTH_TWITTER_SECRET` | Future X OAuth follow-up. Not wired in this PR. |
| `AUTH_DEMO` / `AUTH_DEMO_PASSWORD` | Retired shared-password emergency path. Do not set. |

### Live-edit store (preferred)

| Name | Why |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Anon key (documented; server prefers service role) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server writes. Never expose in HTML or client bundles. |

Apply `supabase/migrations/0001_house_cms.sql`, `supabase/migrations/0002_house_accounts.sql`, `supabase/migrations/0004_house_leads.sql`, `supabase/migrations/0005_work_submissions.sql`, and `supabase/migrations/0006_local_artists.sql` in the Supabase SQL editor. Then optional seed:

```bash
npx tsx scripts/seed-cms.ts
```

Seed copies existing MDX/config into empty tables. It does not delete files.

### Journal fallbacks (first match after Supabase)

1. `DATABASE_URL` or `POSTGRES_URL` — Neon / Vercel Postgres
2. `BLOB_READ_WRITE_TOKEN` — Vercel Blob JSON under `journal-cms/` and optional media uploads
3. `GITHUB_TOKEN` — GitHub Contents API writes MDX into `content/` on `GITHUB_BRANCH` (default `main`). Optional `GITHUB_REPO`

Local `next dev` without those vars writes gitignored files under `data/`. That path is for a laptop only.

### Optional site settings

| Name | Why |
| --- | --- |
| `HORNS_AND_HALOS_URL` | External portal CTA |
| `SHOPIFY_URL` | Customer-facing storefront. Default `https://hornsandhalos.projectsixxx.com`. A value on the retired myshopify host is rewritten onto that origin. |
| `SPREADSHOP_URL` | Paused lane |
| `SHOPIFY_ADMIN_ACCESS_TOKEN` | Saves Join the House and other list forms as Shopify customers (`write_customers`, `read_customers`). No charge on the current plan. Leave unset to use Supabase, Postgres, or Blob. |
| `SHOPIFY_SHOP` | Admin API host for the token above. That token still belongs to `hornshalosshop.myshopify.com`. When unset, lead writes keep using that host. Do not point the old token at `08d5pq-je.myshopify.com`. |
| `LEADS_ENDPOINT` | Optional ESP forwarder. Used when the Shopify token is unset. |
| `NEXT_PUBLIC_SHOW_FEATURED_ROSTER` | Homepage featured roster. Default off. Set `true` only after named collaborators approve. Each roster entry also needs `published: true`. |

### Local Artists Gallery (`/gallery/local`)

Public lanes for real local artists and custom art. The seed lists in `lib/local-artists.ts` start empty on purpose. Do not invent names, pieces, prices, or testimonials.

To add a real approved artist:

1. Copy the EXAMPLE comment in `lib/local-artists.ts`.
2. Fill only facts the artist approved. Set `lane: "local"` or `lane: "custom"`.
3. Set `published: true` only after they approve public listing.
4. Optional durable store: apply `supabase/migrations/0006_local_artists.sql`, then insert a `local_artists` row (`published = true`) and `local_artist_works` rows. Leave `price_note` empty unless the price is real.

Until an entry is published, `/gallery/local` shows **Now Accepting Local Artists** and **Now Accepting Custom Art**, both pointing at `/submit`.

### Services (`/services`)

Public lineup for AI, automation, design, and digital work, starting at $15. Inquire at `6@projectsixxx.com` or `/schedule`. Small jobs are payable via Venmo business profile on delivery. No invented testimonials or case studies.

### Work submissions (`/submit`)

Public form at `/submit`. No new env vars. Notes persist in the first configured store:

1. Supabase — apply `supabase/migrations/0005_work_submissions.sql`. Uses existing `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` (anon key also works for insert-only).
2. `DATABASE_URL` or `POSTGRES_URL` — creates `work_submissions` if needed.
3. `BLOB_READ_WRITE_TOKEN` — private JSON under `work-submissions/`.
4. Local `next dev` writes gitignored `data/work-submissions.json`.

On Vercel with none of those stores, the API returns 503 and the form says the house cannot keep the note. Founder reviews kept notes at `/admin/submissions`. Brand contact: `Hornsandhalos619@gmail.com`.

## Local

```bash
cp .env.example .env.local
# set AUTH_SECRET and FOUNDER_EMAILS
# laptop house keys persist in gitignored data/house-accounts.json
npm install
npm run dev
```

Create a house key at `/signin` (username + email + password). Use a `FOUNDER_EMAILS` address to land as Founder on `/account`, then open `/admin`.

```bash
npm test
npm run build
```

## Free tool for AI-agent websites

**[AI Agent File Fault Checker](https://apify.com/hornsandhalos/ai-agent-file-checker)** finds faults in the files a website publishes for AI agents. It checks ARD manifests, auth.md, Agent Skills indexes and SHA-256 checksums, DNS-AID records, and RFC 9727 API catalogs. It also flags machine-file addresses that return HTML and files that disagree, with a suggested fix for each finding.

It is free to run on Apify. Runs count toward the platform usage included in your own Apify plan.

Found this useful? [Leave a tip for Project Sixxx](https://buy.stripe.com/3cIcN695u5ft5d4a0L0RG01).
