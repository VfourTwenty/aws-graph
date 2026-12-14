// HTML shared by the side panel and the service page: header, traits, relation lists, notes.
import { COLORS } from './config.js';
import { markdownToHTML, escapeHTML as esc } from './markdown.js';

const CHEVRON = '<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>';
const ARROW_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17L17 7M9 7h8v8"/></svg>';

export function createContent({ model }) {
  const { categories, exams, byId, colorOf, relsOf } = model;

  const iconImg = (n, cls, alt = '') => n.icon ? `<img class="${cls} ${n.icon.kind}" src="${n.icon.src}" alt="${esc(alt)}">` : '';
  const accentOf = n => (n.char && n.char.accent) || COLORS.characterAccent;
  const examTags = n => n.exams.map(e => exams[e] ? `<span class="exam-tag" title="${esc(exams[e].name)}">${esc(exams[e].code)}</span>` : '').join('');

  /** Title row; withOpenButton adds the "open page" arrow (side panel). */
  function header(n, withOpenButton) {
    const title = withOpenButton
      ? `<div class="ttl"><h2>${esc(n.id)}</h2><button class="openpage" data-id="${n.slug}" title="Open ${esc(n.id)} page" aria-label="Open ${esc(n.id)} page">${ARROW_ICON}</button></div>`
      : `<h2>${esc(n.id)}</h2>`;
    return `<div class="hrow"><div>${title}<div class="cat" style="color:${colorOf(n)}">● ${esc(categories[n.cat].name)}${examTags(n)}</div></div>
      ${iconImg(n, 'svc-ico', withOpenButton ? `${n.id} icon` : '')}</div>
      <p class="desc">${esc(n.desc)}</p>`;
  }

  // folded by default: click "Reading <name>" to see what each detail of the art means
  const traits = n => n.char
    ? `<details class="reading"><summary><h3>Reading ${esc(n.char.name)}${CHEVRON}</h3></summary>`
      + `<ul class="traits" style="--accent:${accentOf(n)}">${n.char.traits.map(t => `<li><b>${esc(t.detail)}</b>: ${esc(t.meaning)}</li>`).join('')}</ul></details>`
    : '';

  const notesBox = n => `<div class="md" data-notes style="--accent:${colorOf(n)}"></div>`;

  /** linkClass: 'n' in the side panel, 'pn' on the service page (different click handlers). */
  function relations(n, linkClass) {
    const { out, inc, self } = relsOf(n);
    const a = id => `<a class="${linkClass}" data-id="${byId[id].slug}">${esc(id)}</a>`;
    const me = `<b>${esc(n.id)}</b>`, lbl = r => `<span class="lbl">${esc(r.label)}</span>`;
    return (out.length ? `<h3><span style="color:${COLORS.outgoing}">●</span> ${esc(n.id)} → others (${out.length})</h3><ul>${out.map(r => `<li>${me} ${lbl(r)} → ${a(r.t)}</li>`).join('')}</ul>` : '')
      + (inc.length ? `<h3><span style="color:${COLORS.incoming}">●</span> Others → ${esc(n.id)} (${inc.length})</h3><ul>${inc.map(r => `<li>${a(r.s)} ${lbl(r)} → ${me}</li>`).join('')}</ul>` : '')
      + (self.length ? `<h3>With itself</h3><ul>${self.map(r => `<li>${me} ${lbl(r)} another ${esc(n.id)}</li>`).join('')}</ul>` : '');
  }

  // notes are fetched on first view and kept
  const cache = {};
  const loadNotes = n => {
    if (!n.notes) return Promise.resolve(null);
    return (cache[n.slug] ||= fetch(n.notes).then(r => (r.ok ? r.text() : null)).catch(() => null));
  };
  function fillNotes(root, n) {
    const box = root.querySelector('.md[data-notes]'); if (!box) return;
    loadNotes(n).then(t => { if (!box.isConnected) return; if (t) box.innerHTML = markdownToHTML(t); else box.remove(); });
  }

  return { header, traits, notesBox, relations, fillNotes, accentOf, iconImg };
}
