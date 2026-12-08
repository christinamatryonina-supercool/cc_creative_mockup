// Builds the Data App module.
//
//   npm run build     -> ../../extensions/reporting_suite_creative.js  (one classic IIFE script, served by manifest.lkml)
//   npm run preview   -> preview/bundle.js with mock data, opened at http://localhost:5180
//
// Classic script, not an ES module: Looker loads manifest application files as plain scripts.
// The bundle is committed: Looker serves the file straight from the LookML repo.
import * as esbuild from 'esbuild';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const preview = process.argv.includes('--preview');
const watch = process.argv.includes('--watch');

const options = {
  entryPoints: [path.join(here, 'src', preview ? 'preview.js' : 'data-app.js')],
  outfile: preview
    ? path.join(here, 'preview', 'bundle.js')
    : path.join(here, '..', '..', 'extensions', 'reporting_suite_creative.js'),
  bundle: true,
  format: 'iife',
  target: 'es2020',
  minify: !preview,
  sourcemap: false,
  legalComments: 'none',
  loader: { '.css': 'text', '.svg': 'text' },
  banner: { js: '/* Reporting Suite · Creative: Looker extension bundle. Built by apps/reporting-suite-creative/build.mjs; do not edit. */' },
  logLevel: 'info',
};

if (watch) {
  const ctx = await esbuild.context(options);
  await ctx.watch();
  console.log('watching…');
} else {
  const r = await esbuild.build({ ...options, metafile: true });
  const out = Object.entries(r.metafile.outputs)[0];
  console.log(`built ${path.relative(here, out[0])} (${(out[1].bytes / 1024).toFixed(0)} KB)`);
}
