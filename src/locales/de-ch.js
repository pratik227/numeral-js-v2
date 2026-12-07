// numeral-v2 locale : German in Switzerland (de-ch)
// author : Michael Piefel : https://github.com/piefel (based on work from Marco Krage : https://github.com/sinky)

import numeral from '../numeral.js';

const locale = {
    delimiters: {
        thousands: '\'',
        decimal: '.'
    },
    abbreviations: {
        thousand: 'k',
        million: 'm',
        billion: 'b',
        trillion: 't'
    },
    ordinal: function () {
        return '.';
    },
    currency: {
        symbol: 'CHF'
    }
};

numeral.register('locale', 'de-ch', locale);

export default locale;
