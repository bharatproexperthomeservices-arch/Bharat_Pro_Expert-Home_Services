# TinaCMS setup — Customer Website

## Scope
TinaCMS manages Git-backed editorial content only: homepage hero copy, how-it-works steps, trust highlights, FAQs, and SEO metadata. The existing service catalogue, prices, coupons, cart, booking, customer identity, and payment flows remain outside TinaCMS.

The homepage editorial JSON is consumed by `js/data.js` at build/runtime. Existing catalogue and operational data remain unchanged.

## TinaCloud connection
Create a TinaCloud project connected to this GitHub repository. Configure these environment variables in Vercel and local development:

- `NEXT_PUBLIC_TINA_CLIENT_ID` — TinaCloud project Client ID (public identifier).
- `TINA_TOKEN` — TinaCloud read-only content token (server/build only; never expose it to browser code).

Set the TinaCloud base branch to `main`. Keep edits on the approved feature/editorial branches and review the generated pull request before publishing. Do not commit credentials.

## Local setup
Use Node.js 22 or newer. Run `npm install`, copy the environment variable names into a local `.env` file, then run `npm run dev`. Open `/admin/index.html` on the local site. For a local-only build without TinaCloud credentials, use `npm run build:local`.

The first TinaCMS dev/build run generates `tina/tina-lock.json`; commit that generated file to the feature branch after reviewing it.

## Editorial safety
Never enter service prices, discount values, coupon codes, booking/payment state, customer data, partner KYC, financial records, or secrets into TinaCMS. Prices and transactions remain Supabase/server controlled. Do not alter customer checkout or payment flows as part of editorial updates.
