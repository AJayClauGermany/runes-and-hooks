export default defineNuxtConfig({
  compatibilityDate: '2024-12-31',
  future: { compatibilityVersion: 4 },
  builder: 'rspack',
  modules: ['@nuxtjs/tailwindcss'],
  tailwindcss: { cssPath: '@repo/tailwind-config/styles.css', viewer: false },
  // With Rspack, Nuxt 3.21 drops the link to the global styles here without inlining them either.
  features: { inlineStyles: false },
  // The elements bring no CSS of their own, and the maps of day 24 need this.
  css: ['leaflet/dist/leaflet.css'],
  // The elements are built already. Without this, auto-imports find a variable named `h` in React's
  // bundle and import Vue's `h` beside it.
  imports: { transform: { exclude: [/\/packages\/elements-/] } },
  build: { transpile: ['@repo/exercises'] },
  vue: {
    compilerOptions: { isCustomElement: (tag) => /^(react|svelte)-day-/.test(tag) },
  },
  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      bodyAttrs: { 'data-theme': 'cerberus' },
      link: [{ rel: 'icon', href: 'data:,' }],
      title: 'React and Svelte, side by side',
    },
  },
});
