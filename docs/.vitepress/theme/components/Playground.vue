<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { copyText, highlight, plainHtml } from '../utils/highlight'
import { LOCALE_NAMES, localeKeys, numeral, quote, readInput, safeFormat } from '../utils/numeral'

const ROUNDINGS = ['halfExpand', 'halfEven', 'halfTrunc', 'halfCeil', 'halfFloor', 'ceil', 'floor', 'expand', 'trunc']

const PATTERNS: Array<{ group: string; items: string[] }> = [
  { group: 'Numbers', items: ['0,0', '0,0.00', '0.[00]', '0[.]00', '00000', '+0,0', '(0,0.00)', '.00'] },
  { group: 'Abbreviations', items: ['0a', '0.0a', '0.00 a', '0 ak', '0.0 am'] },
  { group: 'Currency', items: ['$0,0.00', '0,0.00 $', '($0,0)', '$0.0a', '$ 0,0[.]00'] },
  { group: 'Percent', items: ['0%', '0.00%', '0.[00] %', '0BPS'] },
  { group: 'Bytes', items: ['0b', '0.0 b', '0.00 ib'] },
  { group: 'Other', items: ['0o', '00:00:00', '0.00e+0', '0,0 "items"', '"Total: "$0,0.00'] },
]

const value = ref('1234567.891')
const pattern = ref('$0,0.00')
const locale = ref('en')
const rounding = ref('halfExpand')
const currencySymbol = ref('')
const zeroFormat = ref('')
const nullFormat = ref('')
const scalePercentBy100 = ref(true)
const nonBreakingSpace = ref(false)

const locales = localeKeys()
const input = computed(() => readInput(value.value))

/** Only the options that differ from the defaults, as they would be written in code. */
const options = computed(() => {
  const out: Record<string, unknown> = {}

  if (locale.value !== 'en') out.locale = locale.value
  if (rounding.value !== 'halfExpand') out.rounding = rounding.value
  if (currencySymbol.value !== '') out.currencySymbol = currencySymbol.value
  if (zeroFormat.value !== '') out.zeroFormat = zeroFormat.value
  if (nullFormat.value !== '') out.nullFormat = nullFormat.value
  if (!scalePercentBy100.value) out.scalePercentBy100 = false
  if (nonBreakingSpace.value) out.nonBreakingSpace = true

  return out
})

const result = computed(() => safeFormat(input.value.value, pattern.value, options.value))

const parsed = computed(() => {
  try {
    const instance = numeral(input.value.value as never, options.value as never)
    const number = instance.value()
    const back = result.value.error ? null : numeral(result.value.text, options.value as never).value()

    return { number, back, valid: numeral.validate(String(value.value), locale.value) }
  } catch {
    return { number: null, back: null, valid: false }
  }
})

const data = computed(() => numeral.localeData(locale.value))

const code = computed(() => {
  const entries = Object.entries(options.value)
  const opts = entries.length
    ? `, { ${entries.map(([k, v]) => `${k}: ${typeof v === 'string' ? quote(v) : v}`).join(', ')} }`
    : ''
  const importLine =
    locale.value === 'en' || locale.value === 'in'
      ? "import numeral from 'numeral-v2'"
      : `import numeral from 'numeral-v2'\nimport 'numeral-v2/locales/${locale.value}'`
  const localeNote = locale.value === 'in' ? "\nimport 'numeral-v2/locales/en-in'" : ''

  return `${importLine}${localeNote}

numeral(${input.value.code}${opts}).format(${quote(pattern.value)})
// ${result.value.error ? 'throws: ' + result.value.error : quote(result.value.text)}

numeral(${input.value.code}${opts}).value()
// ${parsed.value.number}`
})

const codeHtml = ref(plainHtml(code.value))
watch(
  code,
  async (source) => {
    codeHtml.value = await highlight(source, 'javascript')
  },
  { immediate: true },
)

const copied = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined
async function copy() {
  if (await copyText(code.value)) {
    copied.value = true
    clearTimeout(timer)
    timer = setTimeout(() => (copied.value = false), 1600)
  }
}

function reset() {
  value.value = '1234567.891'
  pattern.value = '$0,0.00'
  locale.value = 'en'
  rounding.value = 'halfExpand'
  currencySymbol.value = ''
  zeroFormat.value = ''
  nullFormat.value = ''
  scalePercentBy100.value = true
  nonBreakingSpace.value = false
}
</script>

<template>
  <div class="playground">
    <div class="pg-main">
      <aside class="pg-controls" aria-label="Options">
        <div class="field">
          <label for="pg-locale">Locale</label>
          <select id="pg-locale" v-model="locale">
            <option v-for="key in locales" :key="key" :value="key">{{ key }} — {{ LOCALE_NAMES[key] ?? key }}</option>
          </select>
        </div>

        <div class="field">
          <label for="pg-rounding">Rounding</label>
          <select id="pg-rounding" v-model="rounding">
            <option v-for="mode in ROUNDINGS" :key="mode" :value="mode">{{ mode }}</option>
          </select>
        </div>

        <div class="field">
          <label for="pg-symbol">Currency symbol</label>
          <input id="pg-symbol" v-model="currencySymbol" type="text" :placeholder="data.currency.symbol" />
        </div>

        <div class="field">
          <label for="pg-zero">Zero format</label>
          <input id="pg-zero" v-model="zeroFormat" type="text" placeholder="none" />
        </div>

        <div class="field">
          <label for="pg-null">Null format</label>
          <input id="pg-null" v-model="nullFormat" type="text" placeholder="none" />
        </div>

        <label class="switch">
          <input v-model="scalePercentBy100" type="checkbox" />
          <span class="track" aria-hidden="true"><span class="thumb" /></span>
          Scale % by 100
        </label>

        <label class="switch">
          <input v-model="nonBreakingSpace" type="checkbox" />
          <span class="track" aria-hidden="true"><span class="thumb" /></span>
          Non-breaking spaces
        </label>

        <button type="button" class="docs-btn pg-reset" @click="reset">
          <span class="i-solar-restart-linear" aria-hidden="true" />
          Reset
        </button>
      </aside>

      <div class="pg-stage">
        <div class="pg-inputs">
          <div class="field">
            <label for="pg-value">Value <span class="hint">a number, a formatted string, 10n or null</span></label>
            <input id="pg-value" v-model="value" class="big" type="text" spellcheck="false" autocomplete="off" />
          </div>
          <div class="field">
            <label for="pg-pattern">Pattern</label>
            <input id="pg-pattern" v-model="pattern" class="big" type="text" spellcheck="false" autocomplete="off" />
          </div>
        </div>

        <div class="pg-result" aria-live="polite">
          <span class="pg-result-label">.format()</span>
          <output v-if="!result.error" class="pg-result-text">{{ result.text }}</output>
          <output v-else class="pg-result-text error">{{ result.error }}</output>
        </div>

        <dl class="pg-facts">
          <div>
            <dt>.value()</dt>
            <dd>{{ parsed.number === null ? 'null' : parsed.number }}</dd>
          </div>
          <div>
            <dt>read back</dt>
            <dd>{{ parsed.back === null ? 'null' : parsed.back }}</dd>
          </div>
          <div>
            <dt>validate()</dt>
            <dd>{{ parsed.valid }}</dd>
          </div>
          <div>
            <dt>delimiters</dt>
            <dd>
              <code>{{ JSON.stringify(data.delimiters.thousands) }}</code>
              <code>{{ JSON.stringify(data.delimiters.decimal) }}</code>
            </dd>
          </div>
        </dl>

        <div class="pg-patterns">
          <fieldset v-for="group in PATTERNS" :key="group.group" class="field">
            <legend>{{ group.group }}</legend>
            <div class="chips">
              <button
                v-for="item in group.items"
                :key="item"
                type="button"
                class="chip"
                :aria-pressed="pattern === item"
                @click="pattern = item"
              >
                {{ item }}
              </button>
            </div>
          </fieldset>
        </div>
      </div>
    </div>

    <div class="pg-panel">
      <div class="pg-tabs">
        <span class="pg-tab"><span class="i-solar-code-square-bold-duotone" aria-hidden="true" /> Code</span>
        <div class="pg-tab-actions">
          <button type="button" class="docs-btn" @click="copy">
            <span :class="copied ? 'i-solar-copy-check-linear' : 'i-solar-copy-linear'" aria-hidden="true" />
            {{ copied ? 'Copied' : 'Copy' }}
          </button>
        </div>
      </div>
      <div class="docs-code pg-out" v-html="codeHtml" />
    </div>
  </div>
</template>

<style scoped>
.playground {
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin: 8px 0 40px;
}
.pg-main {
  display: grid;
  grid-template-columns: 1fr;
  gap: 20px;
}
@media (min-width: 900px) {
  .pg-main {
    grid-template-columns: 260px minmax(0, 1fr);
  }
}
.pg-controls {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 18px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 18px;
  background: var(--vp-c-bg-soft);
  align-self: start;
}
.pg-stage {
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-width: 0;
  padding: 20px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 18px;
  background: var(--vp-c-bg);
}
.pg-inputs {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
}
@media (min-width: 640px) {
  .pg-inputs {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin: 0;
  padding: 0;
  border: 0;
  min-width: 0;
}
.field label,
.field legend {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  padding: 0;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--vp-c-text-2);
}
.hint {
  font-weight: 400;
  letter-spacing: 0;
  text-transform: none;
  color: var(--vp-c-text-3);
}
select,
input[type='text'] {
  width: 100%;
  height: 34px;
  padding: 0 10px;
  font-size: 14px;
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
}
select {
  appearance: auto;
}
input[type='text'] {
  font-family: var(--vp-font-family-mono);
}
input.big {
  height: 44px;
  font-size: 16px;
  background: var(--vp-c-bg-soft);
}
select:focus-visible,
input:focus-visible,
.chip:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}
.pg-result {
  padding: 22px 20px;
  border-radius: 14px;
  background: var(--vp-c-bg-soft);
}
.pg-result-label {
  display: block;
  margin-bottom: 6px;
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  color: var(--vp-c-text-3);
}
.pg-result-text {
  display: block;
  font-family: var(--vp-font-family-mono);
  font-size: clamp(26px, 5vw, 44px);
  font-weight: 600;
  line-height: 1.15;
  letter-spacing: -0.03em;
  overflow-wrap: anywhere;
}
.pg-result-text.error {
  font-size: 15px;
  font-weight: 400;
  letter-spacing: 0;
  color: var(--vp-c-danger-1);
}
.pg-facts {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin: 0;
}
@media (min-width: 640px) {
  .pg-facts {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
.pg-facts div {
  min-width: 0;
  padding: 10px 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
}
.pg-facts dt {
  font-family: var(--vp-font-family-mono);
  font-size: 11.5px;
  color: var(--vp-c-text-3);
}
.pg-facts dd {
  margin: 2px 0 0;
  font-family: var(--vp-font-family-mono);
  font-size: 13.5px;
  overflow-wrap: anywhere;
}
.pg-facts code {
  margin-right: 6px;
  font-size: 12.5px;
}
.pg-patterns {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 14px;
}
@media (min-width: 640px) {
  .pg-patterns {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.chip {
  padding: 3px 10px;
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  color: var(--vp-c-text-2);
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  background: var(--vp-c-bg);
  transition: all 0.15s;
}
.chip:hover {
  color: var(--vp-c-text-1);
}
.chip[aria-pressed='true'] {
  color: var(--vp-c-brand-1);
  border-color: var(--vp-c-brand-2);
  background: var(--vp-c-brand-soft);
}
.switch {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 14px;
  color: var(--vp-c-text-1);
  cursor: pointer;
}
.switch input {
  position: absolute;
  opacity: 0;
  width: 36px;
  height: 20px;
  margin: 0;
}
.track {
  position: relative;
  flex-shrink: 0;
  width: 36px;
  height: 20px;
  border-radius: 999px;
  background: var(--vp-c-divider);
  transition: background-color 0.2s;
}
.thumb {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.25);
  transition: transform 0.2s;
}
.switch input:checked + .track {
  background: var(--vp-c-brand-3);
}
.switch input:checked + .track .thumb {
  transform: translateX(16px);
  background: var(--docs-ink-contrast);
}
.switch input:focus-visible + .track {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}
.pg-reset {
  justify-content: center;
  height: 36px;
}
.pg-panel {
  border: 1px solid var(--vp-c-divider);
  border-radius: 18px;
  overflow: hidden;
  background: var(--vp-c-bg);
}
.pg-tabs {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 10px;
  border-bottom: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
}
.pg-tab {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 12px 12px 10px;
  font-size: 13px;
  font-weight: 500;
  color: var(--vp-c-brand-1);
}
.pg-tab span[class^='i-solar'] {
  width: 15px;
  height: 15px;
}
.pg-tab-actions {
  margin-left: auto;
}
.pg-out {
  max-height: 320px;
  overflow: auto;
}
</style>
