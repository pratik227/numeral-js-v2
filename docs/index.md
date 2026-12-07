---
layout: home
title: numeral-v2
titleTemplate: Format, parse and calculate with numbers
pageClass: home-page
---

<HomeLanding />

<section class="home-section">

<p class="home-kicker">Features</p>

## Everything a number needs before it is shown {.home-h2}

<p class="home-lead">The familiar Numeral.js API on a new engine: exact decimals, modern packaging and the fixes people asked for.</p>

<FeatureGrid />

</section>

<section class="home-section">

<p class="home-kicker">Quick start</p>

## Up and running in a minute {.home-h2}

<div class="home-quickstart">
<div>

**1. Install**

::: code-group

```bash [npm]
npm install numeral-v2
```

```bash [pnpm]
pnpm add numeral-v2
```

```bash [yarn]
yarn add numeral-v2
```

```bash [bun]
bun add numeral-v2
```

:::

Then read the [Getting Started guide](/guide/getting-started) or try any pattern in the [Playground](/playground).

</div>
<div>

**2. Use it**

```js [app.js]
import numeral from 'numeral-v2'
import 'numeral-v2/locales/en-in'

numeral(1234567.891).format('$0,0.00') // '$1,234,567.89'
numeral(1234567.891).format('0.0a') // '1.2m'
numeral(0.256).format('0.0%') // '25.6%'
numeral('1.5k').value() // 1500
numeral(1234567, { locale: 'en-in' }).format('$0,0') // '₹12,34,567'
```

</div>
</div>

</section>

<style>
.home-page .VPHomeContent,
.home-page .vp-doc.container {
  max-width: 1200px;
}
.home-section {
  padding: 72px 0 8px;
}
.home-section:last-of-type {
  padding-bottom: 96px;
}
.home-kicker {
  margin: 0 0 8px !important;
  font-size: 13px;
  font-weight: 500;
  color: var(--vp-c-text-3);
}
.vp-doc h2.home-h2 {
  margin: 0;
  font-size: clamp(28px, 4vw, 40px);
  line-height: 1.15;
  font-weight: 600;
  letter-spacing: -0.03em;
}
.vp-doc h2.home-h2 .header-anchor {
  display: none;
}
.home-lead {
  max-width: 600px;
  margin: 12px 0 0 !important;
  font-size: 17px;
  color: var(--vp-c-text-2);
}
.home-quickstart {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 8px 32px;
  margin-top: 24px;
}
.home-quickstart > div {
  min-width: 0;
}
@media (min-width: 960px) {
  .home-quickstart {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
.home-quickstart strong {
  font-weight: 600;
}
</style>
