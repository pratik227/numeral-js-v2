// Compares the bundled locales with the runtime's Intl (CLDR) data and lists what differs.
// It changes nothing: locale data is only edited on purpose, with a changelog entry.
//
//   npm run build && node scripts/audit-locales.mjs

import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const numeral = (await import(pathToFileURL(path.join(root, 'dist', 'locales.mjs')).href)).default;

// keys that are not BCP 47 tags, and the currency each locale is expected to use
const TAGS = { chs: 'zh-CN', in: 'en-IN', no: 'nb', 'ru-ua': 'ru-UA' };
const CURRENCIES = {
    bg: 'EUR', bs: 'BAM', chs: 'CNY', cs: 'CZK', 'da-dk': 'DKK', de: 'EUR', 'de-ch': 'CHF', el: 'EUR', en: 'USD',
    'en-au': 'AUD', 'en-gb': 'GBP', 'en-ie': 'EUR', 'en-in': 'INR', 'en-za': 'ZAR', es: 'USD', 'es-es': 'EUR',
    et: 'EUR', fa: 'IRR', fi: 'EUR', fr: 'EUR', 'fr-ca': 'CAD', 'fr-ch': 'CHF', hi: 'INR', hr: 'EUR', hu: 'HUF',
    id: 'IDR', in: 'INR', it: 'EUR', ja: 'JPY', ko: 'KRW', lv: 'EUR', 'nl-be': 'EUR', 'nl-nl': 'EUR', no: 'NOK',
    pl: 'PLN', 'pt-br': 'BRL', 'pt-pt': 'EUR', ro: 'RON', ru: 'RUB', 'ru-ua': 'UAH', sk: 'EUR', sl: 'EUR',
    sr: 'RSD', 'sv-se': 'SEK', th: 'THB', tr: 'TRY', 'uk-ua': 'UAH', vi: 'VND', 'zh-cn': 'CNY', 'zh-tw': 'TWD'
};

// every kind of space counts as a space
const plain = (text) => String(text).replace(/[\u00a0\u202f\u2009]/g, ' ');
const show = (value) => JSON.stringify(value);
let differing = 0;

for (const key of Object.keys(numeral.locales).sort()) {
    const ours = numeral.locales[key];
    let theirs;

    try {
        theirs = numeral.localeFromIntl(TAGS[key] || key, { currency: CURRENCIES[key], currencyDisplay: 'narrowSymbol' });
    } catch (error) {
        console.log(`${key.padEnd(7)} not checked: ${error.message}`);
        continue;
    }

    const notes = [];
    const compare = (label, a, b) => {
        if (plain(a) !== plain(b)) {
            notes.push(`${label} ${show(a)} (Intl: ${show(b)})`);
        }
    };

    compare('thousands', ours.delimiters.thousands, theirs.delimiters.thousands);
    compare('decimal', ours.delimiters.decimal, theirs.delimiters.decimal);
    compare('grouping', show(ours.grouping || 3), show(theirs.grouping || 3));

    if (theirs.currency) {
        compare('currency', ours.currency.symbol.trim(), theirs.currency.symbol.trim());
    }

    if (notes.length) {
        differing++;
        console.log(`${key.padEnd(7)} ${notes.join('; ')}`);
    }
}

console.log(`\n${differing} of ${Object.keys(numeral.locales).length} locales differ from Intl (ICU ${process.versions.icu}, CLDR ${process.versions.cldr}).`);
