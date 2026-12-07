# Working on numeral-v2

Notes for coding agents (and people) changing this repository. To *use* the library, read `llms.txt` instead.

## Layout

- `src/numeral.js`: the entry. Core plus the built-in formats.
- `src/core.js`: the `numeral-v2/core` entry. The engine without formats.
- `src/core/`: the engine. `decimal.js` (exact decimals), `rounding.js`, `pattern.js` (pattern compiler), `format.js` (number to string), `parse.js` (string to number, validate), `locale.js`, `intl.js` (locales from `Intl`), `state.js` (options and registries), `numeral.js` (factory, instance, static API).
- `src/formats/`: built-in formats, written like any custom format. Each is also built as `numeral-v2/formats/<name>`.
- `src/locales/`: one file per locale. `src/locales.js` imports all of them.
- `types/numeral.d.ts`: the single source of the type declarations.
- `tests/`: Vitest. `tests/numeral.test.js`, `tests/formats/` and most of `tests/locales/` are the original Numeral.js suite and guard backward compatibility. `tests/issues.test.js` holds regression tests named after upstream issue numbers, `tests/features.test.js` and `tests/modern.test.js` the features added since, and `tests/core.test.js` the core without formats.
- `scripts/build.mjs`: Rollup build into `dist/` (not committed).
- `docs/`: the VitePress documentation site, deployed by Netlify (`netlify.toml`).

## Commands

- `npm test`: unit tests.
- `npm run lint`: ESLint.
- `npm run build`: build `dist/`.
- `npm run test:dist`: load the built files as CommonJS, ES module and script tag.
- `npm run test:types`: compile `tests/types` against the built declarations.
- `npm run check`: all of the above.
- `npm run audit:locales`: compare the bundled locales with the runtime's `Intl` data (after a build).
- `npm run docs:dev` / `npm run docs:build`: the docs site (run `npm install` in `docs/` first).

## Rules

- No runtime dependencies. Source is plain ES2020 modules, no build-time transforms.
- Never do number maths on values being formatted: go through `src/core/decimal.js`.
- A behaviour change needs a test. A bug fix gets a regression test in `tests/issues.test.js`.
- Keep the Numeral.js 2 API working. Additions are fine, removals are not.
- A release must not change what an existing pattern prints, except for a bug fix listed in the changelog. New pattern syntax may only claim text that printed nonsense before, and never text next to a number such as `'0,0 words'` or `'0 h'`.
- A new format needs a file in `src/formats/`, an import in `src/numeral.js`, its name in `BUILT_IN_FORMATS` (`src/core/numeral.js`), tests and a docs page.
- A new locale needs a file in `src/locales/`, an import in `src/locales.js`, a name in `docs/.vitepress/theme/utils/numeral.ts` and tests.
- Every example output in the docs must be what the library really prints. Run it before writing it down.
