// GLSL for the graph links, the ambient web and the animated characters.

// ---------- highlighted link: a tube that grows along its length, with moving dashes ----------
export const linkVertexShader = /* glsl */ `
  varying float vY;
  void main() {
    vY = position.y + 0.5;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`;

export const linkFragmentShader = /* glsl */ `
  uniform float uTime, uLen, uAlpha, uReveal, uFromEnd, uDashSpeed, uDashPeriod, uDashOn;
  uniform vec3 uColor;
  varying float vY;
  void main() {
    float shown = uFromEnd > 0.5 ? step(1.0 - uReveal, vY) : step(vY, uReveal);   // draw-in from the source end
    if (shown < 0.5) discard;
    float m = mod(vY * uLen - uTime * uDashSpeed, uDashPeriod);
    if (m > uDashOn) discard;
    gl_FragColor = vec4(uColor, 0.85 * uAlpha);
    #include <colorspace_fragment>
  }`;

// ---------- ambient web: every connection as a faint line, brighter near the camera ----------
export const ambientVertexShader = /* glsl */ `
  attribute vec3 aCol;
  attribute float aHot, aOn;
  uniform float uAmb, uNear, uFar, uMinA, uMaxA, uHotA;
  uniform vec3 uBase;
  varying float vA;
  varying vec3 vC;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    float prox = 1.0 - smoothstep(uNear, uFar, length(mv.xyz));
    float a = uAmb * mix(uMinA, uMaxA, prox * prox);
    vA = aOn * max(a, aHot * uHotA);
    vC = mix(uBase, aCol, aHot);
    gl_Position = projectionMatrix * mv;
  }`;

export const ambientFragmentShader = /* glsl */ `
  varying float vA;
  varying vec3 vC;
  void main() {
    if (vA < 0.004) discard;
    gl_FragColor = vec4(vC, vA);
    #include <colorspace_fragment>
  }`;

// ---------- character: a still image brought to life with its RGB mask ----------
// mask R = hair / cable sway, G = charms (swing on a pivot, or float), B = glasses glint
export const characterVertexShader = `
  attribute vec2 p;
  varying vec2 vUv;
  void main() { vUv = vec2(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5); gl_Position = vec4(p, 0.0, 1.0); }`;

export const characterFragmentShader = `
  precision mediump float;
  uniform sampler2D uImg, uMask;
  uniform float uT, uPivot, uHairAmp, uPad, uFadeTop, uCharmMode;
  uniform vec2 uSize;
  varying vec2 vUv;
  void main() {
    vec2 uv = (vUv - uPad) / (1.0 - 2.0 * uPad);
    float br = 0.0022 * sin(uT * 1.6);                 // breathing: gentle stretch anchored at the feet
    uv.y = 1.0 - (1.0 - uv.y) / (1.0 + br);
    vec3 m = texture2D(uMask, uv).rgb;
    vec2 px = uv * uSize;
    // hair/cable sway: very low spatial frequency, so whole strands drift together instead of rippling
    vec2 d = m.r * uHairAmp * vec2(sin(uT * 0.85 + px.y * 0.006 + px.x * 0.003) * 3.2 + sin(uT * 1.55 + px.y * 0.013) * 0.9,
                                   sin(uT * 0.7 + px.x * 0.005) * 1.1);
    float ang = 0.05 * sin(uT * 1.8) + 0.015 * sin(uT * 3.3);                    // keychain pendulum
    if (uCharmMode > 0.5) d += m.g * vec2(sin(uT * 0.8) * 1.5, sin(uT * 1.15) * 5.0);   // floating props hover
    else d.x += m.g * ang * max(px.y - uPivot, 0.0);                                    // hanging charms swing
    vec2 suv = uv - d / uSize;
    if (suv.x < 0.0 || suv.x > 1.0 || suv.y < 0.0 || suv.y > 1.0) { gl_FragColor = vec4(0.0); return; }
    vec4 c = texture2D(uImg, suv);
    float e = min(min(suv.x, 1.0 - suv.x), min(suv.y, 1.0 - suv.y));   // soften what the generator cut at the border
    c *= smoothstep(0.0, 0.035, e);
    c *= smoothstep(0.0, uFadeTop, suv.y);                               // longer fade for art cut at the top
    float band = (px.x + px.y * 0.8) - mod(uT * 170.0, 1600.0) + 150.0;  // glasses glint every ~9 s
    c.rgb += m.b * smoothstep(5.0, 0.0, abs(band)) * 0.45 * c.a;
    gl_FragColor = c;
  }`;
