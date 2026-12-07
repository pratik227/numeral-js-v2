// Builds dist/ from src/: ES module, CommonJS and browser (UMD / IIFE) files, plus types.
//
//   dist/numeral.mjs | .cjs | .js | .min.js      the library
//   dist/core.mjs | .cjs                         the library without the built-in formats
//   dist/formats/<name>.mjs | .cjs               one format, for use with core
//   dist/locales.mjs | .cjs | .min.js            every locale
//   dist/locales/<key>.mjs | .cjs | .min.js      one locale
//
// The ES module and CommonJS files share the engine in dist/shared/, and locale files import
// the library (or use the `numeral` global), so that every file registers on the same numeral.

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

// the browser builds: one file with everything
await build(core, [
    { file: path.join(dist, 'numeral.js'), format: 'umd', name: 'numeral' },
    { file: path.join(dist, 'numeral.min.js'), format: 'umd', name: 'numeral', plugins: [minify()] }
]);

// ES modules and CommonJS: the library, the core alone and each format, sharing one engine
const formats = (await readdir(path.join(src, 'formats'))).filter((file) => file.endsWith('.js')).sort();
const modules = await rollup({
    input: {
        numeral: core,
        core: path.join(src, 'core.js'),
        ...Object.fromEntries(formats.map((file) => [`formats/${file.slice(0, -3)}`, path.join(src, 'formats', file)]))
    },
    onwarn(warning) {
        throw new Error(warning.message);
    }
});

for (const [format, extension] of [
    ['es', 'mjs'],
    ['cjs', 'cjs']
]) {
    await modules.write({
        dir: dist,
        format,
        banner,
        generatedCode: 'es2015',
        exports: 'auto',
        entryFileNames: `[name].${extension}`,
        chunkFileNames: `shared/[name].${extension}`
    });
}

await modules.close();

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

// a format is imported for what it does: it registers itself and exports nothing
await writeFile(path.join(dist, 'format.d.mts'), 'export {};\n');
await writeFile(path.join(dist, 'format.d.cts'), 'export {};\n');

// the package is "type": "module"; this makes dist/*.js (the browser builds) load with require() too
await writeFile(path.join(dist, 'package.json'), '{\n  "type": "commonjs"\n}\n');

console.log(`Built ${pkg.name} ${pkg.version}: numeral, core, ${formats.length} formats, locales and ${locales.length} locale files.`);
