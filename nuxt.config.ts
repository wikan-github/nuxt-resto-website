// ============================================================================
// nuxt.config.ts — Nuxt Configuration File
// ============================================================================
// This is the CENTRAL CONFIG for your entire Nuxt app. Nuxt reads this file
// when you run `nuxt dev` or `nuxt build`. It controls global settings.
//
// 📚 LEARNING:
// - This file runs in Node.js (NOT in the browser)
// - Nuxt auto-imports `defineNuxtConfig` so you don't need to import it
// - The `~` alias in Nuxt points to your project root
// ============================================================================

// https://nuxt.com/docs/api/configuration/nuxt-config
// defineNuxtConfig wraps your config in a typed helper.
// It gives you autocomplete and catches typos.
export default defineNuxtConfig({
  // compatibilityDate locks the Nuxt behavior to a specific date.
  // This prevents surprises when you upgrade Nuxt later.
  // 📚 Think of it like a "minimum version guarantee" for API behavior.
  compatibilityDate: '2025-07-15',

  components: [
    {path:'~/components/monkey-forest',pathPrefix:false},
    // everything else: default behavior, but skip monkey-forest to avoid duplicate registrations
    {path:'~/components',pathPrefix:true,ignore:['**/monkey-forest/**']}
  ],

  // css: an array of global stylesheets to load on EVERY page.
  // '~' is a Nuxt alias that means "the project root".
  // So '~/assets/css/theme.css' points to <project-root>/assets/css/theme.css
  css: ['~/assets/css/main.css'],

  // devServer binds to 0.0.0.0 so the site is reachable from BOTH
  // localhost (http://127.0.0.1:3001) AND the LAN IP (http://192.168.111.10:3001),
  // e.g. to preview on a mobile phone on the same network.
  // 0.0.0.0 is the only way to serve multiple addresses with one server.
  devServer: {
    host: '0.0.0.0',
    port: 3001,
  },
  //allow ngrok tunnel
  vite: {
    server: {
      allowedHosts: [
        'crummy-unicycle-alienable.ngrok-free.dev',
        'privileges-producers-libraries-south.trycloudflare.com'
      ],
    },
  },

  // runtimeConfig exposes values to the app via useRuntimeConfig().
  // `public` keys are inlined into the client bundle — safe for a public
  // WhatsApp number, never put secrets here.
  // whatsappPhone mirrors the `restaurant` table (single source of truth
  // lives in SQLite; keep this in sync when the number changes).
  runtimeConfig: {
    public: {
      whatsappPhone: '6281805444270',
    },
  },

  // Enable Nuxt DevTools (a browser panel for debugging your app).
  // Press Ctrl+Shift+D in the browser to open it when dev server is running.
  devtools: { enabled: true },

  // ── app: settings for the client-side (browser) application ──
  app: {

    // head: sets global <head> tags (meta, title, links) for every page.
    // 📚 In HTML, <head> is where you put metadata that is NOT visible
    //    on the page itself (like page title, SEO description, fonts).
    head: {

      // The text shown in the browser tab.
      title: 'Tropical View Ubud — Restaurant',

      // htmlAttrs: sets attributes on the <html> tag.
      // `lang="en"` tells search engines and screen readers the page is English.
      htmlAttrs: { lang: 'en' },

      // meta: an array of <meta> tags for SEO and browser behavior.
      meta: [
        // charset: tells the browser to use UTF-8 encoding (supports all languages).
        { charset: 'utf-8' },

        // viewport: makes the site responsive on mobile devices.
        // width=device-width = the layout width matches the screen width.
        // initial-scale=1.0 = no zoom when the page loads.
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },

        // description: shown in Google search results below your page title.
        { name: 'description', content: 'A unique dining experience amidst the calming natural atmosphere of Ubud. Indonesian and international dishes, specialty coffee, and cocktails.' },
      ],

      // link: an array of <link> tags (favicon, fonts, stylesheets, etc.)
      link: [
        // favicon: the small icon shown in the browser tab.
        { rel: 'icon', type: 'image/png', href: '/favicon.png' },

        // ── Google Fonts loading strategy ──
        // Step 1: preconnect tells the browser "we WILL need resources from
        //         these servers, so start the connection early". This saves ~100ms.
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },

        // Step 2: actually load the font stylesheet.
        // We load 3 font families:
        //   - Cardo: elegant serif font → used for headings (h1, h2, etc.)
        //   - Inter: clean sans-serif → used for body text
        //   - Mulish: friendly sans-serif → used for UI text, buttons, labels
        // 📚 `family=Cardo:ital,wght@0,400;0,700;1,400` means:
        //    load Cardo italic=off, weight 400 and 700, and italic weight 400.
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Cardo:ital,wght@0,400;0,700;1,400&family=Inter:wght@300;400;500;600;700&family=Mulish:wght@300;400;500;600;700&display=swap',
        },
      ],
    },
  },

  // ── i18n: Internationalization (multi-language support) ──
  // 📚 This module enables dual-language support (English + Indonesian).
  //    Translation files are stored in i18n/locales/ directory.
  //    Uses lazy loading — only the active language is downloaded.
  i18n: {
    // locales: array of supported languages with their config
    locales: [
      {
        code: 'en',              // Language code used throughout the app
        name: 'English',         // Display name in language switcher
        file: 'en.json',         // Translation file in i18n/locales/
      },
      {
        code: 'id',              // Indonesian language code
        name: 'Bahasa Indonesia', // Display name in language switcher
        file: 'id.json',         // Translation file in i18n/locales/
      },
    ],
    defaultLocale: 'en',         // Default language (no URL prefix)
    strategy: 'prefix_except_default', // URLs: /menu (EN), /id/menu (ID)
    lazy: true,                  // Lazy-load translations (performance)
    langDir: 'locales/',         // Directory for translation JSON files
    detectBrowserLanguage: {
      useCookie: true,           // Store language preference in cookie
      cookieKey: 'i18n_lang',   // Cookie name for language preference
      redirectOn: 'root',       // Only redirect on first visit (root path)
    },
  },

  // ── routeRules: redirects for renamed routes ──
  // /after-monkey-forest → /monkey-forest (file renamed 2026-10-15).
  // Keeps printed QRs, bookmarks, and indexed URLs working via 301.
  routeRules: {
    '/after-monkey-forest': { redirect: '/monkey-forest' },
    '/id/after-monkey-forest': { redirect: '/id/monkey-forest' },
  },

  modules: ['@nuxtjs/i18n'],
})
