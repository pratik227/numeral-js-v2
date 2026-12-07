// numeral-v2 locale : russian (ru)
// author : Anatoli Papirovski : https://github.com/apapirovski

import numeral from '../numeral.js';

const locale = {
    delimiters: {
        thousands: ' ',
        decimal: ','
    },
    abbreviations: {
        thousand: 'тыс.',
        million: 'млн.',
        billion: 'млрд.',
        trillion: 'трлн.'
    },
    ordinal: function () {
        // not ideal, but since in Russian it can taken on
        // different forms (masculine, feminine, neuter)
        // this is all we can do
        return '.';
    },
    currency: {
        symbol: 'руб.'
    }
};

numeral.register('locale', 'ru', locale);

export default locale;
