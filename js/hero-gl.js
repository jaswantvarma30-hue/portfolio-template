// Hero, drawn in WebGL2.
// - Moving the pointer over the photo tears it into a grid of pixel blocks that slide with the
//   pointer's speed and glow red to pink, then settle (a trail field on a coarse grid).
// - The top and bottom bands of the screen bend the scene like a lens, with a little colour split.
// - The cards are drawn as curved sheets: they curl with the scroll speed.
// The cards stay in the page as invisible buttons, so clicks, focus and screen readers still work.

const T = { size: 1.4, brush: 0.05, strength: 0.7, decay: 0.83, warp: 0.5, blur: 0.02, intensity: 5.5, bloom: 0.05 };
const CR = 0.6, BASE = 202;
const gridFor = (s) => Math.max(8, Math.round(BASE / (CR * s)));
const BRUSH = T.brush * CR, WARP = T.warp * CR;
const P_STR = 0.3, P_SPD = 0.9, P_FALL = 2.6, P_GAIN = 2, P_AXIS = 0.1, P_DIAG = 0.92, GLOW_POW = 1.4;
const RAMP = ['#ff4242', '#ff429e', '#ff295e'];
const QUIET = 0.001, NEAR = 0.2, BAND = 0.12;

const hex = (h) => { const v = parseInt(h.slice(1), 16); return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255]; };
// A brush with a cross cut through it: blocks on the axes stay still unless they sit on a diagonal.
function brushMask(x, y) {
  const axis = +(Math.abs(x) <= P_AXIS || Math.abs(y) <= P_AXIS);
  const d1 = +(1 - Math.abs((x - y) * Math.SQRT1_2) >= P_DIAG), d2 = +(1 - Math.abs((x + y) * Math.SQRT1_2) >= P_DIAG);
  return Math.min(1, 1 - axis + Math.min(1, d1 + d2));
}

class Trail {
  constructor() {
    this.grid = gridFor(T.size);
    this.data = new Float32Array(4 * this.grid * this.grid);
    this.x0 = this.grid; this.x1 = -1; this.y0 = this.grid; this.y1 = -1;
    this.mouse = null; this.prev = null; this.near = { x0: 0, y0: 0, x1: 2, y1: 2 };
    this.dirty = { x0: 0, x1: this.grid - 1, y0: 0, y1: this.grid - 1 };
    this.on = false; this.speed = 0;
    addEventListener('pointermove', (e) => { this.mouse = { x: e.clientX, y: e.clientY }; }, { passive: true });
    const off = () => { this.mouse = null; this.prev = null; };
    document.documentElement.addEventListener('pointerleave', off);
    addEventListener('blur', off);
    addEventListener('pointerup', (e) => e.pointerType !== 'mouse' && off());
  }
  setNear(l, t, r, b, W, H) { this.near = { x0: (l / W - NEAR) * 2, x1: (r / W + NEAR) * 2, y0: (t / H - NEAR) * 2, y1: (b / H + NEAR) * 2 }; }
  pointer() {
    if (!this.mouse) return null;
    const o = this.origin || { left: 0, top: 0, width: innerWidth, height: innerHeight };
    return { x: Math.min(2, Math.max(0, ((this.mouse.x - o.left) / o.width) * 2)), y: Math.min(2, Math.max(0, ((this.mouse.y - o.top) / o.height) * 2)) };
  }
  update(dt, active) {
    this.dirty = { x0: this.grid, x1: -1, y0: this.grid, y1: -1 };
    const f = dt * 60; if (f <= 0) return;
    const p = active ? this.pointer() : null;
    if (p && !this.prev) this.prev = { ...p };
    const vx = p && this.prev ? (p.x - this.prev.x) / f : 0, vy = p && this.prev ? (p.y - this.prev.y) / f : 0;
    if (p) this.prev = { ...p };
    const n = this.near;
    const moving = (vx !== 0 || vy !== 0) && !!p && p.x > n.x0 && p.x < n.x1 && p.y > n.y0 && p.y < n.y1;
    this.speed = moving ? Math.hypot(vx, vy) * 60 : 0;
    if (!moving && this.x0 > this.x1) return;
    const d = this.data, k = T.decay ** f; let peak = 0;
    for (let y = this.y0; y <= this.y1; y++) {
      const end = 4 * (this.x1 + this.grid * y);
      for (let i = 4 * (this.x0 + this.grid * y); i <= end; i += 4) {
        const a = (d[i] *= k), b = (d[i + 1] *= k), c = (d[i + 2] *= k);
        const m = Math.max(Math.abs(a), Math.abs(b), c); if (m > peak) peak = m;
      }
    }
    if (moving) {
      const steps = Math.round(1 / CR);
      for (let s = 1; s <= steps; s++) this.stamp(p.x - vx * f * (1 - s / steps), p.y - vy * f * (1 - s / steps), vx, vy, f, 1 / (CR * steps));
    } else if (peak < QUIET) {
      for (let y = this.y0; y <= this.y1; y++) d.fill(0, 4 * (this.x0 + this.grid * y), 4 * (this.x1 + this.grid * y + 1));
      this.dirty = { x0: this.x0, x1: this.x1, y0: this.y0, y1: this.y1 };
      this.x0 = this.y0 = this.grid; this.x1 = this.y1 = -1; this.on = false;
      return;
    }
    this.on = this.x0 <= this.x1;
    this.dirty = { x0: this.x0, x1: this.x1, y0: this.y0, y1: this.y1 };
  }
  // One dab of the brush at (x, y) in 0..2 screen units, pushed along the pointer's velocity.
  stamp(x, y, vx, vy, f, w = 1) {
    const d = this.data, g = this.grid, r = g * BRUSH;
    const cx = x * 0.5 * g - r * 0.5, cy = (2 - y) * 0.5 * g + r * 0.5;
    const u = (BASE / 2) * vx, v = -vy * (BASE / 2);
    const sp = Math.hypot(u, v) ** P_SPD;
    const pu = Math.sign(u) * Math.abs(u) ** P_SPD, pv = Math.sign(v) * Math.abs(v) ** P_SPD, h = Math.hypot(pu, pv) || 1;
    const dx = pu / h, dy = pv / h;
    const xa = Math.max(0, Math.floor(cx - r)), xb = Math.min(g - 1, Math.ceil(cx + r));
    const ya = Math.max(0, Math.floor(cy - r)), yb = Math.min(g - 1, Math.ceil(cy + r));
    if (xa > xb || ya > yb) return;
    this.x0 = Math.min(this.x0, xa); this.x1 = Math.max(this.x1, xb); this.y0 = Math.min(this.y0, ya); this.y1 = Math.max(this.y1, yb);
    for (let i = xa; i <= xb; i++) for (let j = ya; j <= yb; j++) {
      const ox = i + 0.5 - cx, oy = j + 0.5 - cy, q = ox * ox + oy * oy;
      if (q >= r * r || q <= 0) continue;
      const m = brushMask(ox / r, oy / r) * (1 - Math.sqrt(q) / r) ** P_FALL * P_GAIN;
      if (m <= 0) continue;
      const amt = P_STR * T.strength * m * sp * f * w, at = 4 * (i + g * j);
      d[at] += amt * -dx; d[at + 1] += amt * dy; d[at + 2] = Math.min(1, d[at + 2] + amt);
    }
  }
}

const VS_CARD = `#version 300 es
in vec2 aUv;
uniform vec2 uRes; uniform vec2 uCenter; uniform vec2 uSize; uniform float uScale; uniform vec3 uRot; uniform float uBend; uniform float uPersp;
out vec2 vUv; out float vShade;
void main() {
  vUv = aUv;
  vec3 p = vec3((aUv.x - 0.5) * uSize.x, (aUv.y - 0.5) * uSize.y, 0.0);
  // curl like a sheet of paper: the ends lift towards the viewer when the page moves
  float yy = (aUv.y - 0.5) * 2.0, xx = (aUv.x - 0.5) * 2.0;
  p.z += uBend * uSize.y * 0.55 * (yy * yy - 0.33) + abs(uBend) * uSize.x * 0.12 * (xx * xx - 0.33);
  p.x *= 1.0 - abs(uBend) * 0.06 * (1.0 - yy * yy);
  vShade = 1.0 - abs(uBend) * 0.18 * yy * yy;
  float cz = cos(uRot.z), sz = sin(uRot.z); p = vec3(cz * p.x - sz * p.y, sz * p.x + cz * p.y, p.z);
  float cx = cos(uRot.x), sx = sin(uRot.x); p = vec3(p.x, cx * p.y - sx * p.z, sx * p.y + cx * p.z);
  float cy = cos(uRot.y), sy = sin(uRot.y); p = vec3(cy * p.x + sy * p.z, p.y, -sy * p.x + cy * p.z);
  float k = uPersp / max(uPersp - p.z, 1.0);
  vec2 s = uCenter + p.xy * k * uScale;
  gl_Position = vec4(s.x / uRes.x * 2.0 - 1.0, 1.0 - s.y / uRes.y * 2.0, 0.0, 1.0);
}`;
const FS_CARD = `#version 300 es
precision mediump float;
in vec2 vUv; in float vShade; uniform sampler2D uTex; uniform float uOp; out vec4 o;
void main() { vec4 c = texture(uTex, vUv); o = vec4(c.rgb * vShade, c.a) * uOp; }`;

const VS_QUAD = `#version 300 es
in vec2 aUv; uniform vec4 uRect; uniform vec2 uRes; out vec2 vUv;
void main() { vUv = aUv; vec2 s = uRect.xy + aUv * uRect.zw; gl_Position = vec4(s.x / uRes.x * 2.0 - 1.0, 1.0 - s.y / uRes.y * 2.0, 0.0, 1.0); }`;
const FS_HIM = `#version 300 es
precision highp float;
uniform sampler2D uAvatar; uniform sampler2D uTrail;
uniform vec2 uViewport; uniform vec4 uBox; // photo rect in uv, y up: x0, y0, x1, y1
uniform float uWarp, uBlur, uOn, uOp; uniform vec3 uLow, uMid, uHigh; uniform vec2 uGlow;
out vec4 o;
vec4 field(vec2 uv) {
  float r = uBlur;
  return (texture(uTrail, uv + vec2(-r, -r)) + texture(uTrail, uv + vec2(r, -r)) + texture(uTrail, uv + vec2(-r, r)) + texture(uTrail, uv + vec2(r, r))
    + 2.0 * (texture(uTrail, uv + vec2(0.0, -r)) + texture(uTrail, uv + vec2(-r, 0.0)) + texture(uTrail, uv + vec2(r, 0.0)) + texture(uTrail, uv + vec2(0.0, r)))
    + 4.0 * texture(uTrail, uv)) / 16.0;
}
vec3 ramp(float b) {
  float s = clamp(b, 0.0, 1.0);
  vec3 c = mix(mix(uLow, uMid, smoothstep(0.0, 0.5, s)), uHigh, smoothstep(0.5, 1.0, s));
  float glow = clamp(pow(uGlow.y / max(1.0 - s, 0.001), ${GLOW_POW.toFixed(2)}), 0.0, 4.0);
  return c * s * (1.0 + glow) * uGlow.x;
}
vec4 himAt(vec2 at) {
  if (at.x < uBox.x || at.y < uBox.y || at.x > uBox.z || at.y > uBox.w) return vec4(0.0);
  vec2 t = (at - uBox.xy) / (uBox.zw - uBox.xy);
  return texture(uAvatar, vec2(t.x, 1.0 - t.y));
}
void main() {
  vec2 uv = gl_FragCoord.xy / uViewport;
  bool on = uOn > 0.5;
  vec4 f = on ? field(uv) : vec4(0.0);
  vec4 a = himAt(uv + f.rg * uWarp);
  if (a.a < 0.002) discard;
  if (on) { vec3 c = clamp(a.rgb / a.a + ramp(f.b), 0.0, 1.0); a = vec4(c * a.a, a.a); }
  o = a * uOp;
}`;
const VS_FULL = `#version 300 es
in vec2 aUv; out vec2 vUv; void main() { vUv = aUv; gl_Position = vec4(aUv * 2.0 - 1.0, 0.0, 1.0); }`;
const FS_LENS = `#version 300 es
precision highp float;
uniform sampler2D uScene; uniform float uBand; in vec2 vUv; out vec4 o;
vec2 lens(vec2 uv, float spread) {
  float d = min(uv.y, 1.0 - uv.y);
  float t = clamp(1.0 - d / uBand, 0.0, 1.0);
  float k = t * t * (3.0 - 2.0 * t) * spread;
  float x = 0.5 + (uv.x - 0.5) / (1.0 + 0.3 * k);
  float ds = uBand - max(uBand - d, 0.0) / (1.0 + 0.9 * k);
  ds = d < uBand ? ds : d;
  return vec2(x, uv.y < 0.5 ? ds : 1.0 - ds);
}
void main() {
  vec4 c = texture(uScene, vUv);
  if (min(vUv.y, 1.0 - vUv.y) < uBand) {
    c = texture(uScene, lens(vUv, 1.0));
    c.r = texture(uScene, lens(vUv, 1.04)).r;
    c.b = texture(uScene, lens(vUv, 0.96)).b;
    c.rgb = min(c.rgb, vec3(c.a));
  }
  o = c;
}`;

function program(gl, vs, fs) {
  const mk = (t, s) => { const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh); if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh)); return sh; };
  const p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, vs)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
  return { p, u };
}
const loadImg = (src) => new Promise((res, rej) => { const im = new Image(); im.decoding = 'async'; im.onload = () => res(im); im.onerror = rej; im.src = src; });

export class HeroGL {
  constructor(canvas, { photo, onTear } = {}) {
    const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, alpha: true, antialias: true });
    if (!gl) throw new Error('WebGL2 unavailable');
    this.c = canvas; this.gl = gl; this.photoSrc = photo; this.onTear = onTear;
    this.trail = new Trail(); this.bend = 0; this.cards = []; this.alive = true; this.lastSnd = 0;
    this.pCard = program(gl, VS_CARD, FS_CARD);
    this.pHim = program(gl, VS_QUAD, FS_HIM);
    this.pLens = program(gl, VS_FULL, FS_LENS);
    // a 24 x 24 grid for the card sheets, a single quad for the rest
    const N = 24, v = [], idx = [];
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) v.push(i / N, j / N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i; idx.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1); }
    this.sheet = this.mesh(new Float32Array(v), new Uint16Array(idx));
    this.quad = this.mesh(new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), new Uint16Array([0, 1, 2, 1, 3, 2]));
    // the trail field: one float texel per grid block
    this.tTrail = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.tTrail);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, this.trail.grid, this.trail.grid, 0, gl.RGBA, gl.FLOAT, this.trail.data);
    this.texParams(gl.NEAREST, gl.NEAREST);
    this.fbo = gl.createFramebuffer(); this.tScene = gl.createTexture(); this.fw = 0; this.fh = 0;
  }
  mesh(v, i) {
    const gl = this.gl, vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, i, gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    return { vao, n: i.length };
  }
  texParams(min, mag) { const gl = this.gl; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, mag); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }
  upload(img) {
    const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.generateMipmap(gl.TEXTURE_2D); this.texParams(gl.LINEAR_MIPMAP_LINEAR, gl.LINEAR);
    gl.texParameterf?.(gl.TEXTURE_2D, 0x84FE, 4); // anisotropy, when the extension is on
    return t;
  }
  async load(cardSrcs) {
    this.gl.getExtension('EXT_texture_filter_anisotropic');
    const [photo, ...imgs] = await Promise.all([loadImg(this.photoSrc), ...cardSrcs.map((s) => loadImg(s).catch(() => null))]);
    this.tPhoto = this.upload(photo);
    this.cardTex = imgs.map((im) => (im ? this.upload(im) : null));
  }
  // swap the card pictures (light and dark pages use different ones)
  async swapCards(cardSrcs) {
    const imgs = await Promise.all(cardSrcs.map((s) => loadImg(s).catch(() => null)));
    const gl = this.gl; this.cardTex.forEach((t) => t && gl.deleteTexture(t));
    this.cardTex = imgs.map((im) => (im ? this.upload(im) : null));
  }
  // a sweep across the face, used on the way in
  burst(power = 1) {
    const r = this.photoRect; if (!r) return;
    const W = innerWidth, H = innerHeight, y = ((r.top + r.height * 0.3) / H) * 2;
    for (let k = 0; k < 7; k++) { const x = ((r.left + r.width * (0.25 + k * 0.08)) / W) * 2; this.trail.stamp(x, y + Math.sin(k) * 0.02, 0.02 * power, 0.004 * power, 1, 1.4); }
    this.trail.on = true; this.trail.dirty = { x0: this.trail.x0, x1: this.trail.x1, y0: this.trail.y0, y1: this.trail.y1 };
    this.trail.dirty = { x0: 0, x1: this.trail.grid - 1, y0: 0, y1: this.trail.grid - 1 };
  }
  resize() {
    const gl = this.gl, dpr = Math.min(devicePixelRatio || 1, 1.75);
    const w = Math.round(this.c.clientWidth * dpr), h = Math.round(this.c.clientHeight * dpr);
    if (w === this.fw && h === this.fh) return;
    this.c.width = w; this.c.height = h; this.fw = w; this.fh = h;
    gl.bindTexture(gl.TEXTURE_2D, this.tScene);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    this.texParams(gl.LINEAR, gl.LINEAR);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.tScene, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  uploadTrail() {
    const gl = this.gl, t = this.trail, d = t.dirty; if (d.x0 > d.x1) return;
    gl.bindTexture(gl.TEXTURE_2D, this.tTrail);
    gl.pixelStorei(gl.UNPACK_ROW_LENGTH, t.grid); gl.pixelStorei(gl.UNPACK_SKIP_PIXELS, d.x0); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, d.y0);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, d.x0, d.y0, d.x1 - d.x0 + 1, d.y1 - d.y0 + 1, gl.RGBA, gl.FLOAT, t.data);
    gl.pixelStorei(gl.UNPACK_ROW_LENGTH, 0); gl.pixelStorei(gl.UNPACK_SKIP_PIXELS, 0); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, 0);
  }
  // cards: [{ i, x, y, w, h, scale, rx, ry, rz, op, z }] in canvas pixels; photo: rect in canvas pixels;
  // scrollV in px/s; origin: the canvas's rect on screen (for the pointer).
  render(dt, { cards, photo, scrollV = 0, active = true, photoOp = 1, origin }) {
    const gl = this.gl; this.resize(); if (!this.fw) return;
    const W = this.c.clientWidth, H = this.c.clientHeight;
    this.photoRect = photo; this.trail.origin = origin;
    this.trail.setNear(photo.left, photo.top, photo.right, photo.bottom, W, H);
    this.trail.update(dt, active);
    if (this.trail.speed > 0.4 && this.onTear) { const t = performance.now(); if (t - this.lastSnd > 140) { this.lastSnd = t; this.onTear(Math.min(1, this.trail.speed / 6)); } }
    this.uploadTrail();
    const want = Math.max(-1, Math.min(1, scrollV / 2600)) * 0.9;
    this.bend += (want - this.bend) * Math.min(1, dt * 7);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.fw, this.fh);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const sorted = cards.filter((c) => c.op > 0.004 && this.cardTex[c.i]).sort((a, b) => a.z - b.z);
    const back = sorted.filter((c) => c.z < 0), front = sorted.filter((c) => c.z >= 0);
    // cards go through the lens; the photo never does, so nothing bends his face or body
    this.cardsPass(back, W, H);
    if (photoOp > 0.01 && this.tPhoto) this.photoPass(photo, W, H, photoOp);
    this.cardsPass(front, W, H);
    gl.bindVertexArray(null);
  }
  cardsPass(list, W, H) {
    if (!list.length) return;
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo); gl.viewport(0, 0, this.fw, this.fh);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    const p = this.pCard; gl.useProgram(p.p); gl.bindVertexArray(this.sheet.vao);
    gl.uniform2f(p.u.uRes, W, H); gl.uniform1f(p.u.uPersp, 900);
    gl.activeTexture(gl.TEXTURE0); gl.uniform1i(p.u.uTex, 0);
    for (const c of list) {
      gl.uniform2f(p.u.uCenter, c.x, c.y); gl.uniform2f(p.u.uSize, c.w, c.h);
      gl.uniform1f(p.u.uScale, c.scale); gl.uniform3f(p.u.uRot, c.rx, c.ry, c.rz);
      gl.uniform1f(p.u.uBend, this.bend * (0.7 + 0.3 * Math.sin(c.i * 1.7))); gl.uniform1f(p.u.uOp, c.op);
      gl.bindTexture(gl.TEXTURE_2D, this.cardTex[c.i]);
      gl.drawElements(gl.TRIANGLES, this.sheet.n, gl.UNSIGNED_SHORT, 0);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.fw, this.fh);
    const l = this.pLens; gl.useProgram(l.p); gl.bindVertexArray(this.quad.vao);
    gl.bindTexture(gl.TEXTURE_2D, this.tScene); gl.uniform1i(l.u.uScene, 0); gl.uniform1f(l.u.uBand, BAND);
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
  }
  photoPass(photo, W, H, op) {
    const gl = this.gl, p = this.pHim; gl.useProgram(p.p); gl.bindVertexArray(this.quad.vao);
    const pad = photo.width * 0.35;
    gl.uniform4f(p.u.uRect, photo.left - pad, photo.top - pad, photo.width + pad * 2, photo.height + pad * 2); gl.uniform2f(p.u.uRes, W, H);
    gl.uniform2f(p.u.uViewport, this.fw, this.fh);
    gl.uniform4f(p.u.uBox, photo.left / W, 1 - photo.bottom / H, photo.right / W, 1 - photo.top / H);
    gl.uniform1f(p.u.uWarp, WARP); gl.uniform1f(p.u.uBlur, T.blur * CR); gl.uniform1f(p.u.uOn, this.trail.on ? 1 : 0); gl.uniform1f(p.u.uOp, op);
    const [lo, mi, hi] = RAMP.map(hex);
    gl.uniform3fv(p.u.uLow, lo); gl.uniform3fv(p.u.uMid, mi); gl.uniform3fv(p.u.uHigh, hi); gl.uniform2f(p.u.uGlow, T.intensity, T.bloom);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tPhoto); gl.uniform1i(p.u.uAvatar, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.tTrail); gl.uniform1i(p.u.uTrail, 1);
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
    gl.activeTexture(gl.TEXTURE0);
  }
}
