// Drag handles: side panel width and the two service page splits. Sizes are remembered in this browser.
import { PANEL, PAGE } from './config.js';
import { store } from './state.js';

const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);

function dragger(handle, onMove, onEnd) {
  handle.addEventListener('pointerdown', e => {
    e.preventDefault(); handle.setPointerCapture(e.pointerId); handle.classList.add('on');
    document.body.classList.add('dragging'); document.body.style.cursor = getComputedStyle(handle).cursor;
    const up = () => {
      handle.classList.remove('on'); document.body.classList.remove('dragging'); document.body.style.cursor = '';
      handle.removeEventListener('pointermove', onMove); handle.removeEventListener('pointerup', up); handle.removeEventListener('pointercancel', up);
      if (onEnd) onEnd();
    };
    handle.addEventListener('pointermove', onMove); handle.addEventListener('pointerup', up); handle.addEventListener('pointercancel', up);
  });
}

export function createLayout(app) {
  const root = document.documentElement.style;
  let panelW = clamp(+store.get('panelW') || PANEL.defaultWidth, PANEL.minWidth, Math.round(innerWidth * PANEL.maxFraction));
  root.setProperty('--pw', panelW + 'px');
  for (const k of ['pgL', 'pgT']) if (store.get(k)) root.setProperty('--' + k, store.get(k));

  let raf = 0;
  dragger(document.getElementById('pdrag'), e => {
    panelW = Math.round(clamp(innerWidth - e.clientX, PANEL.minWidth, innerWidth * PANEL.maxFraction));
    root.setProperty('--pw', panelW + 'px');
    cancelAnimationFrame(raf); raf = requestAnimationFrame(() => app.graph.resize());
  }, () => store.set('panelW', panelW));

  dragger(document.querySelector('.pg-split.v'), e => {
    const r = document.getElementById('page').getBoundingClientRect();
    const pct = clamp((e.clientX - r.left - 16) / (r.width - 32) * 100, PAGE.leftMin, PAGE.leftMax);
    root.setProperty('--pgL', pct.toFixed(1) + '%');
  }, () => store.set('pgL', root.getPropertyValue('--pgL')));

  dragger(document.querySelector('.pg-split.h'), e => {
    const r = document.querySelector('.pg-right').getBoundingClientRect();
    const pct = clamp((e.clientY - r.top) / r.height * 100, PAGE.topMin, PAGE.topMax);
    root.setProperty('--pgT', pct.toFixed(1) + '%');
  }, () => store.set('pgT', root.getPropertyValue('--pgT')));

  return { panelWidth: () => panelW };
}
