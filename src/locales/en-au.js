// numeral-v2 locale : English Australia
// author : Don Vince : https://github.com/donvince/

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
        symbol: '$',
        name: ['dollar', 'dollars'],
        subunit: ['cent', 'cents']
    },
    // "one hundred and one"
    words: {
        hundredAnd: true
    }
};

numeral.register('locale', 'en-au', locale);

export default locale;
