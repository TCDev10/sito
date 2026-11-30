// @ts-check
import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

const SITE_URL = 'https://tcdev.xyz';

/** Locale-prefixed public routes that SSR (not discovered by the sitemap crawl).
 * Album detail pages are omitted until they have photos (thin/empty seed albums).
 * Empty albums also send noindex from the page itself.
 */
const ssrPhotoPages = ['it', 'en'].flatMap((lang) => [
  `${SITE_URL}/${lang}`,
  `${SITE_URL}/${lang}/photos`,
]);

/** @param {string} url */
function stripTrailingSlash(url) {
  if (url.endsWith('/') && url !== `${SITE_URL}/`) {
    return url.slice(0, -1);
  }
  return url;
}

/**
 * Build reciprocal hreflang links aligned with HTML head (it/en + x-default → IT).
 * Avoids @astrojs/sitemap i18n helper, which treats unprefixed `/` as default locale
 * even when prefixDefaultLocale is true.
 */
/** @param {string} canonicalUrl */
function localeAlternates(canonicalUrl) {
  const path = new URL(canonicalUrl).pathname.replace(/\/$/, '') || '/';
  const match = path.match(/^\/(it|en)(\/.*)?$/);
  if (!match) return undefined;
  const rest = match[2] || '';
  const itUrl = `${SITE_URL}/it${rest}`;
  const enUrl = `${SITE_URL}/en${rest}`;
  return [
    { url: itUrl, lang: 'it' },
    { url: enUrl, lang: 'en' },
    { url: itUrl, lang: 'x-default' },
  ];
}

// https://astro.build/config
export default defineConfig({
  site: SITE_URL,
  trailingSlash: 'never',
  // Cloudflare Pages 308s directory indexes (/it → /it/). With format:'directory'
  // that fought public/_redirects (/it/ → /it) and looped. Emit flat HTML files instead.
  build: {
    format: 'file',
  },
  output: 'server',
  adapter: cloudflare({
    imageService: 'compile',
    // Sitemaps are static files; keep them out of the Worker (it 500'd on them).
    routes: { extend: { exclude: [{ pattern: '/sitemap-index.xml' }, { pattern: '/sitemap-0.xml' }] } },
  }),
  i18n: {
    defaultLocale: 'it',
    locales: ['it', 'en'],
    // The portfolio has intentional unlocalized routes (/admin, /api/*, /card).
    // Apply the locale middleware explicitly in src/middleware.ts.
    routing: 'manual',
  },
  integrations: [
    sitemap({
      // Do not use sitemap i18n: with prefixDefaultLocale it invents `/` as it-IT.
      filter: (page) => {
        const path = new URL(page).pathname.replace(/\/$/, '') || '/';
        if (path === '/') return false; // Accept-Language redirect only
        if (path.startsWith('/admin') || path.startsWith('/api')) return false;
        if (!/^\/(it|en)(\/|$)/.test(path)) return false;
        // Empty seed albums stay out of the sitemap (thin content).
        if (/^\/(it|en)\/photos\/.+/.test(path)) return false;
        return true;
      },
      customPages: ssrPhotoPages,
      serialize(item) {
        const url = stripTrailingSlash(item.url);
        const links = localeAlternates(url);
        if (!links) return undefined;
        return {
          url,
          links,
        };
      },
    }),
  ],
  vite: {
    // @ts-expect-error Tailwind's Vite plugin currently resolves a different Vite type copy than Astro.
    plugins: [tailwindcss()],
  },
});
