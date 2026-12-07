<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import { quote, readInput, safeFormat } from '../utils/numeral'

/**
 * A one-line live example: edit the value or the pattern and see the result.
 * <TryIt value="1234.567" format="$0,0.00" locale="de" />
 */
const props = withDefaults(defineProps<{ value?: string | number; format?: string; locale?: string }>(), {
  value: '1234.567',
  format: '0,0.00',
  locale: 'en',
})

const id = useId()
const value = ref(String(props.value))
const pattern = ref(props.format)

const input = computed(() => readInput(value.value))
const result = computed(() => safeFormat(input.value.value, pattern.value, { locale: props.locale }))
const code = computed(() => {
  const options = props.locale === 'en' ? '' : `, { locale: ${quote(props.locale)} }`
  return `numeral(${input.value.code}${options}).format(${quote(pattern.value)})`
})
</script>

<template>
  <div class="try-it">
    <div class="row">
      <label :for="`${id}-v`">Value</label>
      <input :id="`${id}-v`" v-model="value" type="text" spellcheck="false" autocomplete="off" />
      <label :for="`${id}-f`">Pattern</label>
      <input :id="`${id}-f`" v-model="pattern" type="text" spellcheck="false" autocomplete="off" />
    </div>
    <div class="out" aria-live="polite">
      <code class="code">{{ code }}</code>
      <span class="arrow i-solar-arrow-right-linear" aria-hidden="true" />
      <output v-if="!result.error" class="result">{{ result.text }}</output>
      <output v-else class="result error">{{ result.error }}</output>
    </div>
  </div>
</template>

<style scoped>
.try-it {
  margin: 16px 0;
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  background: var(--vp-c-bg);
  overflow: hidden;
}
.row {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: center;
  gap: 8px 12px;
  padding: 14px 16px;
}
@media (min-width: 640px) {
  .row {
    grid-template-columns: auto minmax(0, 1fr) auto minmax(0, 1fr);
  }
}
label {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--vp-c-text-2);
}
input {
  width: 100%;
  height: 34px;
  padding: 0 10px;
  font-family: var(--vp-font-family-mono);
  font-size: 13.5px;
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
}
input:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 1px;
}
.out {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 12px;
  padding: 12px 16px;
  border-top: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
}
.code {
  padding: 0;
  font-size: 12.5px;
  color: var(--vp-c-text-2);
  background: none;
  overflow-wrap: anywhere;
}
.arrow {
  width: 14px;
  height: 14px;
  color: var(--vp-c-text-3);
}
.result {
  font-family: var(--vp-font-family-mono);
  font-size: 15px;
  font-weight: 600;
  color: var(--vp-c-text-1);
  overflow-wrap: anywhere;
}
.result.error {
  font-size: 13px;
  font-weight: 400;
  color: var(--vp-c-danger-1);
}
</style>
