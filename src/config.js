// All the tunable numbers in one place. Change a value here, not inside the modules.

/** Which tag the graph shows on first visit. '' = all services. Keys come from exams.json. */
export const DEFAULT_EXAM = '';

/** Idle motion: each node wanders a little around its layout spot. */
export const MOTION = {
  drift: 4,              // how far a node wanders (0 = no motion)
  speed: 0.5,            // overall drift speed (0.2 = lazy, 0.6 = lively)
  slowFreq: [0.1, 0.8],  // random frequency range of the slow wave per axis
  fastFreq: [0.3, 1.6],  // random frequency range of the faster wave per axis
  waveMix: [0.7, 0.3],   // weights of the slow / fast wave (more on the second = more jittery)
  settle: 0.45,          // how fast nodes calm down when one is selected (and wake up after)
  easing: 7              // how fast highlights, fades and scaling catch up (per second, frame-rate independent)
};

/** Force layout. It runs once at load, then freezes. */
export const LAYOUT = {
  charge: -140,          // repulsion between nodes
  linkDistance: 50,      // preferred link length
  warmupTicks: 500,      // simulation steps before the first frame
  fitPadding: 20         // px around the graph on "fit all"
};

export const NODE = {
  baseRadius: 2.5,       // radius = baseRadius + sqrt(connections) * degreeScale
  degreeScale: 0.9,
  opacity: 0.95,
  dimOpacity: 0.07,      // nodes not connected to the selected one
  dimLabelOpacity: 0.06,
  selectedScale: 1.25,
  hoverScale: 1.18,
  linkGapSelected: 1.7,  // links stop this many radii away from the selected node
  label: { height: 4.2, gap: 4, color: '#e8eef6', weight: '600', selectedScale: 1.15,
           towardCamera: 1.02 },   // label sits this many radii toward the camera: clears its own node, nearer nodes still cover it
  halo: { inner: 1.5, outer: 1.62, opacity: 0.9, pulse: 0.05, pulseMs: 700 },
  glow: { radius: 1.35, opacity: 0.22 }
};

export const LINK = {
  tubeRadius: 0.32,
  cone: { radius: 1.3, length: 3.6 },
  dash: { speed: 2.2, period: 5, on: 2.6 },   // moving dashes, in graph units
  revealSeconds: 0.9,    // a highlighted link grows along its length in this time
  labelHeight: 2.2,
  labelAt: { out: 0.62, in: 0.38 },            // label position along the line
  manyThreshold: 10      // more highlighted links than this: show labels only on hover
};

export const COLORS = {
  background: '#0b0e14',
  outgoing: '#ffb84d',   // selected → others
  incoming: '#7fc8ff',   // others → selected
  both: '#d9a8ff',
  ambient: '#8fa6c2',    // the faint web of every connection
  labelText: '#f3f6fa',
  labelBg: 'rgba(11,14,20,0.85)',
  characterAccent: '#b5d35a'
};

/** The faint web of all connections, brighter the closer the camera is. */
export const AMBIENT = { near: 0.15, far: 1.6, minAlpha: 0.055, maxAlpha: 0.34, hoverAlpha: 0.9 };

export const CAMERA = {
  flyMs: 1400,
  fitMs: 1200,
  startDistance: 0.45,   // first view: this fraction of the "fit everything" distance (1 = whole graph, smaller = closer)
  startOffset: { x: 0.15, y: 0 },   // first view slid by this fraction of the screen: +x = look further right, +y = further down
  focusSpread: 2.6,      // camera distance = farthest neighbour × this
  minDistance: 80,
  maxDistance: 520,
  labelScaleDistance: 130,   // label scale = distance / this, capped at maxLabelScale
  maxLabelScale: 2.4
};

/** Shift + scroll / Shift + wheel-button drag: slide the view across the screen (no zoom, no rotation). */
export const PAN = {
  wheelSpeed: 1,         // multiplier for scroll / trackpad deltas
  dragSpeed: 1           // 1 = the graph moves exactly with the cursor
};

export const PANEL = { defaultWidth: 400, minWidth: 320, maxFraction: 0.7, narrowBreakpoint: 800, mobileHeight: '55vh' };

/** Service page split sizes, in % (drag limits). */
export const PAGE = { leftMin: 18, leftMax: 70, topMin: 20, topMax: 80, twoRingsAbove: 14 };

export const CHARACTER = {
  padding: 0.05,         // empty space around the art so swaying hair never gets clipped
  dust: 16,              // floating particles in the card
  resizeDebounceMs: 160,
  maxDpr: 2,
  // idle float of the whole canvas (px / degrees): two sines with unrelated periods,
  // [amplitude, frequency, phase, amplitude, frequency, phase]
  float: { x: [2.5, 0.37, 0, 1.0, 0.91, 1.3], y: [4.0, 0.55, 0, 1.5, 1.23, 0.7], rot: [0.6, 0.29, 0.4, 0.25, 0.77, 0] }
};

export const STORAGE_PREFIX = 'aws-graph.';
export const DATA_URL = document.querySelector('meta[name="data-url"]')?.content || 'data/services.json';
