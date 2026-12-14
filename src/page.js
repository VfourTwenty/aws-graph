// Service page (#about-<slug>): full-body art | focused map of the service's connections + notes.
import { COLORS, PAGE } from './config.js';
import { escapeHTML as esc } from './markdown.js';
import { mountCharacter, viewOf } from './character.js';

const W = 1000, H = 560;   // SVG viewBox of the focused map

export function createPage(app) {
  const { model, state, content } = app;
  const { byId, colorOf, relsOf } = model;
  const pageEl = document.getElementById('page');
  let stopChar = null, current = null;

  function focusSVG(n) {
    const { out, inc } = relsOf(n);
    const nb = new Map();   // neighbour id -> { out: [labels], inc: [labels] }
    const entry = id => nb.get(id) || nb.set(id, { out: [], inc: [] }).get(id);
    out.forEach(r => entry(r.t).out.push(r.label));
    inc.forEach(r => entry(r.s).inc.push(r.label));
    const ids = [...nb.keys()].sort((a, b) => byId[a].cat.localeCompare(byId[b].cat) || a.localeCompare(b));
    const cx = W / 2, cy = H / 2, N = ids.length;
    const two = N > PAGE.twoRingsAbove, inner = Math.ceil(N / 2);
    const cut = t => (t.length > 78 ? t.slice(0, 76) + '…' : t);
    let g = '';
    ids.forEach((id, i) => {
      const ring = two ? i % 2 : 0, k = two ? Math.floor(i / 2) : i, cnt = two ? (ring ? N - inner : inner) : N;
      const ang = -Math.PI / 2 + (k + (ring ? 0.5 : 0)) * 2 * Math.PI / Math.max(cnt, 1);
      const rx = two ? (ring ? 440 : 300) : 380, ry = two ? (ring ? 235 : 160) : 205;
      const x = cx + Math.cos(ang) * rx, y = cy + Math.sin(ang) * ry;
      const e = nb.get(id), m = byId[id], both = e.out.length && e.inc.length;
      const col = both ? COLORS.both : e.out.length ? COLORS.outgoing : COLORS.incoming;
      // drawn in the flow direction so the dashes move the right way
      const [x1, y1, x2, y2] = e.out.length ? [cx, cy, x, y] : [x, y, cx, cy];
      const lines = [...e.out.map(l => `${n.id} → ${l} → ${id}`), ...e.inc.map(l => `${id} → ${l} → ${n.id}`)];
      const lx = Math.min(Math.max(cx + (x - cx) * 0.6, 250), W - 250);
      const ly = Math.min(Math.max(cy + (y - cy) * 0.6 + (y < cy ? -6 : 14), 24), H - 12 - lines.length * 16);
      g += `<g class="nb" data-id="${m.slug}">
        <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" class="fl${both ? ' both' : ''}"/>
        <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="hit"/>
        <g class="el" transform="translate(${lx},${ly})"><rect rx="6"/><text>${lines.map((t, j) => `<tspan x="0" dy="${j ? 16 : 0}">${esc(cut(t))}</tspan>`).join('')}</text></g>
        <circle cx="${x}" cy="${y}" r="17" fill="#0e131c" stroke="${colorOf(m)}" stroke-width="2"/>
        ${m.icon ? `<image href="${m.icon.src}" x="${x - 11}" y="${y - 11}" width="22" height="22" class="${m.icon.kind}"/>` : `<circle cx="${x}" cy="${y}" r="7" fill="${colorOf(m)}"/>`}
        <text class="nm" x="${x}" y="${y + (y >= cy ? 34 : -25)}">${esc(id)}</text>
        <title>${esc(id + ': ' + lines.join('  ·  '))}</title></g>`;
    });
    g += `<g class="ctr"><circle cx="${cx}" cy="${cy}" r="40" fill="#0e131c" stroke="${colorOf(n)}" stroke-width="3"/>
      <circle cx="${cx}" cy="${cy}" r="52" fill="none" stroke="${colorOf(n)}" stroke-opacity=".35" class="pulse"/>
      ${n.icon ? `<image href="${n.icon.src}" x="${cx - 24}" y="${cy - 24}" width="48" height="48"/>` : ''}
      <text class="nm big" x="${cx}" y="${cy + 66}">${esc(n.id)}</text></g>`;
    return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet">${g}</svg>
      <div class="legend2"><span><i style="background:${COLORS.outgoing}"></i>${esc(n.id)} → them</span><span><i style="background:${COLORS.incoming}"></i>them → ${esc(n.id)}</span><span><i style="background:${COLORS.both}"></i>both ways</span><span class="hint2">hover a line to read it · click a service to open its page</span></div>`;
  }

  function open(n) {
    if (!n) return;
    current = n; state.pageOpen = true;
    if (stopChar) { stopChar(); stopChar = null; }
    pageEl.style.setProperty('--accent', n.char ? content.accentOf(n) : colorOf(n));
    pageEl.querySelector('.pg-left').innerHTML = n.char
      ? `<div class="charcard pgchar" style="--glow:${colorOf(n)}38; --accent:${content.accentOf(n)}"><canvas></canvas></div>`
      : `<div class="nochar">${content.iconImg(n, '')}<p>No art yet</p></div>`;
    pageEl.querySelector('.pg-graph').innerHTML = focusSVG(n);
    const notes = pageEl.querySelector('.pg-notes');
    notes.innerHTML = content.header(n, false) + content.notesBox(n) + content.traits(n) + content.relations(n, 'pn');
    content.fillNotes(notes, n);
    notes.scrollTop = 0;
    pageEl.classList.add('open'); document.body.classList.add('paged');
    pageEl.querySelectorAll('.nb .el').forEach(el => {       // size label backgrounds to their text
      const b = el.querySelector('text').getBBox(), r = el.querySelector('rect');
      r.setAttribute('x', b.x - 9); r.setAttribute('y', b.y - 5); r.setAttribute('width', b.width + 18); r.setAttribute('height', b.height + 10);
    });
    app.setHash('#about-' + n.slug);
    if (n.char) requestAnimationFrame(() => { if (current === n) stopChar = mountCharacter(pageEl.querySelector('.pgchar'), viewOf(n.char, 'full')); });
  }

  function close(fromHashChange) {
    state.pageOpen = false; current = null;
    if (stopChar) { stopChar(); stopChar = null; }
    pageEl.classList.remove('open'); document.body.classList.remove('paged');
    if (!fromHashChange) app.setHash(state.selected ? '#' + state.selected.slug : '');
  }

  pageEl.addEventListener('click', e => {
    if (e.target.closest('#pgClose')) { close(); return; }
    const t = e.target.closest('.nb, a.pn'); if (!t) return;
    const m = model.bySlug[t.dataset.id];
    app.show(m); open(m);
  });

  return { open, close, current: () => current };
}
