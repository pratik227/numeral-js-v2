// numeral-v2 locale : English (India) (en-in)
// author : Pratik Patel : https://github.com/pratik227
// Also registered as 'in', the key numeral-v2 0.0.x used.

import numeral from '../numeral.js';

const locale = {
    delimiters: {
        thousands: ',',
        decimal: '.'
    },
    // 12,34,56,789: the last three digits, then groups of two
    grouping: [3, 2],
    // a lakh is 10^5 and a crore 10^7
    scale: {
        lakh: 5,
        crore: 7
    },
    abbreviations: {
        thousand: 'k',
        lakh: 'L',
        crore: 'Cr'
    },
    ordinal: function (number) {
        const b = number % 10;

        return ~~((number % 100) / 10) === 1 ? 'th' : b === 1 ? 'st' : b === 2 ? 'nd' : b === 3 ? 'rd' : 'th';
    },
    currency: {
        symbol: '₹',
        name: ['rupee', 'rupees'],
        subunit: ['paisa', 'paise']
    },
    // "twelve lakh thirty-four thousand five hundred and sixty-seven"
    words: {
        hundredAnd: true,
        units: [
            [3, 'thousand'],
            [5, 'lakh'],
            [7, 'crore']
        ]
    }
};

numeral.register('locale', 'en-in', locale);
numeral.register('locale', 'in', locale);

export default locale;
