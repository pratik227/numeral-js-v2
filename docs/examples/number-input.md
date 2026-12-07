---
title: Number Input
description: A text input that parses what the user types with numeral and formats it on blur, keeping a plain number as the model.
---

# Number Input

A text box that accepts numbers the way people type them and shows them formatted. The model stays a plain number.

<script setup>
import Demo from './demos/NumberInput.vue'
import code from './demos/NumberInput.vue?raw'
</script>

<llm-exclude>

<DemoBlock title="Number Input" :code="code" lang="vue">
  <Demo />
</DemoBlock>

</llm-exclude>

<llm-only>

```vue
<script setup>
import { computed, ref } from 'vue'
import numeral from 'numeral-v2'

// The model is a plain number (or null). The text box shows it formatted,
// and accepts anything numeral can read: "1,234.5", "1.5k", "$20", "25%".
const model = ref(1500)
const text = ref(numeral(model.value).format('0,0.[00]'))
const focused = ref(false)

const parsed = computed(() => numeral(text.value).value())
const invalid = computed(() => text.value.trim() !== '' && parsed.value === null)

function onBlur() {
  focused.value = false
  if (invalid.value) return
  model.value = text.value.trim() === '' ? null : parsed.value
  text.value = model.value === null ? '' : numeral(model.value).format('0,0.[00]')
}
</script>

<template>
  <div class="number-input">
    <label for="amount">Amount</label>
    <input
      id="amount"
      v-model="text"
      type="text"
      inputmode="decimal"
      :aria-invalid="invalid"
      aria-describedby="amount-hint"
      @focus="focused = true"
      @blur="onBlur"
      @keydown.enter="$event.target.blur()"
    />
    <p id="amount-hint" :class="{ error: invalid }">
      {{ invalid ? 'Not a number' : 'Try 1,234.5 or 1.5k or 2m, then press Enter' }}
    </p>
    <pre>model = {{ model === null ? 'null' : model }}</pre>
  </div>
</template>

<style scoped>
.number-input {
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-width: 320px;
}
label {
  font-size: 13px;
  font-weight: 500;
}
input {
  height: 38px;
  padding: 0 12px;
  font-size: 15px;
  text-align: right;
  font-variant-numeric: tabular-nums;
  color: var(--vp-c-text-1);
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg);
}
input[aria-invalid='true'] {
  border-color: var(--vp-c-danger-1);
}
p {
  margin: 0;
  font-size: 13px;
  color: var(--vp-c-text-2);
}
p.error {
  color: var(--vp-c-danger-1);
}
pre {
  margin: 8px 0 0;
  font-size: 13px;
}
</style>
```

</llm-only>

## How it works

- `numeral(text).value()` is `null` when the text is not a number, which drives the error state.
