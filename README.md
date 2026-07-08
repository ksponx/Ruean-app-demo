# Ruean — Community Living, Connected

**เรือน** — a community-management platform for Thai residential communities (villages & condominiums), organized hierarchically from province → district → sub-district → village/condo.

This repository contains two self-contained, **no-build** prototypes. Open the HTML files directly, or serve the folder with any static server.

## Apps

| App | Path | Audience |
| --- | --- | --- |
| **Resident app** | [`index.html`](index.html) | Residents & community managers (mobile-first) |
| **Ops back-office console** | [`admin/index.html`](admin/index.html) | Company HQ staff (desktop) |

### Resident app (`index.html`)
Mobile-first community app framed in a phone mockup.
- **Onboarding & roles** — Community Manager / Household Owner / Household Member, with tel + OTP and LINE login
- **Feed** — social posts, pinned/urgent announcements, community bot
- **Services** — marketplace (no fee), home services (+5%), municipality bills (1% aggregator), complaints (PDPA)
- **Vote** — community elections, one verified vote per household
- **Report** — monthly summary for managers and households
- **Manage** (managers only) — approvals, community settings, B2B earnings

### Ops back-office console (`admin/index.html`)
Desktop operations console for the company running Ruean — a daily working station for HQ staff.
- **Daily Dashboard** — company KPIs and a "today" action queue
- **Communities** — all tenant communities, with drilldown
- **Manager Applications** — approve/reject manager onboarding
- **Subscriptions & Billing**, **Revenue & Fees**, **Support Tickets**, **Moderation & PDPA**, **Staff & Access**
- **Role switcher** — Super Admin / Operations / Support / Finance, each with a department-scoped sidebar

### Tenancy rule
A community manager can only ever manage **their own** community (locked to one `community_id`). HQ staff see all tenants in the back office, scoped by department role. This is enforced visually throughout the console and would be enforced at the database level (row-level tenant isolation) in a real build.

## Run locally

```bash
python3 -m http.server 4173
# Resident app:   http://localhost:4173/
# Back office:    http://localhost:4173/admin/
```

## Business model
- **B2C** — ฿50 / user / month, or ฿600 / year (2 months free)
- **B2B** — run your own community and earn a revenue share from member subscriptions ("open community" model)

---

*Interactive prototype — all data is mock. Built from a concept sketch.*
