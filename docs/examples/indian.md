---
title: Lakh & Crore
description: Indian digit grouping and lakh and crore abbreviations with the en-in and hi locales.
---

# Lakh & Crore

Indian digit grouping and units with the `en-in` and `hi` locales. See [Indian Numbering](/locales/indian) for the details.

<script setup>
import Demo from './demos/Indian.vue'
import code from './demos/Indian.vue?raw'
</script>

<llm-exclude>

<DemoBlock title="Lakh & Crore" :code="code" lang="vue">
  <Demo />
</DemoBlock>

</llm-exclude>

<llm-only>

```vue
<script setup>
import { computed, ref } from 'vue'
import numeral from 'numeral-v2'
import 'numeral-v2/locales/en-in'
import 'numeral-v2/locales/hi'

const amount = ref(12500000)
const hindi = ref(false)

const n = computed(() => numeral(amount.value, { locale: hindi.value ? 'hi' : 'en-in' }))
const presets = [1500, 99999, 150000, 7500000, 12500000, 1234567890]
</script>

<template>
  <div class="indian">
    <div class="controls">
      <label>
        Amount
        <input v-model.number="amount" type="number" step="any" />
      </label>
      <label class="check"><input v-model="hindi" type="checkbox" /> Hindi units</label>
    </div>
    <div class="presets">
      <button v-for="p in presets" :key="p" type="button" @click="amount = p">{{ numeral(p, { locale: 'en-in' }).format('0,0') }}</button>
    </div>
    <dl>
      <dt>Grouped</dt>
      <dd>{{ n.format('0,0.[00]') }}</dd>
      <dt>Rupees</dt>
      <dd>{{ n.format('$0,0.00') }}</dd>
      <dt>Short</dt>
      <dd>{{ n.format('$0.[00] a') }}</dd>
      <dt>In lakh</dt>
      <dd>{{ n.format('0,0.[00] am') }}</dd>
      <dt>In crore</dt>
      <dd>{{ n.format('0,0.[000] ab') }}</dd>
    </dl>
  </div>
</template>

<style scoped>
.controls {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 16px;
}
label {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 13px;
  color: var(--vp-c-text-2);
}
label.check {
  flex-direction: row;
  align-items: center;
  gap: 8px;
  height: 34px;
}
input[type='number'] {
  width: 200px;
  height: 34px;
  padding: 0 10px;
  font-size: 14px;
  color: var(--vp-c-text-1);
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg);
}
.presets {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 12px 0 16px;
}
.presets button {
  padding: 3px 10px;
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
}
dl {
  display: grid;
  grid-template-columns: max-content 1fr;
  gap: 8px 24px;
  margin: 0;
}
dt {
  color: var(--vp-c-text-2);
  font-size: 14px;
}
dd {
  margin: 0;
  font-family: var(--vp-font-family-mono);
  font-size: 15px;
}
</style>
```

</llm-only>

## How it works

- `grouping: [3, 2]` in the locale gives `1,25,00,000`.
