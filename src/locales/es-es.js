// numeral-v2 locale : spanish Spain
// author : Hernan Garcia : https://github.com/hgarcia

import numeral from '../numeral.js';

const locale = {
    delimiters: {
        thousands: '.',
        decimal: ','
    },
    abbreviations: {
        thousand: 'k',
        million: 'mm',
        billion: 'b',
        trillion: 't'
    },
    ordinal: function (number) {
        const b = number % 10;
        return (b === 1 || b === 3) ? 'er' :
            (b === 2) ? 'do' :
                (b === 7 || b === 0) ? 'mo' :
                    (b === 8) ? 'vo' :
                        (b === 9) ? 'no' : 'to';
    },
    currency: {
        symbol: '€'
    }
};

numeral.register('locale', 'es-es', locale);

export default locale;
