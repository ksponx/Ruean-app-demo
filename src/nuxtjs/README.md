# Ruean — LINE LIFF condo app (Nuxt 3 full-stack)

**เรือน** — a resident-services app for Thai condominiums, delivered inside LINE. Residents use a LIFF web app for their unit; the juristic office (นิติบุคคล) administers the whole building through the same app with staff permissions. Built to the [application spec](../ruean-app-spec.md) (v0.2).

This is a **full-stack Nuxt 3 app**: a Vue SPA client (LIFF) + a Nitro server API. It ships with an in-memory, seeded data store that mirrors the SQL schema, so it runs end-to-end in **demo mode** with no database and no LINE channel.

## Features (spec §6)

- **My Home** — unit dashboard (unpaid total, pending parcels, open tickets, announcements), profile, household members + invite codes.
- **Maintenance** — residents create tickets (title/detail/photos/location), track status, confirm & rate; staff triage, assign contractors, progress and close; `done + resident-paid` auto-issues a bill.
- **Parcels** — staff log arrivals (→ push to the unit) and hand over to a chosen member; residents see pending/received.
- **Billing & Payment** — staff issue bills (batch common-fee by `area_sqm × rate`, or single); residents pay by **PromptPay QR** (real EMVCo payload) or bank slip; staff verify/reject; overdue job.
- **Roles** — unit scope (`owner`/`tenant`/`member`) and project scope (`admin`/`staff`); every resident query is filtered by their active units, every staff query by project.
- **Notifications** — LINE Messaging API pushes (logged in demo), with an audit `notification_log`.

## Run in demo mode

> Requires **Node 18+**. No database or LINE setup needed.

```bash
npm install
npm run dev          # http://localhost:3000
```

You'll land on a **persona picker** — sign in as:
- **คุณพลอย** (owner, 25/302) — bills, parcels, maintenance
- **คุณบีม** (member, 25/302) — shared unit view
- **คุณอนันต์ / คุณนิด** (juristic staff) — the whole admin console
- **ผู้ใช้ใหม่** — the claim-a-unit onboarding flow (then approve them as staff)

## Architecture

```
Nuxt 3 (ssr: false)
├─ Client SPA (LIFF)            components/, pages/, composables/, plugins/liff.client.ts
└─ Nitro server API             server/api/**   (REST, spec §8)
      ├─ auth      LINE id_token verify → session JWT       server/utils/auth.ts
      ├─ store     in-memory, seeded, = schema.sql          server/utils/store.ts
      ├─ notify    Messaging API push (+ log)               server/utils/notify.ts
      ├─ promptpay EMVCo QR payload                         server/utils/promptpay.ts
      └─ jobs      overdue sweep                            server/plugins/overdue.ts
```

Data model & production DDL: [`server/db/schema.sql`](server/db/schema.sql). Domain types shared by client and server: [`types/domain.ts`](types/domain.ts).

## Going to production

1. **LINE** — create a LINE Login channel + LIFF app; set `NUXT_PUBLIC_LIFF_ID`, `NUXT_LINE_CHANNEL_ID`. Create a Messaging API channel; set `NUXT_LINE_CHANNEL_ACCESS_TOKEN`. Set `NUXT_DEMO_MODE=false` and a strong `NUXT_JWT_SECRET`. (See `.env.example`.)
2. **Database** — apply `server/db/schema.sql` to PostgreSQL and replace the arrays in `server/utils/store.ts` with real queries (the function signatures are the seams).
3. **Storage** — implement `POST /uploads` with presigned URLs (ticket photos, slips).
4. **Build** — this needs the server at runtime, so build with Nitro (do **not** use `nuxt generate`, which is static-only):
   ```bash
   npm run build        # → .output/  (node server: node .output/server/index.mjs)
   ```
   Deploy to any Node host or a Nitro preset (Netlify/Vercel/Cloudflare auto-detected).

## Assumptions (spec §11 open questions)

Single project (schema supports multi) · flat common-fee via `area_sqm × rate` · manual slip verification (no bank auto-match) · contractors as phone-contact records · staff-select parcel handover · facility booking left as future.

---

*Ported from the concept prototype. All data is mock in demo mode.*
