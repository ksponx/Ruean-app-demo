// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  // LIFF runs entirely client-side inside the LINE in-app browser,
  // so we ship a static SPA (no server-side rendering).
  ssr: false,
  compatibilityDate: '2025-01-01',
  devtools: { enabled: false },

  css: ['~/assets/css/main.css'],

  runtimeConfig: {
    public: {
      // Set NUXT_PUBLIC_LIFF_ID in your .env (see .env.example).
      // Leave empty to run in local "demo mode" without a real LIFF app.
      liffId: ''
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
