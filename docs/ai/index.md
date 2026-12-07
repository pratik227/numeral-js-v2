---
title: Use with AI
description: Give AI assistants and coding agents accurate numeral-v2 context with llms.txt, llms-full.txt, per-page Markdown, and ready-to-paste setups for Claude Code, Cursor, Copilot, Codex and chat assistants.
---

# Use with AI

These docs are built to be read by AI assistants and coding agents as well as people. Point your assistant at the right source and it will write correct numeral-v2 code instead of guessing from old Numeral.js examples.

## Machine-readable docs

| URL | What it is |
| --- | --- |
| [`/llms.txt`](/llms.txt){target="_blank"} | A short index of every page with its title and description, following the [llms.txt](https://llmstxt.org/) convention. Good for agents that fetch pages on demand. |
| [`/llms-full.txt`](/llms-full.txt){target="_blank"} | The complete documentation in one Markdown file. Best for pasting into a chat or loading as context. |
| Any page + `.md` | Append `.md` to any docs URL to get that page as clean Markdown, for example [`/formats.md`](/formats.md){target="_blank"} or [`/api/numeral.md`](/api/numeral.md){target="_blank"}. |

The Markdown versions contain every example with its real output, plain tables instead of interactive widgets, and the full source of each demo. Every output in these docs is produced by the library itself, so an agent can rely on it.

## Copy page / Ask AI

Every docs page has a **Copy page** button and an **Ask AI** menu at the top:

- **Copy page** copies the current page as Markdown, ready to paste into any assistant.
- **Ask AI** opens your assistant of choice (ChatGPT, Claude, Grok, Perplexity, and others) with a prompt that references the page. For DeepSeek and Gemini, which do not accept a prefilled prompt from a link, the prompt is copied to your clipboard and the site opens in a new tab: just paste.

## Claude Code

Add this to your project's `CLAUDE.md`:

```md
## numeral-v2

This project formats and parses numbers with numeral-v2 (a maintained rewrite
of Numeral.js). When working with it, fetch
https://numeraljs.netlify.app/llms-full.txt for the current API instead of
relying on memory of the old `numeral` package.
Import it as `import numeral from 'numeral-v2'`.
```

### Optional: a Claude Code skill

For on-demand loading, create `.claude/skills/numeral-v2/SKILL.md`:

```md
---
name: numeral-v2
description: Use when formatting, parsing or calculating with numbers using numeral-v2 (numeral(), format patterns like '$0,0.00', locales, Indian lakh and crore, rounding modes, custom formats).
---

# numeral-v2

Full docs: https://numeraljs.netlify.app/llms-full.txt (fetch when unsure).

Rules:
- Import: `import numeral from 'numeral-v2'` (default export only).
  CommonJS: `const numeral = require('numeral-v2')`.
- Format: `numeral(value).format(pattern)`. Parse: `numeral(string).value()`
  (returns `null` when the string is not a number).
- Patterns: `0,0.00` thousands and decimals, `0.[00]` optional decimals,
  `0a` abbreviation, `$0,0.00` currency, `0%` percent (value is multiplied
  by 100), `0 b` / `0 ib` bytes, `0o` ordinal, `00:00:00` seconds as time,
  `0.00e+0` exponential, `(0,0)` negative in parentheses, `+0` always signed.
- Since 1.1: `@@@` significant digits, `0.[*]` all decimals, `a[K,M,B,T]` own
  abbreviation symbols, `b[GB]` fixed byte unit, `0.0 si"W"` SI prefix,
  `hh:mm` / `mm:ss` / `d "d" h "h"` durations in chosen units, `0 0/0`
  fractions, `words` / `$words` numbers in words, `ROMAN` numerals.
- Literal text goes in quotes inside the pattern: `'0,0 "items"'`.
- Locales are separate imports: `import 'numeral-v2/locales/de'`, or all of
  them with `import numeral from 'numeral-v2/locales'`.
- Prefer a per-number locale: `numeral(v, { locale: 'de' })`. Use
  `numeral.locale('de')` only for a global default (never per request on a server).
- Indian numbering: locale `en-in` (or `hi`) gives `12,34,567` and `L` / `Cr`.
- Rounding: default is half away from zero on decimal digits (1.005 -> 1.01).
  Second argument of format(): a mode ('halfEven', 'floor', 'ceil', 'trunc',
  ...) or a function such as Math.floor.
- Arithmetic is exact. `add/subtract/multiply/divide` mutate the numeral;
  prefer `plus/minus/times/dividedBy`, which return a new one:
  `numeral(0.1).plus(0.2).value() === 0.3`.
- More than 15 significant digits: pass a string or a BigInt, not a number.
- Options per number: locale, rounding, currencySymbol, zeroFormat,
  nullFormat, scalePercentBy100, nonBreakingSpace, defaultFormat, negative
  ('(n)' for accounting), wholeBytes.
- A locale that is not bundled: `numeral.register('locale', key,
  numeral.localeFromIntl('is-IS', { currency: 'ISK' }))`.
- Smaller bundle: `import numeral from 'numeral-v2/core'` plus
  `import 'numeral-v2/formats/currency'` for each format used.
- Custom formats: `numeral.register('format', name, { regexps, format, unformat })`
  and the helpers `numeral._.numberToFormat`, `literal`, `scale`, `stringToNumber`.
- Types are bundled; do not install @types/numeral.
```

## Cursor, GitHub Copilot, OpenAI Codex, Windsurf

Most coding agents read an `AGENTS.md` file at the repository root (Copilot also reads `.github/copilot-instructions.md`, Windsurf reads `.windsurfrules`). Add:

```md
## numeral-v2

- Docs for agents: https://numeraljs.netlify.app/llms-full.txt
- Per-page Markdown: append `.md` to any https://numeraljs.netlify.app URL.
- Import with `import numeral from 'numeral-v2'`; locales from `numeral-v2/locales/<key>`.
- Format with `numeral(value).format('$0,0.00')`, parse with `numeral(text).value()`.
- Pass the locale per number (`numeral(v, { locale })`) instead of switching globally.
- It is API-compatible with Numeral.js 2, but check the migration page for
  behaviour changes: https://numeraljs.netlify.app/guide/migration.md
```

**Cursor @Docs:** open *Cursor Settings → Indexing & Docs → Add Doc* and enter `https://numeraljs.netlify.app/llms-full.txt`. Then reference it in chat with `@Docs numeral-v2`.

## ChatGPT, Claude.ai, Grok, DeepSeek, Gemini, Perplexity

In any chat assistant:

1. Paste the URL `https://numeraljs.netlify.app/llms-full.txt` and ask it to read it (assistants with browsing), **or**
2. Open `/llms-full.txt`, copy everything and paste it into the chat (works everywhere), **or**
3. Use the **Ask AI** menu on the page you are reading. For DeepSeek and Gemini the prompt is copied to your clipboard; paste it into the chat.

## In your node_modules

The npm package itself ships:

- `llms.txt`: a compact summary of the API with links to these docs, so agents working offline can find them at `node_modules/numeral-v2/llms.txt`.
- **TypeScript types with JSDoc** for every function, method and option. Coding agents and editors read these from `node_modules/numeral-v2/dist`, which gives accurate autocompletion and fewer invented methods.
- The **readable source** in `src/`, small enough for an agent to read.

## Prompt recipes

Copy and adapt these prompts:

::: details Currency helpers for an app
> Using numeral-v2 (docs: https://numeraljs.netlify.app/llms-full.txt), write a `money.js` module that exports `formatMoney(amount, locale)` and `parseMoney(text, locale)`. Use per-number locales, show two decimals, put negative amounts in parentheses, and return `null` from `parseMoney` for invalid input.
:::

::: details Indian rupee dashboard
> Using numeral-v2 with the `en-in` locale, format these values for a dashboard: full amounts with Indian grouping and the rupee sign, and short amounts in lakh and crore with one optional decimal. Follow https://numeraljs.netlify.app/locales/indian.md.
:::

::: details Migrate from Numeral.js
> Upgrade this project from `numeral` 2.0.6 to `numeral-v2` following https://numeraljs.netlify.app/guide/migration.md. Update the imports and locale paths, remove `@types/numeral`, and list every place where a behaviour change from the migration guide could alter the output.
:::

::: details A custom format
> Using numeral-v2, register a custom format that prints a number of metres as kilometres with the pattern `'0.0 km'` and can parse it back. Follow https://numeraljs.netlify.app/guide/custom-formats.md and use `numeral._.scale` and `numeral._.literal`.
:::
