# Customer Website — Business Control Integration Contract

This document governs changes on `feature/expanded-tinacms-business-control`. It is a design and safety contract, not authorization to alter the production deployment.

## Keep the existing customer experience intact

The existing HTML/CSS/JavaScript SPA, branding, service catalogue presentation, cart, address flow, booking screens, customer authentication, and payment UX are protected. New admin controls must not require a customer redesign or an old Firebase connection.

## System boundaries

- TinaCloud manages editorial page content only: hero/banner copy, page sections, FAQs, About/contact/policy copy, SEO, and media metadata.
- Supabase remains the operational source of truth for customer accounts, addresses, service catalogue, prices, packages, add-ons, coupons, bookings, partners, and financial records.
- Server API routes own trusted pricing, booking creation/finalization, gateway verification, refund initiation, and privileged writes.
- Browser code may use only the Supabase publishable/anon key and must be constrained by RLS.

## Existing risks requiring remediation before enabling live admin writes

1. `js/overrides.js` and its public deploy copy currently read a browser-local `bpe_admin_catalog` key. This is not a secure cross-user publishing channel. Replace it only after the Supabase catalogue API and rollout/rollback path are ready.
2. Catalogue data is duplicated between `js/data.js`, `public/js/data.js`, and `api/pricing-catalog.js`. Define one canonical operational catalogue in Supabase; use a generated/read-only customer projection and server-side quote calculation. Avoid manual parallel price lists.
3. Browser code currently inserts booking records directly into Supabase. Move the authoritative booking/payment transition into a server-side transactional operation; preserve a safe migration/compatibility path for existing customer bookings.
4. Payment order creation and verification need persisted order-to-booking/customer/amount linkage, idempotency, server-side provider verification, and atomic booking finalization.
5. Existing SQL migrations do not provide a complete verified schema for the booking model. Do not apply new migrations until the live database schema and RLS are exported and reconciled.
6. The partner dispatch migration conflicts with the earlier `notify_requests` table definition and with the Prisma `Partner` model. Resolve the canonical schema before applying or enabling dispatch.
7. Verify Vite build behavior and Vercel routing for both root files and the duplicated `public/` assets before adding Tina build tooling.

## Required customer-safe contracts

- Quote endpoint accepts only service/package/add-on identifiers and quantities; all prices and totals are calculated on the server.
- Booking endpoint validates authenticated user, serviceability, address ownership, availability, quote expiry/version, and idempotency key.
- Payment verification checks provider order ID, booking ID, customer ownership, expected amount, INR currency, successful provider state, and duplicate callbacks.
- Booking finalization, payment record creation, and dispatch trigger must be atomic or use an idempotent outbox/event pattern.
- A booking retains the exact price/tax/discount/fee snapshot accepted at checkout.
- Existing bookings never reprice when an admin edits the catalogue.
- Customer RLS permits users to read/update only their own permitted records.
- Service catalogue reads may be public only for active, published, customer-safe fields; privileged fields remain server-side.

## Tina content delivery

Keep Tina content files versioned in Git. Deliver content to the existing SPA through a narrowly scoped content adapter (build-time generated JSON or a public read-only Tina content query). Never let Tina content override server-side catalogue prices, checkout totals, payment status, or booking state.

## Release gate

All edits and tests stay on `feature/expanded-tinacms-business-control`. Production merge/deploy, live database migration, and live payment configuration changes require a separate explicit owner approval.
