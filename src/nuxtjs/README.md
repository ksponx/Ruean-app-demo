# Ruean — LINE LIFF web app (Nuxt 3)

**เรือน** — the resident-facing Ruean community app, built as a **LINE LIFF** (LINE Front-end Framework) web app with **Nuxt 3**. It runs inside the LINE in-app browser, signs residents in with their LINE identity, and can share/broadcast straight into LINE chats.

## Features

- 🟢 **LINE login** via LIFF (`liff.init` / `liff.getProfile`) — profile name & picture in the header
- 🏠 **Feed** — social posts, pinned/urgent announcements, community bot
- 🛍 **Services** — marketplace (no fee), home services (+5%), municipality bills (1% aggregator), complaints (PDPA)
- 🗳 **Vote** — community elections, one verified vote per household
- 📊 **Report** — monthly summary, with "send to households via LINE" (`liff.sendMessages`)
- 📤 **Share to LINE** on any post (`liff.shareTargetPicker`)
- 🧪 **Demo mode** — runs with a mock profile when no LIFF ID is set, so you can develop outside LINE

## Stack

- **Nuxt 3** (SPA mode — `ssr: false`, since LIFF is client-only)
- **@line/liff** SDK
- Plain CSS design system in `assets/css/main.css` (no UI framework)

## Getting started

> Requires **Node.js 18+**. If Node isn't installed, get it from https://nodejs.org (or `brew install node`).

```bash
cd ruean-liff
npm install
npm run dev          # http://localhost:3000  (runs in demo mode by default)
```

## Connect a real LIFF app

1. Go to the [LINE Developers console](https://developers.line.biz/console/).
2. Create (or open) a **LINE Login** channel → **LIFF** tab → **Add**.
   - **Endpoint URL:** your deployed URL (e.g. `https://ruean.example.com`) — for local testing use an HTTPS tunnel like `ngrok`.
   - **Size:** Full
   - **Scopes:** `profile`, `openid` (add `chat_message.write` if you use `sendMessages`)
3. Copy the **LIFF ID** and set it:

```bash
cp .env.example .env
# then edit .env:
NUXT_PUBLIC_LIFF_ID=1234567890-abcdEFGH
```

4. Restart `npm run dev`. The app now performs a real LINE login. Open it via the LIFF URL (`https://liff.line.me/<LIFF_ID>`) inside LINE, or in a desktop browser.

## Build & deploy

It's a static SPA — build once and host the `.output/public` folder on any static host (Netlify, Vercel, Cloudflare Pages, S3, etc.):

```bash
npm run generate     # outputs to .output/public
```

Point your LIFF **Endpoint URL** at the deployed site. LIFF requires **HTTPS**.

## Project structure

```
ruean-liff/
├─ nuxt.config.ts          # ssr:false, LIFF ID runtime config, fonts
├─ app.vue                 # splash → login gate → main app
├─ layouts/default.vue     # header + scroll body + bottom tab bar
├─ pages/                  # index (feed), services, vote, report
├─ components/             # AppHeader, TabBar, PostCard, LoginScreen, AppToast
├─ composables/
│  ├─ useAuth.ts           # LIFF auth state (+ demo mode)
│  ├─ useLine.ts           # share / sendMessages wrappers
│  ├─ useToast.ts          # lightweight toasts
│  └─ useCommunity.ts      # mock community data (swap for your API)
└─ plugins/liff.client.ts  # initializes the LIFF SDK on startup
```

## Where to plug in a backend

`composables/useCommunity.ts` returns mock data. Replace those with `$fetch`/`useFetch` calls to your API, passing the LINE `userId` (and an ID token from `liff.getIDToken()` for verification). Enforce the tenancy rule server-side: every query scoped to the resident's `community_id`.

---

*Ported from the original HTML prototype. All data is currently mock.*
