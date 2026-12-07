import numeral from 'numeral-v2/locales'

export { numeral }

/** Display names for the locale pickers. */
export const LOCALE_NAMES: Record<string, string> = {
  en: 'English',
  bg: 'Bulgarian',
  bs: 'Bosnian',
  chs: 'Chinese, simplified (legacy key)',
  cs: 'Czech',
  'da-dk': 'Danish',
  de: 'German',
  'de-ch': 'German (Switzerland)',
  el: 'Greek',
  'en-au': 'English (Australia)',
  'en-gb': 'English (United Kingdom)',
  'en-ie': 'English (Ireland)',
  'en-in': 'English (India)',
  'en-za': 'English (South Africa)',
  es: 'Spanish',
  'es-es': 'Spanish (Spain)',
  et: 'Estonian',
  fa: 'Persian',
  fi: 'Finnish',
  fr: 'French',
  'fr-ca': 'French (Canada)',
  'fr-ch': 'French (Switzerland)',
  hi: 'Hindi',
  hr: 'Croatian',
  hu: 'Hungarian',
  id: 'Indonesian',
  in: 'English (India), 0.0.x key',
  it: 'Italian',
  ja: 'Japanese',
  ko: 'Korean',
  lv: 'Latvian',
  'nl-be': 'Dutch (Belgium)',
  'nl-nl': 'Dutch (Netherlands)',
  no: 'Norwegian',
  pl: 'Polish',
  'pt-br': 'Portuguese (Brazil)',
  'pt-pt': 'Portuguese (Portugal)',
  ro: 'Romanian',
  ru: 'Russian',
  'ru-ua': 'Russian (Ukraine)',
  sk: 'Slovak',
  sl: 'Slovenian',
  sr: 'Serbian',
  'sv-se': 'Swedish',
  th: 'Thai',
  tr: 'Turkish',
  'uk-ua': 'Ukrainian',
  vi: 'Vietnamese',
  'zh-cn': 'Chinese, simplified',
  'zh-tw': 'Chinese, traditional',
}

/** Every registered locale, English first. */
export function localeKeys(): string[] {
  return Object.keys(numeral.locales).sort((a, b) => (a === 'en' ? -1 : b === 'en' ? 1 : a.localeCompare(b)))
}

/**
 * Turn what was typed into a value for numeral(): plain numbers stay exact strings
 * (so 30 digits survive), `null` is null, anything else is passed as text to be parsed.
 */
export function readInput(text: string): { value: unknown; code: string } {
  const trimmed = text.trim()

  if (trimmed === '' || trimmed === 'null') return { value: null, code: 'null' }
  if (trimmed === 'Infinity' || trimmed === '-Infinity') return { value: Number(trimmed), code: trimmed }
  if (/^-?\d+n$/.test(trimmed)) return { value: BigInt(trimmed.slice(0, -1)), code: trimmed }

  if (/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(trimmed)) {
    const asNumber = Number(trimmed)
    // a number literal when a double holds it, otherwise keep the digits as a string
    const exact = Number.isFinite(asNumber) && String(asNumber) === trimmed.replace(/^\+/, '')
    return exact ? { value: asNumber, code: trimmed } : { value: trimmed, code: quote(trimmed) }
  }

  return { value: text, code: quote(text) }
}

export function quote(text: string): string {
  return `'${text.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`
}

/** Format without ever throwing: returns the text or the error message. */
export function safeFormat(
  value: unknown,
  pattern: string,
  options: Record<string, unknown> = {},
  rounding?: string,
): { text: string; error: string } {
  try {
    const instance = numeral(value as never, options as never)
    return { text: rounding ? instance.format(pattern, rounding as never) : instance.format(pattern), error: '' }
  } catch (e) {
    return { text: '', error: e instanceof Error ? e.message : String(e) }
  }
}
