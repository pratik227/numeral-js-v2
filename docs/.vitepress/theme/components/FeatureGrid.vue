<script setup lang="ts">
import { withBase } from 'vitepress'

interface Feature {
  icon: string
  title: string
  details: string
  link: string
  tone: 1 | 2 | 3 | 4 | 5
  wide?: boolean
}

const features: Feature[] = [
  {
    icon: 'i-solar-hashtag-square-bold-duotone',
    title: 'Patterns you can read',
    details: "'$0,0.00', '0.0a', '0%', '0 b', 'hh:mm', '0 0/0', 'words'. Write the number the way it should look, with any text around it.",
    link: '/formats/',
    tone: 1,
    wide: true,
  },
  {
    icon: 'i-solar-calculator-minimalistic-bold-duotone',
    title: 'Exact decimals',
    details: '1.005 rounds to 1.01, 0.1 + 0.2 is 0.3, and big numbers keep every digit.',
    link: '/guide/precision',
    tone: 2,
  },
  {
    icon: 'i-solar-global-bold-duotone',
    title: '48 locales',
    details: 'Delimiters, currency symbols, abbreviations and ordinals, with sensible fallbacks.',
    link: '/locales/',
    tone: 3,
  },
  {
    icon: 'i-solar-wallet-money-bold-duotone',
    title: 'Lakh and crore',
    details: 'Indian digit grouping (12,34,567) and L / Cr abbreviations out of the box.',
    link: '/locales/indian',
    tone: 4,
  },
  {
    icon: 'i-solar-text-field-focus-bold-duotone',
    title: 'Parses what it prints',
    details: 'Read "$1,234.50", "1.5k", "25%" or "(1.234,5 €)" back into a number.',
    link: '/guide/parsing',
    tone: 5,
  },
  {
    icon: 'i-solar-box-minimalistic-bold-duotone',
    title: 'ESM, CommonJS, script tag',
    details: 'Zero dependencies, a core you can import without formats, and TypeScript types included.',
    link: '/guide/getting-started',
    tone: 2,
  },
  {
    icon: 'i-solar-stars-bold-duotone',
    title: 'AI-ready docs',
    details: 'llms.txt, llms-full.txt and per-page Markdown, with one-click Ask AI.',
    link: '/ai/',
    tone: 3,
  },
  {
    icon: 'i-solar-refresh-circle-bold-duotone',
    title: 'Drop-in for Numeral.js',
    details: 'The same API and patterns, with 100+ reported issues fixed.',
    link: '/guide/migration',
    tone: 1,
  },
]
</script>

<template>
  <div class="bento">
    <a
      v-for="f in features"
      :key="f.title"
      class="card"
      :class="{ wide: f.wide }"
      :href="withBase(f.link)"
    >
      <span class="thumb" :style="{ background: `var(--pastel-${f.tone})` }" aria-hidden="true">
        <span class="tile"><span :class="f.icon" /></span>
      </span>
      <span class="body">
        <span class="title">{{ f.title }}</span>
        <span class="details">{{ f.details }}</span>
      </span>
    </a>
  </div>
</template>

<style scoped>
.bento {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
  margin: 32px 0 8px;
}
@media (min-width: 640px) {
  .bento {
    grid-template-columns: repeat(2, 1fr);
  }
}
@media (min-width: 960px) {
  .bento {
    grid-template-columns: repeat(3, 1fr);
  }
  .card.wide {
    grid-column: span 2;
  }
}
.card {
  display: flex;
  flex-direction: column;
  border: 1px solid var(--docs-hairline);
  border-radius: 20px;
  background: var(--vp-c-bg);
  overflow: hidden;
  color: inherit !important;
  text-decoration: none !important;
  transition: border-color 0.2s, box-shadow 0.2s;
}
.card:hover {
  border-color: var(--docs-hairline-strong);
  box-shadow: var(--docs-shadow-lg);
}
.card:focus-visible {
  outline: 2px solid var(--docs-ink);
  outline-offset: 2px;
}
.thumb {
  position: relative;
  display: grid;
  place-items: center;
  height: 140px;
  border-bottom: 1px solid var(--docs-hairline);
}
.tile {
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  border-radius: 16px;
  color: #0a0a0a;
  background: rgba(255, 255, 255, 0.82);
  box-shadow: 0 1px 2px rgba(10, 10, 10, 0.06), 0 8px 24px -10px rgba(10, 10, 10, 0.25);
  backdrop-filter: blur(6px);
  transition: transform 0.25s;
}
:global(.dark .tile ){
  color: #fafafa;
  background: rgba(24, 24, 27, 0.75);
}
.card:hover .tile {
  transform: translateY(-2px) scale(1.04);
}
.tile span {
  width: 28px;
  height: 28px;
}
.body {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 18px 20px 20px;
}
.title {
  font-size: 16px;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: var(--vp-c-text-1);
}
.details {
  font-size: 14px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}
</style>
