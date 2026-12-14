// Search pill: "/" or Ctrl/Cmd+K, arrows + Enter to pick. Searches names and one-line descriptions.
import { escapeHTML as esc } from './markdown.js';

const MAX_HITS = 8;

export function createSearch(app) {
  const { model, content } = app;
  const tS = document.getElementById('tSearch');
  const q = document.getElementById('q'), res = document.getElementById('results');
  let hits = [], hi = 0;

  const open = () => { app.filters.close(); tS.classList.add('open'); document.body.classList.add('searching'); setTimeout(() => q.focus(), 60); render(); };
  const close = () => { tS.classList.remove('open'); document.body.classList.remove('searching'); res.classList.remove('show'); q.value = ''; q.blur(); };
  tS.querySelector('.ico').addEventListener('click', () => (tS.classList.contains('open') ? close() : open()));

  const rank = (n, v) => { const id = n.id.toLowerCase(); return id.startsWith(v) ? 0 : id.includes(v) ? 1 : 2; };
  function render() {
    const v = q.value.trim().toLowerCase();
    if (!v) { res.classList.remove('show'); hits = []; return; }
    hits = model.nodes.filter(n => n.id.toLowerCase().includes(v) || n.desc.toLowerCase().includes(v))
      .sort((a, b) => rank(a, v) - rank(b, v) || a.id.localeCompare(b.id))
      .slice(0, MAX_HITS);
    hi = 0;
    res.innerHTML = hits.length
      ? hits.map((n, i) => `<div data-i="${i}" class="${i === hi ? 'on' : ''}">${content.iconImg(n, 'ri') || `<i style="background:${model.colorOf(n)}"></i>`}${esc(n.id)}<small>${esc(model.categories[n.cat].name)}</small></div>`).join('')
      : '<div style="color:var(--muted);cursor:default">No matching service</div>';
    res.classList.add('show');
  }
  const pick = n => { if (!n) return; close(); app.show(n); };

  q.addEventListener('input', render);
  q.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault(); if (!hits.length) return;
      hi = (hi + (e.key === 'ArrowDown' ? 1 : hits.length - 1)) % hits.length;
      res.querySelectorAll('div[data-i]').forEach((d, i) => d.classList.toggle('on', i === hi));
    } else if (e.key === 'Enter') pick(hits[hi]);
    else if (e.key === 'Escape') { e.stopPropagation(); close(); }
  });
  res.addEventListener('mousedown', e => { const d = e.target.closest('div[data-i]'); if (d) { e.preventDefault(); pick(hits[+d.dataset.i]); } });
  q.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== q && !q.value) close(); }, 150));
  window.addEventListener('keydown', e => {
    if (document.activeElement === q) return;
    if (e.key === '/' || (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey))) { e.preventDefault(); open(); }
  }, true);

  return { open, close, isFocused: () => document.activeElement === q };
}
