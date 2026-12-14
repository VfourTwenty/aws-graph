// Filter panel: tags (all / one exam tag, folded by default) and categories (toggle, or "focus" one), plus the node counter.
import { store } from './state.js';
import { escapeHTML as esc } from './markdown.js';

const FOCUS_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>';

export function createFilters(app) {
  const { model, state, isHidden } = app;
  const { categories, exams, nodes } = model;
  const legend = document.getElementById('legend');
  const examBox = document.getElementById('exams');
  const nodeCount = document.getElementById('nodeCount');
  const tagsToggle = document.getElementById('tagsToggle'), tagsSum = document.getElementById('tagsSum');
  const catKeys = Object.keys(categories);

  examBox.innerHTML = [['', 'All services', 'Every service in the graph'], ...Object.entries(exams).map(([k, e]) => [k, e.short, `${e.name} (${e.code})`])]
    .map(([k, label, title]) => `<button class="exam" data-e="${k}" title="${esc(title)}">${esc(label)}</button>`).join('');
  legend.innerHTML = Object.entries(categories).map(([k, c]) =>
    `<div class="chip" data-k="${k}"><i style="background:${c.color}"></i><span>${esc(c.name)}</span><button class="focus" title="Show only ${esc(c.name)} (click again to show all)">${FOCUS_ICON}</button></div>`).join('');

  /** Call after changing state.exam or state.hiddenCats. */
  function apply() {
    legend.querySelectorAll('.chip').forEach(ch => ch.classList.toggle('off', state.hiddenCats.has(ch.dataset.k)));
    examBox.querySelectorAll('.exam').forEach(b => b.classList.toggle('on', b.dataset.e === state.exam));
    tagsSum.textContent = state.exam && exams[state.exam] ? exams[state.exam].short : 'All';   // shown while folded
    const k = nodes.filter(n => !isHidden(n)).length;
    nodeCount.textContent = k + (k === 1 ? ' node' : ' nodes');
    if (!state.ready) return;   // first call at boot: the graph reads isHidden() when it builds
    if (state.selected && isHidden(state.selected)) app.select(null);
    app.graph.refreshVisibility();
  }

  /** Make sure a node is visible: un-hide its category and drop an exam filter it is not in. */
  function reveal(n) {
    let changed = false;
    if (state.hiddenCats.delete(n.cat)) changed = true;
    if (state.exam && !n.exams.includes(state.exam)) { state.exam = ''; store.set('exam', ''); changed = true; }
    if (changed) apply();
  }

  // tags section: folded by default, click the header to open it
  tagsToggle.addEventListener('click', () => {
    const open = examBox.hidden;
    examBox.hidden = !open; tagsToggle.setAttribute('aria-expanded', String(open));
  });
  examBox.addEventListener('click', e => {
    const b = e.target.closest('.exam'); if (!b) return;
    state.exam = b.dataset.e; store.set('exam', state.exam);
    apply();
  });
  legend.addEventListener('click', e => {
    const ch = e.target.closest('.chip'); if (!ch) return;
    const k = ch.dataset.k, hidden = state.hiddenCats;
    if (e.target.closest('.focus')) {
      // focus: show only this category; focus again on the lone visible one shows all
      const alone = !hidden.has(k) && catKeys.every(x => x === k || hidden.has(x));
      hidden.clear();
      if (!alone) catKeys.forEach(x => { if (x !== k) hidden.add(x); });
    } else if (hidden.has(k)) hidden.delete(k); else hidden.add(k);
    apply();
  });

  const tF = document.getElementById('tFilter');
  tF.querySelector('.ico').addEventListener('click', () => { app.search.close(); tF.classList.toggle('open'); });
  tF.querySelector('.ftitle').addEventListener('click', () => tF.classList.remove('open'));
  tF.querySelector('.freset').addEventListener('click', () => { state.hiddenCats.clear(); apply(); });

  return { apply, reveal, isOpen: () => tF.classList.contains('open'), close: () => tF.classList.remove('open') };
}
