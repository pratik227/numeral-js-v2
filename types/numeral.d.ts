/**
 * Type definitions for numeral-v2.
 *
 * This file is the single source: the build writes it to dist/ once for ES modules
 * (numeral.d.mts) and once for CommonJS (numeral.d.cts).
 * The names of @types/numeral (NumeralJSLocale, NumeralJsFormat, ...) are kept.
 */

/**
 * Create a numeral from a number, a bigint, a formatted string or another numeral.
 *
 * @example
 * numeral(1234.5).format('$0,0.00') // "$1,234.50"
 * numeral('1.5k').value()           // 1500
 * numeral(1234.5, { locale: 'de' }).format('0,0.00') // "1.234,50"
 */
declare function numeral(input?: numeral.Input, options?: numeral.InstanceOptions): numeral.Numeral;

declare namespace numeral {
    /** Everything `numeral()` accepts. `null` and `NaN` give a numeral whose value is `null`. */
    type Input = number | bigint | string | Numeral | null | undefined | boolean | object;

    /** A value for the arithmetic methods. `null` and `undefined` count as zero. */
    type Operand = number | bigint | string | Numeral | null | undefined;

    /** The rounding modes of `Intl.NumberFormat`. The default is `halfExpand`. */
    type RoundingMode =
        | 'halfExpand'
        | 'halfEven'
        | 'halfTrunc'
        | 'halfCeil'
        | 'halfFloor'
        | 'ceil'
        | 'floor'
        | 'expand'
        | 'trunc';

    /** `Math.floor`, `Math.ceil`, `Math.round`, `Math.trunc` or your own. */
    type RoundingFunction = (value: number) => number;

    type Rounding = RoundingMode | RoundingFunction;

    interface Numeral {
        /**
         * Format the value with a pattern, e.g. `'0,0.00'`, `'$0.0a'`, `'0%'`, `'0 b'`.
         * Without a pattern, `numeral.options.defaultFormat` is used.
         */
        format(pattern?: string, rounding?: Rounding | null): string;
        /** The numeric value, or `null`. */
        value(): number | null;
        /** What the numeral was created from. */
        input(): any;
        set(value: number | bigint | string): this;
        /** The locale this numeral formats with. */
        locale(): string;
        /** Use a locale for this numeral only. An unknown locale is ignored. */
        locale(key: string | readonly string[]): this;
        add(value: Operand): this;
        subtract(value: Operand): this;
        multiply(value: Operand): this;
        divide(value: Operand): this;
        /** The absolute difference to another value. */
        difference(value: Operand): number;
        clone(): Numeral;
    }

    interface NumeralJSLocale {
        delimiters: {
            thousands: string;
            decimal: string;
        };
        /**
         * The symbols `a` abbreviates with. Besides the four standard units a locale can
         * define its own (`lakh`, `crore`, ...) and give their size in `scale`.
         */
        abbreviations: {
            thousand?: string;
            million?: string;
            billion?: string;
            trillion?: string;
            [unit: string]: string | undefined;
        };
        /** The power of ten of each abbreviation, where it is not 3 / 6 / 9 / 12. `{ lakh: 5, crore: 7 }` */
        scale?: { [unit: string]: number };
        /** Digit group sizes from the right; the last one repeats. `3` by default, `[3, 2]` in India. */
        grouping?: number | readonly number[];
        /** The ten digits of the locale's script, `'۰۱۲۳۴۵۶۷۸۹'` for example. */
        digits?: string | readonly string[];
        ordinal(number: number): string;
        currency: {
            symbol: string;
        };
        /** @deprecated numeral-v2 0.0.x: use `grouping`. */
        regex?: RegExp;
        /** @deprecated numeral-v2 0.0.x: use `scale`. */
        million?: number;
        /** @deprecated numeral-v2 0.0.x: use `scale`. */
        billion?: number;
        /** @deprecated numeral-v2 0.0.x: use `scale`. */
        trillion?: number;
        /** @deprecated numeral-v2 0.0.x: use `scale`. */
        abbreviations_detail?: { [unit: string]: number };
    }

    /** What `numeral.register('locale', ...)` accepts: anything left out is taken from English. */
    type LocaleDefinition = Partial<Omit<NumeralJSLocale, 'delimiters' | 'currency'>> & {
        delimiters?: Partial<NumeralJSLocale['delimiters']>;
        currency?: Partial<NumeralJSLocale['currency']>;
    };

    /** Passed to a format as its fourth argument. */
    interface FormatContext {
        /** The value as an exact decimal string, when a number cannot hold all of its digits. */
        exact?: string;
    }

    interface NumeralJsFormat {
        regexps: {
            /** Patterns this format handles. */
            format?: RegExp | (() => RegExp);
            /** Strings this format can read back. */
            unformat?: RegExp | (() => RegExp);
        };
        format?(value: number | null, pattern: string, rounding: RoundingFunction, context: FormatContext): string;
        unformat?(string: string): number | null;
    }

    interface NumeralJSOptions {
        currentLocale: string;
        /** Printed for 0 instead of formatting it. */
        zeroFormat: string | null;
        /** Printed for null instead of formatting it. */
        nullFormat: string | null;
        defaultFormat: string;
        /** `true`: 0.25 is "25%". `false`: 25 is "25%". */
        scalePercentBy100: boolean;
        /** The default rounding. `null` is `halfExpand`. */
        rounding: Rounding | null;
        /** Replaces the currency symbol of the locale. */
        currencySymbol: string | null;
        /** Print non-breaking spaces, so a number is never wrapped. */
        nonBreakingSpace: boolean;
    }

    /** Options for one numeral: `numeral(value, { locale: 'de', rounding: 'halfEven' })`. */
    interface InstanceOptions extends Partial<Omit<NumeralJSOptions, 'currentLocale'>> {
        locale?: string | readonly string[];
    }

    interface NumeralJSLocales {
        [key: string]: NumeralJSLocale;
    }

    interface NumeralJSFormats {
        [name: string]: NumeralJsFormat;
    }

    /** Helpers for writing formats. */
    interface Helpers {
        /** Format a number, bigint or decimal string with a plain number pattern. */
        numberToFormat(value: number | bigint | string | null, pattern: string, rounding?: Rounding | null): string;
        /** Read a formatted number in the current locale. */
        stringToNumber(string: string): number | null;
        /** `toFixed` that rounds decimals as written: `toFixed(1.005, 2)` is "1.01". */
        toFixed(value: number | bigint | string, maxDecimals: number, rounding?: Rounding | null, optionals?: number): string;
        /** Wrap text so a pattern prints it untouched, e.g. a currency symbol or a unit. */
        literal(text: string): string;
        /** `value * 10^places` as an exact decimal string: `scale(0.07, 2)` is "7". */
        scale(value: number | bigint | string, places: number): string;
        isNaN(value: unknown): boolean;
        includes(string: string, search: string): boolean;
        insert(string: string, subString: string, start: number): string;
        reduce<T, U>(array: ArrayLike<T>, callback: (accumulator: U, current: T, index: number, array: T[]) => U, initialValue?: U): U;
        multiplier(x: number | string): number;
        correctionFactor(...values: Array<number | string>): number;
    }

    // friendlier names for the same types
    type Locale = NumeralJSLocale;
    type Format = NumeralJsFormat;
    type Options = NumeralJSOptions;

    const version: string;
    const options: NumeralJSOptions;
    const locales: NumeralJSLocales;
    const formats: NumeralJSFormats;
    const fn: Numeral;
    const _: Helpers;

    function isNumeral(value: unknown): value is Numeral;

    /** The current locale. */
    function locale(): string;
    /**
     * Set the locale. Falls back to the closest registered one ("de-AT" gives "de") and
     * ignores a locale that is not registered. Returns the locale now in effect.
     */
    function locale(key: string | readonly string[]): string;

    /** The definition of a locale, or of the current one. Throws for an unknown locale. */
    function localeData(key?: string | readonly string[]): NumeralJSLocale;

    function register(type: 'locale', name: string, definition: LocaleDefinition): NumeralJSLocale;
    function register(type: 'format', name: string, definition: NumeralJsFormat): NumeralJsFormat;

    /** Is this string a number as the locale (the current one by default) writes it? */
    function validate(value: string | number, culture?: string): boolean;

    /** Restore the default options. */
    function reset(): void;
    function zeroFormat(format?: string | null): void;
    function nullFormat(format?: string | null): void;
    function defaultFormat(format: string): void;
}

export = numeral;
export as namespace numeral;
