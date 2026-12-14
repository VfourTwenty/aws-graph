// Checks every service folder before a build or a merge. Run: npm run validate
// Prints every problem it finds (not just the first) and exits 1 if there is any.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSource, slugify, imageSize, ICONS_DIR, ROOT } from './lib/services.mjs';

const HEX = /^#[0-9a-fA-F]{6}$/;
const ICON_KINDS = ['service', 'resource'];
const CHARM_MODES = ['swing', 'float'];

export function validate(src = loadSource()) {
  const errors = [], warnings = [];
  const { categories, exams, services } = src;
  const where = s => `services/${s.slug}`;
  const err = (s, msg) => errors.push(`${where(s)}: ${msg}`);

  for (const [k, c] of Object.entries(categories)) {
    if (!c.name || !c.short || !HEX.test(c.color || '')) errors.push(`categories.json: "${k}" needs name, short and a #rrggbb color`);
  }
  for (const [k, e] of Object.entries(exams)) {
    if (!e.name || !e.short || !e.code) errors.push(`exams.json: "${k}" needs name, short and code`);
  }

  const slugs = new Set(services.map(s => s.slug));
  const names = new Map();
  for (const s of services) {
    const v = s.service;
    if (!v) { err(s, 'missing service.json'); continue; }
    if (typeof v.name !== 'string' || !v.name.trim()) { err(s, '"name" is required'); continue; }
    if (slugify(v.name) !== s.slug) err(s, `folder name must be "${slugify(v.name)}" (the slug of "${v.name}"), it is used in page URLs`);
    if (names.has(v.name)) err(s, `duplicate name "${v.name}" (also in services/${names.get(v.name)})`);
    names.set(v.name, s.slug);
    if (!categories[v.category]) err(s, `unknown category "${v.category}" (see categories.json)`);
    if (typeof v.description !== 'string' || !v.description.trim()) err(s, '"description" is required (one line)');
    if (!Array.isArray(v.exams)) err(s, '"exams" must be an array (use [] for none)');
    else v.exams.filter(e => !exams[e]).forEach(e => err(s, `unknown exam "${e}" (see exams.json)`));

    if (v.icon) {
      if (!v.icon.file || !fs.existsSync(path.join(ICONS_DIR, v.icon.file))) err(s, `icon file icons/${v.icon.file} not found`);
      if (!ICON_KINDS.includes(v.icon.kind)) err(s, `icon.kind must be one of ${ICON_KINDS.join(', ')}`);
      if (!HEX.test(v.icon.color || '')) err(s, 'icon.color must be #rrggbb');
    } else warnings.push(`${where(s)}: no icon (the node uses its category color)`);

    if (!Array.isArray(v.links)) err(s, '"links" must be an array');
    else {
      const seen = new Set();
      v.links.forEach((l, i) => {
        if (!slugs.has(l.to)) err(s, `links[${i}].to "${l.to}" is not a service folder`);
        if (typeof l.label !== 'string' || !l.label.trim()) err(s, `links[${i}] needs a label ("<this> <label> <target>")`);
        const k = l.to + '|' + l.label;
        if (seen.has(k)) err(s, `links[${i}] is a duplicate`);
        seen.add(k);
      });
    }

    if (s.character) validateCharacter(s, err);
  }
  return { errors, warnings };
}

function validateCharacter(s, err) {
  const c = s.character, dir = path.join(s.dir, 'character');
  if (!c.name) err(s, 'character.name is required (e.g. "S3-chan")');
  if (!HEX.test(c.accent || '')) err(s, 'character.accent must be #rrggbb');
  if (!c.full) err(s, 'character.full is required');
  for (const view of ['full', 'bust']) {
    const v = c[view]; if (!v) continue;
    const files = {};
    for (const key of ['image', 'mask']) {
      if (key === 'mask' && !v.mask) continue;   // optional: the character then only floats and breathes
      const f = v[key] && path.join(dir, v[key]);
      if (!f || !fs.existsSync(f)) { err(s, `character.${view}.${key} file not found: ${v[key]}`); continue; }
      files[key] = imageSize(f);
      if (!files[key]) err(s, `character.${view}.${key} must be a PNG or WebP`);
    }
    if (files.image && files.mask && (files.image.width !== files.mask.width || files.image.height !== files.mask.height))
      err(s, `character.${view}: mask is ${files.mask.width}x${files.mask.height} but image is ${files.image.width}x${files.image.height}`);
    if (typeof v.pivotY !== 'number') err(s, `character.${view}.pivotY must be a number (pixels)`);
    if (v.hairAmp !== undefined && typeof v.hairAmp !== 'number') err(s, `character.${view}.hairAmp must be a number`);
    if (v.charmMode !== undefined && !CHARM_MODES.includes(v.charmMode)) err(s, `character.${view}.charmMode must be one of ${CHARM_MODES.join(', ')}`);
  }
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('-mask.json'))) {
    try { JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); } catch (e) { err(s, `character/${f} is not valid JSON (mkmask params)`); }
  }
  if (!Array.isArray(c.traits) || !c.traits.length) err(s, 'character.traits needs at least one { detail, meaning }');
  else c.traits.forEach((t, i) => { if (!t.detail || !t.meaning) err(s, `character.traits[${i}] needs detail and meaning`); });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { errors, warnings } = validate();
  warnings.forEach(w => console.warn('warn  ' + w));
  errors.forEach(e => console.error('error ' + e));
  console.log(errors.length ? `\n${errors.length} error(s)` : `ok: ${fs.readdirSync(path.join(ROOT, 'services')).length} services`);
  process.exit(errors.length ? 1 : 0);
}
