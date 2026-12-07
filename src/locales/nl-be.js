// numeral-v2 locale : dutch-belgium (nl-be)
// author : Dieter Luypaert : https://github.com/moeriki
// corrected : Olivier Godefroy : https://github.com/godefroyo

import numeral from '../numeral.js';

const locale = {
    delimiters: {
        thousands: '.',
        decimal  : ','
    },
    abbreviations: {
        thousand : 'k',
        million  : ' mln',
        billion  : ' mld',
        trillion : ' bln'
    },
    ordinal: function (number) {
        const remainder = number % 100;

        return (number !== 0 && remainder <= 1 || remainder === 8 || remainder >= 20) ? 'ste' : 'de';
    },
    currency: {
        symbol: '€ '
    }
};

numeral.register('locale', 'nl-be', locale);

export default locale;
