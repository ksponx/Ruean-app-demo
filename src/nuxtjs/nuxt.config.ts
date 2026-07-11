// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  // Nuxt full-stack: Vue SPA client + Nitro server API (server/api/**).
  // SSR is off because the app boots inside the LINE in-app browser (LIFF).
  ssr: false,
  compatibilityDate: '2025-01-01',
  devtools: { enabled: false },

  css: ['~/assets/css/main.css'],

  runtimeConfig: {
    // ----- server-only -----
    jwtSecret: 'dev-secret-change-me-in-production', // NUXT_JWT_SECRET
    lineChannelId: '',                               // NUXT_LINE_CHANNEL_ID (id_token `aud`)
    lineChannelAccessToken: '',                      // NUXT_LINE_CHANNEL_ACCESS_TOKEN (push)
    promptpayId: '0899999999',                       // NUXT_PROMPTPAY_ID (PromptPay receiver)
    demoMode: 'true',                                // NUXT_DEMO_MODE — accept demo logins, mock pushes
    // ----- exposed to client -----
    public: {
      liffId: '',           // NUXT_PUBLIC_LIFF_ID
      demoMode: 'true'      // NUXT_PUBLIC_DEMO_MODE
    }
  },

  app: {
    head: {
      title: 'Ruean — เรือน',
      htmlAttrs: { lang: 'th' },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover, maximum-scale=1' },
        { name: 'theme-color', content: '#1f8a70' }
      ],
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Noto+Sans+Thai:wght@400;500;600;700&display=swap'
        }
      ]
    }
  }
})
