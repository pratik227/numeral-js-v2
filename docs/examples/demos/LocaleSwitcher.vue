<script setup>
import { computed, ref } from 'vue'
import numeral from 'numeral-v2/locales'

const locales = ['en', 'en-gb', 'en-in', 'de', 'de-ch', 'fr', 'es', 'pt-br', 'ja', 'zh-cn', 'hi', 'fa', 'ru', 'sv-se']
const locale = ref('de')
const amount = ref(1234567.891)

// one locale per number: the global locale is never touched
const n = computed(() => numeral(amount.value, { locale: locale.value }))

const rows = computed(() => [
  ['0,0.00', n.value.format('0,0.00')],
  ['$0,0.00', n.value.format('$0,0.00')],
  ['0,0.00 $', n.value.format('0,0.00 $')],
  ['0.0a', n.value.format('0.0a')],
  ['0o', numeral(Math.round(amount.value) % 100, { locale: locale.value }).format('0o')],
])
</script>

<template>
  <div class="locale-switcher">
    <div class="controls">
      <label>
        Locale
        <select v-model="locale">
          <option v-for="key in locales" :key="key" :value="key">{{ key }}</option>
        </select>
      </label>
      <label>
        Amount
        <input v-model.number="amount" type="number" step="any" />
      </label>
    </div>
    <dl>
      <template v-for="[pattern, text] in rows" :key="pattern">
        <dt><code>{{ pattern }}</code></dt>
        <dd>{{ text }}</dd>
      </template>
    </dl>
  </div>
</template>

<style scoped>
.controls {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 16px;
}
label {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 13px;
  color: var(--vp-c-text-2);
}
select, input {
  height: 34px;
  padding: 0 10px;
  font-size: 14px;
  color: var(--vp-c-text-1);
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg);
}
dl {
  display: grid;
  grid-template-columns: max-content 1fr;
  gap: 8px 24px;
  margin: 0;
}
dd {
  margin: 0;
  font-family: var(--vp-font-family-mono);
  font-size: 15px;
}
</style>
