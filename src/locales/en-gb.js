// numeral-v2 locale : english united kingdom (uk)
// author : Dan Ristic : https://github.com/dristic

import numeral from '../numeral.js';

const locale = {
    delimiters: {
        thousands: ',',
        decimal: '.'
    },
    abbreviations: {
        thousand: 'k',
        million: 'm',
        billion: 'b',
        trillion: 't'
    },
    ordinal: function (number) {
        const b = number % 10;
        return (~~ (number % 100 / 10) === 1) ? 'th' :
            (b === 1) ? 'st' :
            (b === 2) ? 'nd' :
            (b === 3) ? 'rd' : 'th';
    },
    currency: {
        symbol: '£',
        name: ['pound', 'pounds'],
        subunit: ['penny', 'pence']
    },
    // "one hundred and one"
    words: {
        hundredAnd: true
    }
};

numeral.register('locale', 'en-gb', locale);

export default locale;
