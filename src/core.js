/**
 * numeral-v2/core
 * The engine without the built-in formats: numbers, thousands, decimals, significant
 * digits, signs, abbreviations, text, locales, parsing and arithmetic.
 *
 * Add the formats you use, each one an import:
 *
 *     import numeral from 'numeral-v2/core'
 *     import 'numeral-v2/formats/currency'
 *     import 'numeral-v2/formats/percentage'
 *
 * `numeral-v2` itself is this plus every format, on the same numeral.
 */

export { default } from './core/numeral.js';
