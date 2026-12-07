---
title: Price Table
description: An invoice table with exact decimal arithmetic for line totals, tax and the grand total, formatted as currency.
---

# Price Table

A small invoice. Line totals, tax and the grand total are calculated with numeral's [exact arithmetic](/guide/arithmetic) and printed with `'$0,0.00'`. Change a quantity to see it update.

<script setup>
import Demo from './demos/PriceTable.vue'
import code from './demos/PriceTable.vue?raw'
</script>

<llm-exclude>

<DemoBlock title="Price Table" :code="code" lang="vue">
  <Demo />
</DemoBlock>

</llm-exclude>

<llm-only>

```vue
<script setup>
import { computed, ref } from 'vue'
import numeral from 'numeral-v2'

const items = ref([
  { name: 'Keyboard', price: 89.99, quantity: 2 },
  { name: 'Monitor', price: 329.5, quantity: 1 },
  { name: 'USB-C cable', price: 9.95, quantity: 3 },
])
const taxRate = ref(0.0825)

// exact decimal arithmetic: no 0.1 + 0.2 surprises
const lineTotal = (item) => numeral(item.price).multiply(item.quantity)
const subtotal = computed(() => items.value.reduce((sum, item) => sum.add(lineTotal(item)), numeral(0)))
const tax = computed(() => subtotal.value.clone().multiply(taxRate.value))
const total = computed(() => subtotal.value.clone().add(tax.value))

const money = (n) => numeral(n).format('$0,0.00')
</script>

<template>
  <table class="price-table">
    <thead>
      <tr><th>Item</th><th>Price</th><th>Qty</th><th>Total</th></tr>
    </thead>
    <tbody>
      <tr v-for="item in items" :key="item.name">
        <td>{{ item.name }}</td>
        <td class="num">{{ money(item.price) }}</td>
        <td><input v-model.number="item.quantity" type="number" min="0" :aria-label="`Quantity of ${item.name}`" /></td>
        <td class="num">{{ money(lineTotal(item)) }}</td>
      </tr>
    </tbody>
    <tfoot>
      <tr><td colspan="3">Subtotal</td><td class="num">{{ money(subtotal) }}</td></tr>
      <tr><td colspan="3">Tax ({{ numeral(taxRate).format('0.[00]%') }})</td><td class="num">{{ money(tax) }}</td></tr>
      <tr class="total"><td colspan="3">Total</td><td class="num">{{ money(total) }}</td></tr>
    </tfoot>
  </table>
</template>

<style scoped>
.price-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}
th, td {
  padding: 8px 10px;
  text-align: left;
  border-bottom: 1px solid var(--vp-c-divider);
}
.num {
  text-align: right;
  font-variant-numeric: tabular-nums;
}
th:nth-child(2), th:nth-child(4) {
  text-align: right;
}
input {
  width: 64px;
  padding: 4px 8px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg);
}
.total td {
  font-weight: 600;
  border-bottom: 0;
}
</style>
```

</llm-only>

## How it works

- `numeral(price).multiply(quantity)` avoids float errors such as `9.95 * 3 = 29.849999999999998`.
