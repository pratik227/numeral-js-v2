<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { LOCALE_NAMES, quote, readInput, safeFormat } from '../utils/numeral'

interface Preset {
  id: string
  label: string
  value: string
  pattern: string
  locale: string
}

const presets: Preset[] = [
  { id: 'currency', label: 'currency', value: '1234567.891', pattern: '$0,0.00', locale: 'en' },
  { id: 'short', label: 'short', value: '1234567.891', pattern: '0.0a', locale: 'en' },
  { id: 'india', label: 'lakh & crore', value: '12345678.5', pattern: '$0,0.00', locale: 'en-in' },
  { id: 'percent', label: 'percent', value: '0.2567', pattern: '0.0%', locale: 'en' },
  { id: 'bytes', label: 'bytes', value: '5368709120', pattern: '0.0 ib', locale: 'en' },
  { id: 'locale', label: 'locale', value: '1234567.891', pattern: '0,0.00 $', locale: 'de' },
  { id: 'time', label: 'time', value: '63846', pattern: 'hh:mm', locale: 'en' },
  { id: 'words', label: 'words', value: '123456.5', pattern: '$Words', locale: 'en-in' },
  { id: 'fraction', label: 'fraction', value: '2.375', pattern: '0 0/0', locale: 'en' },
]

const active = ref(presets[0].id)
const value = ref(presets[0].value)
const pattern = ref(presets[0].pattern)
const locale = ref(presets[0].locale)

watch(active, (id) => {
  const preset = presets.find((p) => p.id === id)!
  value.value = preset.value
  pattern.value = preset.pattern
  locale.value = preset.locale
})

const input = computed(() => readInput(value.value))
const result = computed(() => safeFormat(input.value.value, pattern.value, { locale: locale.value }))
const code = computed(() => {
  const options = locale.value === 'en' ? '' : `, { locale: ${quote(locale.value)} }`
  return `numeral(${input.value.code}${options}).format(${quote(pattern.value)})`
})
</script>

<template>
  <div class="home-hero-editor">
    <div class="hhe-chrome">
      <div class="hhe-dots" aria-hidden="true"><span /><span /><span /></div>
      <div class="hhe-modes" role="tablist" aria-label="Example">
        <button
          v-for="p in presets"
          :key="p.id"
          type="button"
          role="tab"
          class="hhe-mode"
          :class="{ active: active === p.id }"
          :aria-selected="active === p.id"
          @click="active = p.id"
        >
          {{ p.label }}
        </button>
      </div>
    </div>
    <div class="hhe-body">
      <div class="hhe-fields">
        <label>
          <span>Value</span>
          <input v-model="value" type="text" spellcheck="false" autocomplete="off" />
        </label>
        <label>
          <span>Pattern</span>
          <input v-model="pattern" type="text" spellcheck="false" autocomplete="off" />
        </label>
      </div>
      <output class="hhe-result" :class="{ error: result.error }" aria-live="polite">
        {{ result.error || result.text }}
      </output>
      <p class="hhe-code">
        <code>{{ code }}</code>
        <span v-if="locale !== 'en'" class="hhe-locale">{{ LOCALE_NAMES[locale] }}</span>
      </p>
    </div>
  </div>
</template>

<style scoped>
.home-hero-editor {
  width: 100%;
  border: 1px solid var(--vp-c-divider);
  border-radius: 20px;
  background: var(--vp-c-bg);
  box-shadow: 0 1px 2px rgba(10, 10, 10, 0.04), 0 30px 60px -30px rgba(40, 20, 80, 0.35);
  overflow: hidden;
  text-align: left;
}
.hhe-chrome {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-bottom: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
}
.hhe-dots {
  display: flex;
  gap: 6px;
  flex-shrink: 0;
}
.hhe-dots span {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--vp-c-divider);
}
.hhe-modes {
  display: flex;
  gap: 2px;
  margin-left: auto;
  padding: 3px;
  border-radius: 999px;
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  overflow-x: auto;
  scrollbar-width: none;
}
.hhe-modes::-webkit-scrollbar {
  display: none;
}
@media (max-width: 720px) {
  .hhe-dots {
    display: none;
  }
}
.hhe-mode {
  padding: 3px 10px;
  font-size: 12px;
  font-weight: 500;
  font-family: var(--vp-font-family-mono);
  white-space: nowrap;
  color: var(--vp-c-text-2);
  border-radius: 999px;
  transition: color 0.15s, background-color 0.15s;
}
.hhe-mode:hover {
  color: var(--vp-c-text-1);
}
.hhe-mode.active {
  color: var(--docs-ink-contrast);
  background: var(--docs-ink);
}
.hhe-mode:focus-visible,
input:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 1px;
}
.hhe-body {
  padding: 24px;
}
@media (min-width: 768px) {
  .hhe-body {
    padding: 32px 36px 28px;
  }
}
.hhe-fields {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 14px;
}
@media (min-width: 640px) {
  .hhe-fields {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
label span {
  display: block;
  margin-bottom: 6px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--vp-c-text-2);
}
input {
  width: 100%;
  height: 42px;
  padding: 0 12px;
  font-family: var(--vp-font-family-mono);
  font-size: 15px;
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
}
.hhe-result {
  display: block;
  margin-top: 28px;
  font-family: var(--vp-font-family-mono);
  font-size: clamp(28px, 6vw, 52px);
  font-weight: 600;
  line-height: 1.15;
  letter-spacing: -0.03em;
  color: var(--vp-c-text-1);
  overflow-wrap: anywhere;
}
.hhe-result.error {
  font-size: 15px;
  font-weight: 400;
  letter-spacing: 0;
  color: var(--vp-c-danger-1);
}
.hhe-code {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 12px;
  margin: 18px 0 0 !important;
  padding-top: 16px;
  border-top: 1px dashed var(--vp-c-divider);
}
.hhe-code code {
  padding: 0;
  font-size: 13px;
  color: var(--vp-c-text-2);
  background: none;
  overflow-wrap: anywhere;
}
.hhe-locale {
  padding: 1px 8px;
  font-size: 12px;
  color: var(--vp-c-text-2);
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
}
</style>
