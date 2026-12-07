import js from '@eslint/js';
import globals from 'globals';

export default [
    {
        ignores: ['dist/', 'node_modules/', 'docs/', 'coverage/']
    },
    js.configs.recommended,
    {
        languageOptions: {
            ecmaVersion: 'latest',
            sourceType: 'module'
        },
        rules: {
            eqeqeq: 'error',
            'no-var': 'error',
            'prefer-const': 'error',
            'no-unused-vars': ['error', { args: 'none' }]
        }
    },
    {
        files: ['scripts/**', '*.config.js'],
        languageOptions: {
            globals: globals.node
        }
    },
    {
        // the original Numeral.js test suite, kept as it was written
        files: ['tests/**'],
        rules: {
            'no-var': 'off',
            'prefer-const': 'off',
            'no-unused-vars': 'off',
            'no-loss-of-precision': 'off'
        }
    }
];
