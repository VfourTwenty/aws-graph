// Builds the static site into dist/ (what GitHub Pages serves).
//   npm run build   validate → dist/
//   npm run dev     same, then rebuilds on every change and serves http://localhost:8000
//
// dist/
//   index.html               src/index.html with the asset links filled in
//   assets/app.js, app.css    bundled src/ (three.js and 3d-force-graph included)
//   data/services.json        every service.json + character.json, merged and sorted
//   icons/                    copied as is
//   services/<slug>/          notes.md + the character images the JSON points to (never character/src/)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import * as esbuild from 'esbuild';
import { loadSource, ROOT, ICONS_DIR } from './lib/services.mjs';
import { validate } from './validate.mjs';

const DIST = path.resolve(process.env.OUT_DIR || path.join(ROOT, 'dist'));   // OUT_DIR=… to build elsewhere
const SERVE = process.argv.includes('--serve');
const PORT = +(process.env.PORT || 8000);

const hash = buf => crypto.createHash('sha1').update(buf).digest('hex').slice(0, 10);
const copy = (from, to) => { fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(from, to); };
const rel = p => path.relative(DIST, p).split(path.sep).join('/');

// ---------- data: services.json + the files it points to ----------
function buildData() {
  const src = loadSource();
  const { errors, warnings } = validate(src);
  warnings.forEach(w => console.warn('warn  ' + w));
  if (errors.length) {
    errors.forEach(e => console.error('error ' + e));
    if (!SERVE) process.exit(1);
    console.error(`${errors.length} error(s); fix them and save again\n`);
    return false;
  }
  fs.rmSync(path.join(DIST, 'services'), { recursive: true, force: true });
  fs.rmSync(path.join(DIST, 'icons'), { recursive: true, force: true });
  fs.cpSync(ICONS_DIR, path.join(DIST, 'icons'), { recursive: true });

  // versioned URL, so a changed file is never served from an old cache
  const publish = (from, to) => { copy(from, to); return `${rel(to)}?v=${hash(fs.readFileSync(from))}`; };
  const catOrder = Object.keys(src.categories);
  const services = src.services
    .map(({ slug, dir, service, notes, character }) => {
      const out = path.join(DIST, 'services', slug);
      const entry = { slug, ...service };
      if (service.icon) entry.icon = { ...service.icon, src: `icons/${service.icon.file}` };
      if (notes !== null) entry.notes = publish(path.join(dir, 'notes.md'), path.join(out, 'notes.md'));
      if (character) {
        const ch = { ...character };
        for (const view of ['full', 'bust']) {
          if (!character[view]) continue;
          ch[view] = { ...character[view] };
          for (const key of ['image', 'mask']) if (character[view][key])
            ch[view][key] = publish(path.join(dir, 'character', character[view][key]), path.join(out, 'character', character[view][key]));
        }
        entry.character = ch;
      }
      return entry;
    })
    // grouped by category: neighbours in this list start next to each other in the layout
    .sort((a, b) => catOrder.indexOf(a.category) - catOrder.indexOf(b.category) || a.name.localeCompare(b.name));

  const json = JSON.stringify({ categories: src.categories, exams: src.exams, services });
  fs.mkdirSync(path.join(DIST, 'data'), { recursive: true });
  fs.writeFileSync(path.join(DIST, 'data', 'services.json'), json);
  dataVersion = hash(json);
  writeIndex();
  console.log(`data: ${services.length} services, ${services.filter(s => s.character).length} characters`);
  return true;
}

// ---------- index.html: link the bundles and the data with content hashes ----------
let dataVersion = '0';
function writeIndex() {
  const v = f => { const p = path.join(DIST, 'assets', f); return fs.existsSync(p) ? hash(fs.readFileSync(p)) : '0'; };
  const html = fs.readFileSync(path.join(ROOT, 'src', 'index.html'), 'utf8')
    .replace('%APP_CSS%', `assets/app.css?v=${v('app.css')}`)
    .replace('%APP_JS%', `assets/app.js?v=${v('app.js')}`)
    .replace('%DATA_URL%', `data/services.json?v=${dataVersion}`);
  fs.writeFileSync(path.join(DIST, 'index.html'), html);
}

// ---------- code: esbuild ----------
const esbuildOptions = {
  entryPoints: { app: path.join(ROOT, 'src', 'main.js') },
  bundle: true,
  minify: !SERVE,
  sourcemap: SERVE ? 'inline' : false,
  format: 'iife',
  target: 'es2020',
  outdir: path.join(DIST, 'assets'),
  logLevel: 'warning',
  plugins: [{ name: 'index-html', setup: b => b.onEnd(r => { if (!r.errors.length) writeIndex(); }) }]
};

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });
buildData();

if (!SERVE) {
  await esbuild.build(esbuildOptions);
  console.log('built dist/');
} else {
  const ctx = await esbuild.context(esbuildOptions);
  await ctx.watch();
  await ctx.serve({ servedir: DIST, port: PORT });
  let t = 0;
  const again = () => { clearTimeout(t); t = setTimeout(() => { try { buildData(); } catch (e) { console.error(e.message); } }, 150); };
  for (const p of ['services', 'icons', 'categories.json', 'exams.json', 'src/index.html'])
    fs.watch(path.join(ROOT, p), { recursive: true }, again);
  console.log(`dev server: http://localhost:${PORT}  (rebuilds on save, reload the page to see it)`);
}
