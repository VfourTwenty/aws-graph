// Right-hand side panel: character bust, header, traits, notes and the selected service's relations.
import { mountCharacter, viewOf } from './character.js';

export function createPanel(app) {
  const { model, state, content } = app;
  const panel = document.getElementById('panel');
  const details = document.getElementById('details');
  let stopChar = null;

  function render() {
    if (stopChar) { stopChar(); stopChar = null; }
    const n = state.selected;
    if (!n) { panel.classList.remove('open'); return; }
    details.innerHTML =
      (n.char ? `<div class="charcard" style="--glow:${model.colorOf(n)}38; --accent:${content.accentOf(n)}"><canvas></canvas></div>` : '')
      + content.header(n, true) + content.traits(n) + content.notesBox(n) + content.relations(n, 'n');
    content.fillNotes(details, n);
    panel.classList.add('open'); panel.scrollTop = 0;
    if (n.char) stopChar = mountCharacter(details.querySelector('.charcard'), viewOf(n.char, 'bust'));
  }

  details.addEventListener('click', e => {
    const ob = e.target.closest('.openpage');
    if (ob) { app.openPage(model.bySlug[ob.dataset.id]); return; }
    const a = e.target.closest('a.n'); if (!a) return;
    app.show(model.bySlug[a.dataset.id]);
  });
  document.getElementById('close').addEventListener('click', () => app.select(null));

  return { render };
}
