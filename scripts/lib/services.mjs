// Reads the source data (categories.json, exams.json, services/<slug>/...) into one object.
// Shared by build.mjs and validate.mjs so both see exactly the same thing.
import fs from 'node:fs';
import path from 'node:path';

export const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
export const SERVICES_DIR = path.join(ROOT, 'services');
export const ICONS_DIR = path.join(ROOT, 'icons');

/** Same rule the page uses for URLs (#about-<slug>): lowercase, non-alphanumerics → "-". */
export const slugify = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const readJSON = file => {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); }
  catch (e) { throw new Error(`${path.relative(ROOT, file)}: ${e.message}`); }
};

/**
 * @returns {{ categories: object, exams: object, services: Array<{
 *   slug: string, dir: string, service: object, notes: string|null, character: object|null }> }}
 */
export function loadSource() {
  const categories = readJSON(path.join(ROOT, 'categories.json'));
  const exams = readJSON(path.join(ROOT, 'exams.json'));
  const services = fs.readdirSync(SERVICES_DIR, { withFileTypes: true })
    .filter(d => d.isDirectory() && !d.name.startsWith('.') && !d.name.startsWith('_'))
    .map(d => {
      const dir = path.join(SERVICES_DIR, d.name);
      const svcFile = path.join(dir, 'service.json');
      const charFile = path.join(dir, 'character', 'character.json');
      const notesFile = path.join(dir, 'notes.md');
      return {
        slug: d.name,
        dir,
        service: fs.existsSync(svcFile) ? readJSON(svcFile) : null,
        notes: fs.existsSync(notesFile) ? fs.readFileSync(notesFile, 'utf8') : null,
        character: fs.existsSync(charFile) ? readJSON(charFile) : null
      };
    });
  return { categories, exams, services };
}

/** Width/height of a PNG or WebP file from its header (no image library needed). */
export function imageSize(file) {
  const b = fs.readFileSync(file);
  if (b.toString('ascii', 1, 4) === 'PNG') return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
  if (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') {
    const chunk = b.toString('ascii', 12, 16);
    if (chunk === 'VP8X') return { width: 1 + b.readUIntLE(24, 3), height: 1 + b.readUIntLE(27, 3) };
    if (chunk === 'VP8L') {
      const bits = b.readUInt32LE(21);
      return { width: 1 + (bits & 0x3fff), height: 1 + ((bits >> 14) & 0x3fff) };
    }
    if (chunk === 'VP8 ') return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff };
  }
  return null;
}
