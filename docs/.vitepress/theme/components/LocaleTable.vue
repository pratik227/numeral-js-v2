<script setup lang="ts">
import { computed, ref } from 'vue'
import { LOCALE_NAMES, localeKeys, numeral } from '../utils/numeral'

/** Every registered locale with a few formatted samples, straight from the library. */
const sample = ref('1234567.891')

const rows = computed(() => {
  const value = Number(sample.value)

  return localeKeys().map((key) => {
    const n = numeral(Number.isFinite(value) ? value : 0, { locale: key })

    return {
      key,
      name: LOCALE_NAMES[key] ?? key,
      number: n.format('0,0.00'),
      currency: n.format('$0,0.00'),
      short: n.format('0.0a'),
      ordinal: numeral(2, { locale: key }).format('0o'),
    }
  })
})
</script>

<template>
  <div class="locale-table">
    <label>
      Sample value
      <input v-model="sample" type="text" inputmode="decimal" spellcheck="false" />
    </label>
    <div class="scroll">
      <table>
        <thead>
          <tr>
            <th>Key</th>
            <th>Locale</th>
            <th><code>0,0.00</code></th>
            <th><code>$0,0.00</code></th>
            <th><code>0.0a</code></th>
            <th><code>0o</code></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in rows" :key="row.key">
            <td><code>{{ row.key }}</code></td>
            <td>{{ row.name }}</td>
            <td class="num">{{ row.number }}</td>
            <td class="num">{{ row.currency }}</td>
            <td class="num">{{ row.short }}</td>
            <td class="num">{{ row.ordinal }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.locale-table {
  margin: 16px 0;
}
label {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
  font-size: 13px;
  font-weight: 500;
  color: var(--vp-c-text-2);
}
input {
  width: 180px;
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
.scroll {
  overflow-x: auto;
}
table {
  display: table;
  width: 100%;
  margin: 0;
  font-size: 13.5px;
}
.num {
  font-family: var(--vp-font-family-mono);
  white-space: nowrap;
}
</style>
