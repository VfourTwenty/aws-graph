// The 3D graph: nodes, highlighted links, the ambient web, idle drift, camera moves and the render loop.
import ForceGraph3D from '3d-force-graph';
import SpriteText from 'three-spritetext';
import * as THREE from 'three';
import { MOTION, LAYOUT, NODE, LINK, COLORS, AMBIENT, CAMERA, PANEL, PAN } from './config.js';
import { idOf } from './model.js';
import { linkVertexShader, linkFragmentShader, ambientVertexShader, ambientFragmentShader } from './shaders.js';

export function createGraph(app) {
  const { model, state, isHidden, linkVisible, touches } = app;
  const { nodes, links, byId, colorOf } = model;
  const TIME = { value: 0 };
  const setLayer = (o, on) => o.traverse(c => (on ? c.layers.enable(0) : c.layers.disable(0)));
  const labelVisible = l => !state.manyLinks || l === state.hoverLink ||
    (!!state.hoverNode && state.hoverNode !== state.selected &&
      (idOf(l.source) === state.hoverNode.id || idOf(l.target) === state.hoverNode.id));

  const el = document.getElementById('graph');
  const Graph = ForceGraph3D()(el)
    .graphData({ nodes, links })
    .backgroundColor(COLORS.background)
    .showNavInfo(false)
    .enableNodeDrag(false)
    .nodeRelSize(1)
    .nodeVal(n => n.r ** 3)
    .nodeLabel(n => (state.selected ? '' : `<b>${n.id}</b><br>${n.desc}`))
    .nodeThreeObject(makeNode)
    .nodeVisibility(n => !isHidden(n))
    .linkVisibility(linkVisible)
    .linkLabel(l => `<b>${idOf(l.source)}</b> → ${l.label} → <b>${idOf(l.target)}</b>`)
    .linkThreeObjectExtend(false)
    .linkThreeObject(makeLink)
    .linkPositionUpdate((g, _, l) => { placeLink(l); return true; })
    .onNodeClick(n => app.select(n === state.selected ? null : n))
    .onNodeHover(n => { state.hoverNode = n; el.style.cursor = n ? 'pointer' : ''; applyHover(); })
    .onLinkHover(l => { state.hoverLink = l; })
    .onBackgroundClick(() => app.select(null));
  Graph.d3Force('charge').strength(LAYOUT.charge);
  Graph.d3Force('link').distance(LAYOUT.linkDistance);
  const cam = Graph.camera();
  // animation state for every node up front: a node hidden by a filter at load gets its 3D object only when shown
  const look = { op: NODE.opacity, top: 1, sc: 1, lk: 1, halo: 0 };
  nodes.forEach(n => { n.cur = { ...look }; n.tgt = { ...look }; });

  // ---------- objects ----------
  function makeNode(n) {
    const g = new THREE.Group();
    const color = colorOf(n);
    const mat = new THREE.MeshLambertMaterial({ color, transparent: true, opacity: NODE.opacity });
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(n.r, 24, 16), mat);
    const haloMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
    const halo = new THREE.Mesh(new THREE.RingGeometry(n.r * NODE.halo.inner, n.r * NODE.halo.outer, 64), haloMat);
    const glowMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false });
    const glow = new THREE.Mesh(new THREE.SphereGeometry(n.r * NODE.glow.radius, 24, 16), glowMat);
    const txt = new SpriteText(n.id);
    txt.textHeight = NODE.label.height; txt.color = NODE.label.color; txt.fontWeight = NODE.label.weight;
    txt.position.y = n.r + NODE.label.gap; txt.material.depthWrite = false;
    g.add(glow); g.add(sphere); g.add(halo); g.add(txt);
    Object.assign(n, { __g: g, __mat: mat, __txt: txt, __halo: halo, __haloMat: haloMat, __glowMat: glowMat, __base: txt.scale.clone() });
    return g;
  }

  function makeLink(l) {
    const g = new THREE.Group();
    const mat = new THREE.ShaderMaterial({
      uniforms: { uTime: TIME, uLen: { value: 1 }, uColor: { value: new THREE.Color(COLORS.incoming) },
        uAlpha: { value: 0 }, uReveal: { value: 0 }, uFromEnd: { value: 0 },
        uDashSpeed: { value: LINK.dash.speed }, uDashPeriod: { value: LINK.dash.period }, uDashOn: { value: LINK.dash.on } },
      vertexShader: linkVertexShader, fragmentShader: linkFragmentShader,
      transparent: true, depthWrite: false
    });
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(LINK.tubeRadius, LINK.tubeRadius, 1, 8, 1, true), mat);
    const coneMat = new THREE.MeshBasicMaterial({ color: COLORS.incoming, transparent: true, opacity: 0, depthWrite: false });
    const cone = new THREE.Mesh(new THREE.ConeGeometry(LINK.cone.radius, LINK.cone.length, 14), coneMat);
    const s = new SpriteText(l.label);
    s.color = COLORS.labelText; s.backgroundColor = COLORS.labelBg;
    s.padding = 1.2; s.borderRadius = 2; s.textHeight = LINK.labelHeight; s.material.depthWrite = false; s.material.opacity = 0;
    g.add(tube); g.add(cone); g.add(s);
    Object.assign(l, { __g: g, __sprite: s, __sbase: s.scale.clone(), __tube: tube, __cone: cone, __mat: mat, __coneMat: coneMat,
      alpha: 0, reveal: 0, lab: 0 });
    g.visible = false; setLayer(g, false);
    return g;
  }

  // ---------- link geometry (nodes only drift a little around their layout spot) ----------
  const V = () => new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  function placeLink(l) {
    const sn = byId[idOf(l.source)], tn = byId[idOf(l.target)];
    if (!l.__tube || sn.x === undefined) return;
    const S = V().set(sn.x, sn.y, sn.z), E = V().set(tn.x, tn.y, tn.z);
    const dir = E.clone().sub(S); const full = dir.length() || 1; dir.divideScalar(full);
    const gap = n => n.r * n.cur.sc * (n === state.selected ? NODE.linkGapSelected : 1);
    const a = S.clone().addScaledVector(dir, gap(sn)), tip = E.clone().addScaledVector(dir, -(gap(tn) + 0.4));
    const coneBase = tip.clone().addScaledVector(dir, -LINK.cone.length);
    const len = Math.max(coneBase.distanceTo(a), 0.01);
    const q = new THREE.Quaternion().setFromUnitVectors(Y, dir);
    l.__tube.position.copy(a).add(coneBase).multiplyScalar(0.5);
    l.__tube.quaternion.copy(q); l.__tube.scale.set(1, len, 1);
    l.__mat.uniforms.uLen.value = len;
    l.__cone.position.copy(tip).addScaledVector(dir, -LINK.cone.length / 2); l.__cone.quaternion.copy(q);
    l.__sprite.position.copy(S).addScaledVector(dir, full * (sn === state.selected ? LINK.labelAt.out : LINK.labelAt.in));
  }

  // ---------- targets (what things should look like); the render loop eases toward them ----------
  function retarget() {
    const { selected, neighbors } = state;
    neighbors.clear();
    if (selected) links.forEach(l => { if (touches(l) && linkVisible(l)) { neighbors.add(idOf(l.source)); neighbors.add(idOf(l.target)); } });
    state.manyLinks = selected ? links.filter(l => touches(l) && linkVisible(l)).length > LINK.manyThreshold : false;
    nodes.forEach(n => {
      const isSel = selected && n.id === selected.id, isNb = neighbors.has(n.id), dim = selected && !isSel && !isNb;
      n.sc0 = isSel ? NODE.selectedScale : 1;
      Object.assign(n.tgt, { op: dim ? NODE.dimOpacity : NODE.opacity, top: dim ? NODE.dimLabelOpacity : 1, sc: n.sc0,
        lk: isSel ? state.labelScale * NODE.label.selectedScale : isNb ? state.labelScale : 1, halo: isSel ? 1 : 0 });
    });
    links.forEach(l => {
      if (!l.__mat) return;
      const on = touches(l) && linkVisible(l);
      if (on && l.alpha < 0.02) l.reveal = 0;            // start a fresh "draw-in"
      l.on = on;
      const out = idOf(l.source) === selected?.id;
      const c = out ? COLORS.outgoing : COLORS.incoming;
      if (on) { l.__mat.uniforms.uColor.value.set(c); l.__coneMat.color.set(c); l.__mat.uniforms.uFromEnd.value = out ? 0 : 1; }
    });
    Graph.nodeLabel(Graph.nodeLabel());
    applyHover();
  }

  // ---------- hover: brighten the node's own connections, no focus/dim ----------
  function applyHover() {
    const h = !state.selected && state.hoverNode && !isHidden(state.hoverNode) ? state.hoverNode : null;
    nodes.forEach(n => { n.tgt.sc = (n.sc0 || 1) * (n === h ? NODE.hoverScale : 1); });
    if (!amb) return;
    links.forEach((l, i) => {
      const s = idOf(l.source), t = idOf(l.target);
      l.hotT = h && (s === h.id || t === h.id) ? 1 : 0;
      if (l.hotT) {
        const c = new THREE.Color(s === h.id ? COLORS.outgoing : COLORS.incoming);
        for (let j = 0; j < 2; j++) amb.col.set([c.r, c.g, c.b], (i * 2 + j) * 3);
      }
    });
    amb.geo.attributes.aCol.needsUpdate = true;
  }

  /** Re-apply category / exam filters. */
  function refreshVisibility() {
    Graph.nodeVisibility(Graph.nodeVisibility()).linkVisibility(Graph.linkVisibility());
    retarget();
  }

  // ---------- ambient web: every connection as a faint 1px line, brighter the closer the camera is ----------
  let amb = null;
  function buildAmbient(R) {
    const L = links.length, geo = new THREE.BufferGeometry();
    const pos = new Float32Array(L * 6), col = new Float32Array(L * 6), hot = new Float32Array(L * 2), on = new Float32Array(L * 2);
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aCol', new THREE.BufferAttribute(col, 3));
    geo.setAttribute('aHot', new THREE.BufferAttribute(hot, 1));
    geo.setAttribute('aOn', new THREE.BufferAttribute(on, 1));
    const mat = new THREE.ShaderMaterial({
      uniforms: { uAmb: { value: 1 }, uNear: { value: R * AMBIENT.near }, uFar: { value: R * AMBIENT.far },
        uBase: { value: new THREE.Color(COLORS.ambient) }, uMinA: { value: AMBIENT.minAlpha },
        uMaxA: { value: AMBIENT.maxAlpha }, uHotA: { value: AMBIENT.hoverAlpha } },
      vertexShader: ambientVertexShader, fragmentShader: ambientFragmentShader,
      transparent: true, depthWrite: false
    });
    const lines = new THREE.LineSegments(geo, mat);
    lines.frustumCulled = false; lines.renderOrder = -1;
    Graph.scene().add(lines);
    amb = { geo, pos, col, hot, on, mat, f: 1 };
    links.forEach(l => { l.hot = 0; l.hotT = 0; });
  }
  function updateAmbient(k) {
    amb.f += ((state.selected ? 0 : 1) - amb.f) * k;
    amb.mat.uniforms.uAmb.value = amb.f;
    const kh = Math.min(1, k * 1.6);
    links.forEach((l, i) => {
      const a = byId[idOf(l.source)], b = byId[idOf(l.target)];
      amb.pos.set([a.x, a.y, a.z, b.x, b.y, b.z], i * 6);
      l.hot += ((state.selected ? 0 : l.hotT) - l.hot) * kh;
      amb.hot[i * 2] = amb.hot[i * 2 + 1] = l.hot;
      amb.on[i * 2] = amb.on[i * 2 + 1] = linkVisible(l) ? 1 : 0;
    });
    const at = amb.geo.attributes;
    at.position.needsUpdate = at.aHot.needsUpdate = at.aOn.needsUpdate = true;
  }

  // ---------- idle drift: each node wanders around its layout spot; settles while one is selected ----------
  let drift = 1;
  const rnd = (a, b) => a + Math.random() * (b - a);
  function seedDrift() {
    nodes.forEach(n => {
      n.bx = n.x; n.by = n.y; n.bz = n.z;
      n.dw = [0, 1, 2].map(() => [rnd(...MOTION.slowFreq), rnd(0, 6.28), rnd(...MOTION.fastFreq), rnd(0, 6.28)]);
    });
  }
  function updateDrift(s, k) {
    drift += ((state.selected ? 0 : 1) - drift) * k * MOTION.settle;
    const A = MOTION.drift * drift, [w1, w2] = MOTION.waveMix;
    nodes.forEach(n => {
      const o = n.dw.map(([f1, p1, f2, p2]) => A * (Math.sin(s * f1 + p1) * w1 + Math.sin(s * f2 + p2) * w2));
      n.x = n.fx = n.bx + o[0]; n.y = n.fy = n.by + o[1]; n.z = n.fz = n.bz + o[2];
      if (n.__g) n.__g.position.set(n.x, n.y, n.z);
    });
  }

  // ---------- render loop: smooth easing for everything ----------
  let last = performance.now();
  function tick(t) {
    const dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
    TIME.value = t / 1000;
    const k = 1 - Math.exp(-dt * MOTION.easing);
    if (state.ready) {
      updateDrift(t / 1000 * MOTION.speed, k);
      nodes.forEach(n => easeNode(n, k, t));
      links.forEach(l => easeLink(l, k, dt));
      if (amb) updateAmbient(k);
    }
    requestAnimationFrame(tick);
  }
  // Label above the node, then pulled toward the camera along its view direction until it sits in front of
  // the sphere's nearest point. Depth is measured along that axis (not along the line to the camera), so this
  // works for off-center and very close nodes too. Still depth-tested: any nearer node covers the label.
  const fwd = new THREE.Vector3(), lab = new THREE.Vector3();
  function placeLabel(n) {
    if (!n.__g.visible) return;
    cam.getWorldDirection(fwd);                                   // unit vector the camera looks along
    lab.set(0, n.r + NODE.label.gap, 0);                          // above the node (local units; the group is only scaled)
    lab.addScaledVector(fwd, -(lab.dot(fwd) + n.r * NODE.label.towardCamera));
    n.__txt.position.copy(lab);
  }
  function easeNode(n, k, t) {
    if (!n.__g) return;
    const c = n.cur, g = n.tgt;
    for (const key in g) c[key] += (g[key] - c[key]) * k;
    n.__mat.opacity = c.op;
    n.__txt.material.opacity = c.top;
    n.__g.scale.setScalar(c.sc);
    n.__txt.scale.copy(n.__base).multiplyScalar(c.lk / c.sc);
    placeLabel(n);
    n.__haloMat.opacity = NODE.halo.opacity * c.halo; n.__glowMat.opacity = NODE.glow.opacity * c.halo;
    n.__halo.visible = c.halo > 0.01;
    if (n.__halo.visible) {
      n.__halo.scale.setScalar(1 + Math.sin(t / NODE.halo.pulseMs) * NODE.halo.pulse);
      n.__halo.quaternion.copy(cam.quaternion);
    }
  }
  function easeLink(l, k, dt) {
    if (!l.__mat) return;
    l.alpha += ((l.on ? 1 : 0) - l.alpha) * k;
    if (l.on) l.reveal = Math.min(1, l.reveal + dt / LINK.revealSeconds);
    const vis = l.alpha > 0.01;
    if (vis !== l.__g.visible) { l.__g.visible = vis; setLayer(l.__g, vis && l.on); }
    if (!vis) { if (!l.on) l.reveal = 0; return; }
    const r = 1 - Math.pow(1 - l.reveal, 3);                   // ease-out
    l.__mat.uniforms.uAlpha.value = l.alpha;
    l.__mat.uniforms.uReveal.value = r;
    const coneShown = l.__mat.uniforms.uFromEnd.value > 0.5 ? 1 : Math.max(0, (r - 0.85) / 0.15);
    l.__coneMat.opacity = 0.95 * l.alpha * coneShown;
    l.lab += (((l.on && labelVisible(l)) ? 1 : 0) - l.lab) * k;
    l.__sprite.material.opacity = l.lab * l.alpha * Math.min(1, r * 1.5);
    l.__sprite.scale.copy(l.__sbase).multiplyScalar(state.labelScale);
    placeLink(l);
  }
  requestAnimationFrame(tick);

  // ---------- size: leave room for the side panel ----------
  function resize() {
    const narrow = innerWidth <= PANEL.narrowBreakpoint, open = !!state.selected;
    el.style.right = (open && !narrow) ? app.layout.panelWidth() + 'px' : '0';
    el.style.bottom = (open && narrow) ? PANEL.mobileHeight : '0';
    Graph.width(el.clientWidth).height(el.clientHeight);
  }
  window.addEventListener('resize', resize);
  resize();

  // ---------- camera ----------
  const easeInOut = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  let camAnim = 0;
  function flyTo(pos, look, ms = CAMERA.flyMs) {
    const id = ++camAnim, ctr = Graph.controls();
    const p0 = cam.position.clone(), l0 = ctr.target.clone();
    const p1 = new THREE.Vector3(pos.x, pos.y, pos.z), l1 = new THREE.Vector3(look.x, look.y, look.z);
    const t0 = performance.now();
    (function step() {
      if (id !== camAnim) return;
      const p = easeInOut(Math.min(1, (performance.now() - t0) / ms));
      cam.position.lerpVectors(p0, p1, p);
      ctr.target.lerpVectors(l0, l1, p);
      cam.lookAt(ctr.target);
      if (p < 1) requestAnimationFrame(step);
    })();
  }
  /** Camera distance that frames a node and its visible neighbours. */
  function frameDistance(n) {
    let spread = 0;
    state.neighbors.forEach(id => { const m = byId[id]; if (m !== n) spread = Math.max(spread, Math.hypot(m.x - n.x, m.y - n.y, m.z - n.z)); });
    return Math.min(Math.max(spread * CAMERA.focusSpread, CAMERA.minDistance), CAMERA.maxDistance);
  }
  /** Call before retarget() when the selection changes: sets neighbours and the label scale for the new camera distance. */
  function prepareSelection(n) {
    state.neighbors.clear();
    if (!n) { state.labelScale = 1; return; }
    links.forEach(l => { if (touches(l) && linkVisible(l)) { state.neighbors.add(idOf(l.source)); state.neighbors.add(idOf(l.target)); } });
    state.labelScale = Math.min(Math.max(1, frameDistance(n) / CAMERA.labelScaleDistance), CAMERA.maxLabelScale);
  }
  function focus(n) {
    const d = frameDistance(n), ctr = Graph.controls().target;
    const vx = cam.position.x - ctr.x, vy = cam.position.y - ctr.y, vz = cam.position.z - ctr.z, vl = Math.hypot(vx, vy, vz) || 1;
    flyTo({ x: n.x + vx / vl * d, y: n.y + vy / vl * d, z: n.z + vz / vl * d }, { x: n.x, y: n.y, z: n.z });
  }
  const fitAll = (ms = CAMERA.fitMs) => Graph.zoomToFit(ms, LAYOUT.fitPadding);

  // ---------- 2D pan, canvas-style: Shift + scroll, or Shift + drag with the wheel (middle button) pressed ----------
  // Moves the camera and its orbit target together within the screen plane, so nothing zooms or rotates.
  // Listeners run in the capture phase on the container, before the trackball controls on the canvas see the event.
  const right = new THREE.Vector3(), up = new THREE.Vector3(), shift = new THREE.Vector3();
  function panBy(dxPx, dyPx) {               // + = view slides right / down (content moves left / up)
    camAnim++;                               // cancel a running fly-to
    const ctr = Graph.controls();
    const dist = cam.position.distanceTo(ctr.target);
    const unitsPerPx = 2 * dist * Math.tan((cam.fov * Math.PI / 180) / 2) / el.clientHeight;
    right.setFromMatrixColumn(cam.matrixWorld, 0);
    up.setFromMatrixColumn(cam.matrixWorld, 1);
    shift.copy(right).multiplyScalar(dxPx * unitsPerPx).addScaledVector(up, -dyPx * unitsPerPx);
    cam.position.add(shift); ctr.target.add(shift);
  }
  el.addEventListener('wheel', e => {
    if (!e.shiftKey) return;
    e.preventDefault(); e.stopPropagation();
    const k = (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? el.clientHeight : 1) * PAN.wheelSpeed;
    // a mouse wheel with Shift scrolls sideways (deltaX) in most browsers; a trackpad sends both axes
    panBy(e.deltaX * k, e.deltaY * k);
  }, { capture: true, passive: false });
  let drag = null;
  el.addEventListener('pointerdown', e => {
    if (e.button !== 1 || !e.shiftKey) return;
    e.preventDefault(); e.stopPropagation();  // no browser autoscroll, no trackball zoom
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
    el.setPointerCapture(e.pointerId); el.style.cursor = 'grabbing';
  }, true);
  el.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    e.stopPropagation();
    panBy(-(e.clientX - drag.x) * PAN.dragSpeed, -(e.clientY - drag.y) * PAN.dragSpeed);   // content follows the cursor
    drag.x = e.clientX; drag.y = e.clientY;
  }, true);
  const endDrag = e => {
    if (!drag || e.pointerId !== drag.id) return;
    e.stopPropagation(); drag = null; el.style.cursor = '';
  };
  el.addEventListener('pointerup', endDrag, true);
  el.addEventListener('pointercancel', endDrag, true);
  el.addEventListener('auxclick', e => { if (e.button === 1 && e.shiftKey) e.preventDefault(); }, true);

  // ---------- boot: pre-compute the layout, then freeze it ----------
  function onReady(cb) {
    let first = true;
    Graph.warmupTicks(LAYOUT.warmupTicks).cooldownTicks(0).onEngineStop(() => {
      if (!first) return; first = false;
      nodes.forEach(n => { n.fx = n.x; n.fy = n.y; n.fz = n.z; });
      seedDrift();
      const N = nodes.length;
      const cx = nodes.reduce((a, n) => a + n.x, 0) / N, cy = nodes.reduce((a, n) => a + n.y, 0) / N, cz = nodes.reduce((a, n) => a + n.z, 0) / N;
      buildAmbient(Math.max(...nodes.map(n => Math.hypot(n.x - cx, n.y - cy, n.z - cz))));
      state.ready = true;
      // The fit measures the nodes' 3D objects, which the library only creates on the first frames it draws.
      // Fitting right away measured nothing but the centre and put the camera inside the middle node.
      const fitWhenDrawn = (tries = 0) => requestAnimationFrame(() => {
        if (nodes.some(n => !isHidden(n) && !n.__g) && tries < 30) return fitWhenDrawn(tries + 1);
        nodes.forEach(n => { if (n.__g) n.__g.position.set(n.x, n.y, n.z); });
        Graph.scene().updateMatrixWorld(true);
        fitAll(0);
        const target = Graph.controls().target;                          // then move in toward the centre
        cam.position.sub(target).multiplyScalar(CAMERA.startDistance).add(target);
        panBy(el.clientWidth * CAMERA.startOffset.x, el.clientHeight * CAMERA.startOffset.y);
        cb();
      });
      fitWhenDrawn();
    });
  }

  return { retarget, applyHover, refreshVisibility, resize, prepareSelection, focus, fitAll, onReady };
}
