// Animated character card: float + breathing + hair/charm sway + glasses glint, all from one image and its mask.
import { CHARACTER } from './config.js';
import { characterVertexShader, characterFragmentShader } from './shaders.js';

/** Which view to show: 'bust' in the side panel (falls back to full), 'full' on the service page. */
export const viewOf = (ch, which) => (which === 'bust' && ch.bust) || ch.full;

const wave = ([a1, f1, p1, a2, f2, p2], t) => a1 * Math.sin(t * f1 + p1) + a2 * Math.sin(t * f2 + p2);

/**
 * Draws `view` ({ image, mask?, pivotY, hairAmp, charmMode, fadeTop }) into the <canvas> inside `card`.
 * Without a mask the character still floats and breathes; hair, charms and glint stay still.
 * Returns stop(), which ends the animation and releases observers.
 */
export function mountCharacter(card, view) {
  const cv = card.querySelector('canvas');
  addDust(card);
  const gl = cv.getContext('webgl', { premultipliedAlpha: true, alpha: true });
  if (!gl) return () => {};
  const load = src => new Promise((ok, err) => { const im = new Image(); im.onload = () => ok(im); im.onerror = err; im.src = src; });
  let alive = true, raf = 0, ro = null;
  const stop = () => { alive = false; cancelAnimationFrame(raf); if (ro) ro.disconnect(); };

  Promise.all([load(view.image), view.mask ? load(view.mask) : null]).then(([img, mask]) => {
    if (!alive) return;
    // canvas = image + padding on every side, scaled so the whole character always fits inside the card.
    // On resize the CSS size follows every frame; the WebGL buffer is re-allocated once the size settles.
    const aspect = img.width / img.height;
    let paint = null, bufT = 0;
    const sizeBuffer = (W, H) => {
      const dpr = Math.min(devicePixelRatio || 1, CHARACTER.maxDpr), bw = Math.round(W * dpr), bh = Math.round(H * dpr);
      if (cv.width === bw && cv.height === bh) return;
      cv.width = bw; cv.height = bh; gl.viewport(0, 0, bw, bh);
      if (paint) paint();
    };
    const fit = now => {
      const maxH = card.clientHeight - 16, maxW = card.clientWidth - 16;
      if (maxH <= 0 || maxW <= 0) return;
      let H = maxH, W = H * aspect; if (W > maxW) { W = maxW; H = W / aspect; }
      W = Math.round(W); H = Math.round(H);
      cv.style.height = H + 'px'; cv.style.width = W + 'px';
      clearTimeout(bufT);
      if (now) sizeBuffer(W, H); else bufT = setTimeout(() => { if (alive) sizeBuffer(W, H); }, CHARACTER.resizeDebounceMs);
    };
    fit(true);
    if (window.ResizeObserver) { ro = new ResizeObserver(() => { if (alive) fit(false); }); ro.observe(card); }

    const prog = createProgram(gl);
    const tex = (im, unit, premul) => {
      const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, premul);
      if (im) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
      else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));   // no mask
      [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    };
    tex(img, 0, true); tex(mask, 1, false);
    const u = name => gl.getUniformLocation(prog, name);
    gl.uniform1i(u('uImg'), 0); gl.uniform1i(u('uMask'), 1);
    gl.uniform2f(u('uSize'), img.width, img.height);
    gl.uniform1f(u('uPivot'), view.pivotY || 0);
    gl.uniform1f(u('uHairAmp'), view.hairAmp || 1);
    gl.uniform1f(u('uPad'), CHARACTER.padding);
    gl.uniform1f(u('uFadeTop'), view.fadeTop || 0.001);
    gl.uniform1f(u('uCharmMode'), view.charmMode === 'float' ? 1 : 0);
    const uT = u('uT'), t0 = performance.now();
    paint = () => {
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uT, (performance.now() - t0) / 1000); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    (function frame() {
      if (!alive) return;
      const t = (performance.now() - t0) / 1000, f = CHARACTER.float;
      paint();
      cv.style.transform = `translate(${wave(f.x, t).toFixed(2)}px, ${wave(f.y, t).toFixed(2)}px) rotate(${wave(f.rot, t).toFixed(3)}deg)`;
      raf = requestAnimationFrame(frame);
    })();
  }).catch(e => console.error('character load failed', e));
  return stop;
}

function addDust(card) {
  for (let i = 0; i < CHARACTER.dust; i++) {
    const d = document.createElement('span'); d.className = 'dust';
    d.style.left = (15 + Math.random() * 70) + '%'; d.style.top = (35 + Math.random() * 60) + '%';
    d.style.animationDuration = (5 + Math.random() * 6) + 's'; d.style.animationDelay = (-Math.random() * 10) + 's';
    card.appendChild(d);
  }
}

function createProgram(gl) {
  const sh = (type, src) => {
    const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o));
    return o;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, characterVertexShader));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, characterFragmentShader));
  gl.linkProgram(prog); gl.useProgram(prog);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  return prog;
}
