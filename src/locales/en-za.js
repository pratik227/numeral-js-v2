// numeral-v2 locale : english south africa (uk)
// author : Etienne Boshoff : etienne@zailab.com

import numeral from '../numeral.js';

const locale = {
    delimiters: {
        thousands: ' ',
        decimal: ','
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
        symbol: 'R',
        name: ['rand', 'rand'],
        subunit: ['cent', 'cents']
    },
    // "one hundred and one"
    words: {
        hundredAnd: true
    }
};

numeral.register('locale', 'en-za', locale);

export default locale;
