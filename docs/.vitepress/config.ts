import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, type DefaultTheme } from 'vitepress'
import UnoCSS from 'unocss/vite'
import llmstxt from 'vitepress-plugin-llms'
import { groupIconMdPlugin, groupIconVitePlugin } from 'vitepress-plugin-group-icons'
import { getIconData, iconToHTML, iconToSVG, replaceIDs } from '@iconify/utils'
import { NPM, REPO, SITE as DEFAULT_SITE, SPONSOR } from './theme/site'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const require = createRequire(import.meta.url)
const solar = require('@iconify-json/solar/icons.json')

// Netlify sets URL to the site's address; locally the default is used.
const SITE = process.env.URL || DEFAULT_SITE
const DESCRIPTION =
  'Format, parse and calculate with numbers in JavaScript: currencies, percentages, bytes, abbreviations, Indian lakh and crore, 48 locales. A maintained rewrite of Numeral.js with exact decimals, ES modules and TypeScript types.'

/** Library version, read from the root package.json (falls back gracefully). */
function libVersion(): string {
  try {
    return JSON.parse(readFileSync(path.resolve(__dirname, '../../package.json'), 'utf-8')).version
  } catch {
    return 'latest'
  }
}
const version = libVersion()

/** Inline a Solar icon as an SVG string (used for social links). */
function solarSvg(name: string): string {
  const data = getIconData(solar, name)
  if (!data) throw new Error(`[docs] Unknown Solar icon: ${name}`)
  const { attributes, body } = iconToSVG(data, { height: '1.2em' })
  return iconToHTML(replaceIDs(body), attributes)
}

const sidebar: DefaultTheme.Sidebar = [
  {
    text: 'Guide',
    items: [
      { text: 'Introduction', link: '/guide/introduction' },
      { text: 'Getting Started', link: '/guide/getting-started' },
      { text: 'Formatting', link: '/guide/formatting' },
      { text: 'Parsing', link: '/guide/parsing' },
      { text: 'Arithmetic', link: '/guide/arithmetic' },
      { text: 'Rounding & Precision', link: '/guide/precision' },
      { text: 'Options', link: '/guide/options' },
      { text: 'Custom Formats', link: '/guide/custom-formats' },
      { text: 'Smaller Bundles', link: '/guide/bundle-size' },
      { text: 'TypeScript', link: '/guide/typescript' },
      { text: 'Migration', link: '/guide/migration' },
      { text: 'numeral-v2 or Intl?', link: '/guide/intl' },
      { text: 'Project Status', link: '/guide/project-status' },
      { text: 'FAQ', link: '/guide/faq' },
    ],
  },
  {
    text: 'Formats',
    items: [
      { text: 'Pattern Syntax', link: '/formats/' },
      { text: 'Numbers', link: '/formats/numbers' },
      { text: 'Currency', link: '/formats/currency' },
      { text: 'Percentages & Basis Points', link: '/formats/percentages' },
      { text: 'Bytes', link: '/formats/bytes' },
      { text: 'Time', link: '/formats/time' },
      { text: 'Fractions', link: '/formats/fractions' },
      { text: 'SI Prefixes', link: '/formats/si' },
      { text: 'Words & Roman Numerals', link: '/formats/words' },
      { text: 'Exponential & Ordinals', link: '/formats/exponential-ordinal' },
      { text: 'Text in Patterns', link: '/formats/text' },
    ],
  },
  {
    text: 'Locales',
    items: [
      { text: 'Using Locales', link: '/locales/' },
      { text: 'Indian Numbering', link: '/locales/indian' },
      { text: 'Locales from Intl', link: '/locales/intl' },
      { text: 'Writing a Locale', link: '/locales/custom' },
    ],
  },
  {
    text: 'API Reference',
    items: [
      { text: 'numeral()', link: '/api/numeral' },
      { text: 'Instance Methods', link: '/api/instance' },
      { text: 'Options', link: '/api/options' },
      { text: 'Helpers', link: '/api/helpers' },
    ],
  },
  {
    text: 'Examples',
    items: [
      { text: 'Overview', link: '/examples/' },
      { text: 'Price Table', link: '/examples/price-table' },
      { text: 'Locale Switcher', link: '/examples/locale-switcher' },
      { text: 'Lakh & Crore', link: '/examples/indian' },
      { text: 'Number Input', link: '/examples/number-input' },
    ],
  },
  {
    text: 'AI',
    items: [{ text: 'Use with AI', link: '/ai/' }],
  },
]

export default defineConfig({
  lang: 'en-US',
  title: 'numeral-v2',
  description: DESCRIPTION,
  cleanUrls: true,
  lastUpdated: true,
  sitemap: { hostname: SITE },

  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/logo.svg' }],
    ['meta', { name: 'theme-color', content: '#0a0a0a' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: 'numeral-v2' }],
    ['meta', { property: 'og:title', content: 'numeral-v2 — Format, parse and calculate with numbers' }],
    ['meta', { property: 'og:description', content: DESCRIPTION }],
    ['meta', { property: 'og:url', content: SITE }],
    ['meta', { name: 'twitter:card', content: 'summary' }],
    ['link', { rel: 'preconnect', href: 'https://fonts.googleapis.com' }],
    ['link', { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' }],
    [
      'link',
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&display=swap',
      },
    ],
  ],

  markdown: {
    config(md) {
      md.use(groupIconMdPlugin)
    },
  },

  themeConfig: {
    logo: { light: '/logo.svg', dark: '/logo-dark.svg', width: 24, height: 24, alt: '' },

    nav: [
      { text: 'Docs', link: '/guide/introduction', activeMatch: '^/guide/' },
      { text: 'Formats', link: '/formats/', activeMatch: '^/formats/' },
      { text: 'Locales', link: '/locales/', activeMatch: '^/locales/' },
      { text: 'API Reference', link: '/api/numeral', activeMatch: '^/api/' },
      { text: 'Playground', link: '/playground' },
      { text: 'Use with AI', link: '/ai/', activeMatch: '^/ai/' },
      {
        text: `v${version}`.replace(/^vlatest$/, 'latest'),
        items: [
          { text: 'Changelog', link: `${REPO}/blob/develop/CHANGELOG.md` },
          { text: 'npm package', link: NPM },
          { text: 'Report an issue', link: `${REPO}/issues` },
        ],
      },
    ],

    // One shared sidebar (a single array also keeps llms.txt from listing it once per section).
    sidebar,

    socialLinks: [
      { icon: 'github', link: REPO, ariaLabel: 'GitHub repository' },
      { icon: { svg: solarSvg('hand-heart-linear') }, link: SPONSOR, ariaLabel: 'Sponsor on GitHub' },
    ],

    editLink: {
      pattern: `${REPO}/edit/develop/docs/:path`,
      text: 'Edit this page on GitHub',
    },

    search: { provider: 'local' },

    outline: { level: [2, 3] },

    footer: {
      message: 'Released under the MIT License. Based on Numeral.js by Adam Draper.',
      copyright: '© Pratik Patel',
    },
  },

  vite: {
    plugins: [
      UnoCSS({ configFile: path.resolve(__dirname, 'uno.config.ts') }),
      groupIconVitePlugin(),
      llmstxt({
        domain: SITE,
        description: 'Format, parse and calculate with numbers in JavaScript',
        details: DESCRIPTION,
        // Interactive-only pages: nothing useful for an LLM there.
        ignoreFiles: ['index.md', 'playground.md'],
      }),
    ],
    resolve: {
      dedupe: ['vue'],
      alias: [
        // Always demo the live library source.
        { find: /^numeral-v2\/locales$/, replacement: path.resolve(__dirname, '../../src/locales.js') },
        { find: /^numeral-v2\/locales\/(.*?)(\.js)?$/, replacement: `${path.resolve(__dirname, '../../src/locales')}/$1.js` },
        { find: /^numeral-v2$/, replacement: path.resolve(__dirname, '../../src/numeral.js') },
      ],
    },
    server: {
      fs: { allow: [path.resolve(__dirname, '../..')] },
    },
  },
})
