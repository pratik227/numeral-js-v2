// Builds dist/ from src/: ES module, CommonJS and browser (UMD / IIFE) files, plus types.
//
//   dist/numeral.mjs | .cjs | .js | .min.js      the library
//   dist/locales.mjs | .cjs | .min.js            every locale
//   dist/locales/<key>.mjs | .cjs | .min.js      one locale
//
// Locale files do not bundle the library: they import it (or use the `numeral` global),
// so that every file registers on the same numeral.

import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { rollup } from 'rollup';
import terser from '@rollup/plugin-terser';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'src');
const dist = path.join(root, 'dist');
const core = path.join(src, 'numeral.js');
const pkg = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));

const banner = `/*! ${pkg.name} v${pkg.version} | MIT License | ${pkg.homepage.replace('#readme', '')} */`;
const minify = () => terser({ format: { comments: /^!/ } });

/** Build one entry into several outputs. */
async function build(input, outputs, external) {
    const bundle = await rollup({
        input,
        external: external ? (id, importer) => path.resolve(path.dirname(importer || input), id) === core : undefined,
        onwarn(warning) {
            throw new Error(warning.message);
        }
    });

    for (const output of outputs) {
        await bundle.write({ banner, generatedCode: 'es2015', exports: 'default', ...output });
    }

    await bundle.close();
}

/** Outputs for a file that uses numeral without bundling it. `up` leads from the file to dist/. */
function pluginOutputs(file, up) {
    return [
        { file: `${file}.mjs`, format: 'es', paths: { [core]: `${up}numeral.mjs` } },
        { file: `${file}.cjs`, format: 'cjs', paths: { [core]: `${up}numeral.cjs` } },
        { file: `${file}.min.js`, format: 'iife', name: 'numeralLocale', globals: { [core]: 'numeral' }, plugins: [minify()] }
    ];
}

await rm(dist, { recursive: true, force: true });
await mkdir(path.join(dist, 'locales'), { recursive: true });

await build(core, [
    { file: path.join(dist, 'numeral.mjs'), format: 'es' },
    { file: path.join(dist, 'numeral.cjs'), format: 'cjs' },
    { file: path.join(dist, 'numeral.js'), format: 'umd', name: 'numeral' },
    { file: path.join(dist, 'numeral.min.js'), format: 'umd', name: 'numeral', plugins: [minify()] }
]);

// numeral with every locale: exports numeral itself
await build(path.join(src, 'locales.js'), pluginOutputs(path.join(dist, 'locales'), './'), true);

const locales = (await readdir(path.join(src, 'locales'))).filter((file) => file.endsWith('.js')).sort();

await Promise.all(
    locales.map((file) =>
        build(path.join(src, 'locales', file), pluginOutputs(path.join(dist, 'locales', file.slice(0, -3)), '../'), true)
    )
);

// types: one source, written for both module systems
const types = await readFile(path.join(root, 'types', 'numeral.d.ts'), 'utf8');
const commonjsExport = 'export = numeral;\nexport as namespace numeral;\n';

if (!types.endsWith(commonjsExport)) {
    throw new Error('types/numeral.d.ts must end with its CommonJS export.');
}

const exportedTypes = [...types.matchAll(/^ {4}(?:interface|type) (\w+)/gm)].map((match) => match[1]);

await writeFile(path.join(dist, 'numeral.d.cts'), types);
await writeFile(
    path.join(dist, 'numeral.d.mts'),
    types.slice(0, -commonjsExport.length) +
        'export default numeral;\n\n' +
        exportedTypes.map((name) => `export type ${name} = numeral.${name};\n`).join('')
);
await writeFile(
    path.join(dist, 'locale.d.cts'),
    "import numeral = require('./numeral.cjs');\n\ndeclare const locale: numeral.NumeralJSLocale;\n\nexport = locale;\n"
);
await writeFile(
    path.join(dist, 'locale.d.mts'),
    "import type { NumeralJSLocale } from './numeral.mjs';\n\ndeclare const locale: NumeralJSLocale;\n\nexport default locale;\n"
);

// the package is "type": "module"; this makes dist/*.js (the browser builds) load with require() too
await writeFile(path.join(dist, 'package.json'), '{\n  "type": "commonjs"\n}\n');

console.log(`Built ${pkg.name} ${pkg.version}: numeral, locales and ${locales.length} locale files.`);
