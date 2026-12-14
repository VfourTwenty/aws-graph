// Shared UI state plus the small helpers every module needs.
import { DEFAULT_EXAM, STORAGE_PREFIX } from './config.js';
import { idOf } from './model.js';

/** localStorage that never throws (private mode, blocked storage, sandboxed previews). */
export const store = {
  get: k => { try { return localStorage.getItem(STORAGE_PREFIX + k); } catch (e) { return null; } },
  set: (k, v) => { try { localStorage.setItem(STORAGE_PREFIX + k, v); } catch (e) { /* ignore */ } }
};

export function createState(model) {
  const savedExam = store.get('exam');
  const state = {
    selected: null,          // node shown in the side panel
    hoverNode: null,
    hoverLink: null,
    labelScale: 1,           // link/neighbour label size, grows with camera distance
    manyLinks: false,        // selected node has many links: labels only on hover
    ready: false,            // layout done
    pageOpen: false,
    exam: savedExam !== null && (savedExam === '' || model.exams[savedExam]) ? savedExam : DEFAULT_EXAM,
    hiddenCats: new Set(),
    neighbors: new Set()
  };

  const isHidden = n => state.hiddenCats.has(n.cat) || (!!state.exam && !n.exams.includes(state.exam));
  const linkVisible = l => !isHidden(model.byId[idOf(l.source)]) && !isHidden(model.byId[idOf(l.target)]);
  const touches = l => !!state.selected && (idOf(l.source) === state.selected.id || idOf(l.target) === state.selected.id);

  return { state, isHidden, linkVisible, touches };
}
