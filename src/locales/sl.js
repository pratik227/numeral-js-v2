// numeral-v2 locale : slovenian (sl)
// author : Boštjan Pišler : https://github.com/BostjanPisler

import numeral from '../numeral.js';

const locale = {
    delimiters: {
        thousands: '.',
        decimal: ','
    },
    abbreviations: {
        thousand: 'k',
        million: 'mio',
        billion: 'mrd',
        trillion: 'trilijon'
    },
    ordinal: function () {
        return '.';
    },
    currency: {
        symbol: '€'
    }
};

numeral.register('locale', 'sl', locale);

export default locale;
