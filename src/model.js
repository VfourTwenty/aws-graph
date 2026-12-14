// Turns data/services.json into the nodes, links and lookups the rest of the app uses.
import { DATA_URL, NODE } from './config.js';

export async function loadModel() {
  const res = await fetch(DATA_URL);
  if (!res.ok) throw new Error(`could not load ${DATA_URL} (${res.status})`);
  return buildModel(await res.json());
}

/**
 * node: { id (display name), slug, cat, desc, exams, icon?, notes? (url), char? (character.json with urls), r }
 * rel:  one labeled relation { s, t, label } (ids), as written in the service files
 * link: rels merged per direction, what the 3D graph draws { source, target, label }
 */
export function buildModel({ categories, exams, services }) {
  const nodes = services.map(s => ({
    id: s.name, slug: s.slug, cat: s.category, desc: s.description, exams: s.exams || [],
    icon: s.icon || null, notes: s.notes || null, char: s.character || null
  }));
  const byId = Object.fromEntries(nodes.map(n => [n.id, n]));
  const bySlug = Object.fromEntries(nodes.map(n => [n.slug, n]));
  const rels = services.flatMap(s => (s.links || []).map(l => ({ s: s.name, t: bySlug[l.to].id, label: l.label })));

  const merged = {};
  rels.forEach(r => {
    if (r.s === r.t) return;
    (merged[r.s + '>>' + r.t] ||= { source: r.s, target: r.t, labels: [] }).labels.push(r.label);
  });
  const links = Object.values(merged).map(l => ({ ...l, label: l.labels.join(' · ') }));

  const degree = {};
  links.forEach(l => { degree[l.source] = (degree[l.source] || 0) + 1; degree[l.target] = (degree[l.target] || 0) + 1; });
  nodes.forEach(n => { n.r = NODE.baseRadius + Math.sqrt(degree[n.id] || 1) * NODE.degreeScale; });

  const colorOf = n => (n.icon && n.icon.color) || categories[n.cat].color;
  const relsOf = n => ({
    out: rels.filter(r => r.s === n.id && r.t !== n.id),
    inc: rels.filter(r => r.t === n.id && r.s !== n.id),
    self: rels.filter(r => r.s === n.id && r.t === n.id)
  });

  return { categories, exams, nodes, links, rels, byId, bySlug, colorOf, relsOf };
}

/** link.source / link.target are ids before the force layout runs and node objects after. */
export const idOf = x => (typeof x === 'object' ? x.id : x);
