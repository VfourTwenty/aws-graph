// Entry point: load the data, wire the modules together, handle selection, URL hash and keyboard.
//
// Modules talk through `app`:
//   app.select(n)    select a node (or null): panel, highlight, camera, URL
//   app.show(n)      un-hide it if filtered out, then select it
//   app.openPage(n)  open the full service page
import './styles.css';
import { loadModel } from './model.js';
import { createState } from './state.js';
import { createContent } from './content.js';
import { createLayout } from './layout.js';
import { createGraph } from './graph.js';
import { createPanel } from './panel.js';
import { createPage } from './page.js';
import { createFilters } from './filters.js';
import { createSearch } from './search.js';

async function start() {
  const model = await loadModel();
  const app = { model, ...createState(model) };
  const { state } = app;
  app.content = createContent(app);

  app.setHash = h => { try { history.replaceState(null, '', h || location.pathname + location.search); } catch (e) { /* sandboxed */ } };

  app.select = n => {
    state.selected = n;
    document.body.classList.toggle('sel', !!n);
    app.graph.prepareSelection(n);
    app.graph.retarget();
    app.panel.render();
    app.graph.resize();
    if (n) app.graph.focus(n);              // deselect keeps the camera where it is
    if (!state.pageOpen) app.setHash(n ? '#' + n.slug : '');
  };
  app.show = n => { app.filters.reveal(n); app.select(n); };
  app.openPage = n => app.page.open(n);

  app.layout = createLayout(app);
  app.graph = createGraph(app);
  app.panel = createPanel(app);
  app.page = createPage(app);
  app.filters = createFilters(app);
  app.search = createSearch(app);
  app.filters.apply();

  document.getElementById('clear').addEventListener('click', () => app.select(null));
  document.getElementById('fit').addEventListener('click', () => app.graph.fitAll());
  window.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || app.search.isFocused()) return;
    if (state.pageOpen) app.page.close();
    else if (app.filters.isOpen()) app.filters.close();
    else app.select(null);
  });

  // #<slug> selects a service, #about-<slug> opens its page
  const fromHash = () => {
    const h = location.hash.slice(1);
    if (h.startsWith('about-')) {
      const n = model.bySlug[h.slice(6)];
      if (n) { if (n !== state.selected) app.show(n); if (app.page.current() !== n) app.page.open(n); }
      return;
    }
    if (state.pageOpen) app.page.close(true);
    const n = model.bySlug[h];
    if (n && n !== state.selected) app.show(n);
  };
  // a #about-<slug> link opens its page right away; the graph behind it selects the service once laid out
  const early = location.hash.startsWith('#about-') && model.bySlug[location.hash.slice(7)];
  if (early) app.page.open(early);
  document.documentElement.classList.remove('boot-page');
  app.graph.onReady(() => setTimeout(fromHash, 300));
  window.addEventListener('hashchange', fromHash);
}

start().catch(e => {
  document.documentElement.classList.remove('boot-page');
  console.error(e);
  document.getElementById('graph').innerHTML = `<p class="load-error">Could not load the graph: ${e.message}</p>`;
});
