// Last page, in WebGL: the whole page is drawn into a texture once, then a soft velocity field
// follows the pointer and drags the page like a thick liquid. It is not the old ripple: there are no
// rings or waves, only a smooth pull in the direction the pointer moves, which settles back.
// The live page stays underneath for clicks; the canvas only shows while the field is moving.

const VS = `#version 300 es
in vec2 aUv; out vec2 vUv; void main() { vUv = aUv; gl_Position = vec4(aUv * 2.0 - 1.0, 0.0, 1.0); }`;
const FS = `#version 300 es
precision highp float;
uniform sampler2D uPage, uField; uniform vec2 uTexel; uniform float uAmt;
in vec2 vUv; out vec4 o;
void main() {
  vec2 uv = vec2(vUv.x, 1.0 - vUv.y);
  vec2 f = texture(uField, uv).xy * uAmt;
  float m = length(f);
  // light catches the slope of the surface, like the skin on a liquid
  float fx = length(texture(uField, uv + vec2(uTexel.x, 0.0)).xy) - length(texture(uField, uv - vec2(uTexel.x, 0.0)).xy);
  float fy = length(texture(uField, uv + vec2(0.0, uTexel.y)).xy) - length(texture(uField, uv - vec2(0.0, uTexel.y)).xy);
  vec2 q = uv - f;
  vec4 c = texture(uPage, q);
  c.r = texture(uPage, q - f * 0.06).r;
  c.b = texture(uPage, q + f * 0.06).b;
  float lit = clamp((fx - fy) * uAmt * 18.0, -0.12, 0.12) * smoothstep(0.0, 0.01, m);
  vec3 rgb = clamp(c.rgb + lit, 0.0, 1.0);
  o = vec4(rgb * c.a, c.a);
}`;

function program(gl) {
  const mk = (t, s) => { const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh); if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh)); return sh; };
  const p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, FS));
  gl.bindAttribLocation(p, 0, 'aUv'); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {}; ['uPage', 'uField', 'uTexel', 'uAmt'].forEach((n) => { u[n] = gl.getUniformLocation(p, n); });
  return { p, u };
}

const dataURLs = new Map();
const toDataURL = (url) => {
  if (!dataURLs.has(url)) dataURLs.set(url, fetch(url).then((r) => r.blob()).then((b) => new Promise((res) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.readAsDataURL(b); })));
  return dataURLs.get(url);
};
// Inline only what matters: a value is left out when the element would get it anyway, because it is both
// the browser's default for that tag and what the parent already has. That keeps the copy small and quick.
let defFrame = null;
const defs = new Map();
function defaults(tag) {
  if (defs.has(tag)) return defs.get(tag);
  if (!defFrame) {
    defFrame = document.createElement('iframe');
    defFrame.setAttribute('aria-hidden', 'true'); defFrame.tabIndex = -1;
    defFrame.style.cssText = 'position:fixed;left:-9999px;top:0;width:10px;height:10px;border:0;visibility:hidden;pointer-events:none';
    document.body.appendChild(defFrame);
    const d = defFrame.contentDocument; d.open(); d.write('<!DOCTYPE html><html><head></head><body></body></html>'); d.close();
  }
  const doc = defFrame.contentDocument, el = doc.createElement(tag); doc.body.appendChild(el);
  const cs = defFrame.contentWindow.getComputedStyle(el), m = {};
  for (let k = 0; k < cs.length; k++) { const p = cs[k]; m[p] = cs.getPropertyValue(p); }
  el.remove(); defs.set(tag, m); return m;
}
const sized = new Map();
function shown(img, scale) {
  const src = img.currentSrc || img.src, w = Math.round(img.offsetWidth * scale * 1.15), h = Math.round(img.offsetHeight * scale * 1.15);
  if (!img.complete || !img.naturalWidth || !w || !h || w >= img.naturalWidth) return toDataURL(src);
  const key = `${src}@${w}x${h}`;
  if (!sized.has(key)) {
    // keep the picture's own proportions; object-fit in the copy crops it the same way as the page
    const k = Math.max(w / img.naturalWidth, h / img.naturalHeight), c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    sized.set(key, Promise.resolve(c.toDataURL('image/webp', 0.92)));
  }
  return sized.get(key);
}
const styleText = (cs) => { let t = ''; for (let k = 0; k < cs.length; k++) { const p = cs[k]; if (!p.startsWith('--')) t += `${p}:${cs.getPropertyValue(p)};`; } return t; };

// Draw a live section into an image, exactly as it looks right now: clone it with every computed style
// inlined (pseudo-elements too), sticky elements kept where they sit, fonts and images embedded.
const XHTML = 'http://www.w3.org/1999/xhtml';
const BLOCKS = /^(block|flow-root|flex|grid|list-item|table)$/, FLOW = /^(block|flow-root|list-item)$/;
// Parts that never change (the app screens drawn inside How I work) are photographed once and reused
// as a picture, so each new photo of the page only has to redo what actually moves.
const frozen = new WeakMap();
async function still(el, fontCSS) {
  const k = `${document.body.classList.contains('dark')}|${el.offsetWidth}x${el.offsetHeight}|${devicePixelRatio}`;
  const hit = frozen.get(el);
  if (hit && hit.k === k) return hit.url;
  const shownScale = el.getBoundingClientRect().width / Math.max(1, el.offsetWidth);
  const sc = Math.max(0.5, Math.min(1.5, (devicePixelRatio || 1) * shownScale * 1.3));
  const url = rasterize(el, sc, fontCSS, { noPrune: true }).then((c) => c.toDataURL('image/webp', 0.92));
  frozen.set(el, { k, url });
  return url;
}

async function rasterize(section, scale, fontCSS, o = {}) {
  const r = section.getBoundingClientRect(), W = Math.round(section.offsetWidth || r.width), H = Math.round(section.offsetHeight || r.height);
  const PROPS = Object.keys(defaults('div'));
  o.before?.();
  const src = [section, ...section.querySelectorAll('*')];
  const clone = section.cloneNode(true);
  const dst = [clone, ...clone.querySelectorAll('*')];
  const imgs = [], ice = [], vals = new Map(), hidden = new Set(), band = innerHeight * 0.25;
  let pcss = '', n = 0;
  for (let i = 0; i < src.length; i++) {
    const el = src[i], d = dst[i], parent = el.parentElement;
    if (i && hidden.has(parent)) { hidden.add(el); continue; }
    const cs = getComputedStyle(el);
    const def = i && el.namespaceURI === XHTML ? defaults(el.localName) : null, pv = i ? vals.get(parent) : null;
    const v = {}; let t = '';
    for (const p of PROPS) {
      const x = cs.getPropertyValue(p); v[p] = x;
      if (def && pv && x === def[p] && x === pv[p]) continue;
      t += `${p}:${x};`;
    }
    vals.set(el, v);
    d.setAttribute('style', t);
    d.removeAttribute('class'); d.removeAttribute('id');
    if (i && o.freeze && el.matches(o.freeze)) { d.replaceChildren(); ice.push([d, el]); hidden.add(el); continue; }
    // a block that sits wholly off screen keeps its size but not its contents: nobody sees it, and it's quicker
    if (i && !o.noPrune && BLOCKS.test(v.display) && pv && FLOW.test(pv.display)) {
      const b = el.getBoundingClientRect();
      if (b.bottom < -band || b.top > innerHeight + band) { d.replaceChildren(); d.style.visibility = 'hidden'; hidden.add(el); continue; }
    }
    for (const pe of ['::before', '::after']) {
      const ps = getComputedStyle(el, pe), c = ps.getPropertyValue('content');
      if (!c || c === 'none' || c === 'normal') continue;
      const k = `q${n++}`; d.classList.add(k); pcss += `.${k}${pe}{${styleText(ps)}}`;
    }
    // sticky elements: the copy has nothing to stick to, so nudge it to where it sits on screen
    if (v.position === 'sticky') {
      const a = el.getBoundingClientRect(), prev = el.style.position;
      el.style.position = 'static'; const b = el.getBoundingClientRect(); el.style.position = prev;
      d.style.cssText += `position:relative;left:${a.left - b.left}px;top:${a.top - b.top}px;right:auto;bottom:auto;`;
    }
    if (el.classList.contains('w')) d.style.cssText += o.forceWords ? 'opacity:1;transform:none;filter:none;' : 'filter:none;'; // blur is slow to redraw and hardly shows under the liquid
    if (el.closest('[data-gl-skip]')) d.style.visibility = 'hidden';
    if (d.tagName === 'IMG') imgs.push([d, el]);
    if (d.tagName === 'CANVAS' || d.tagName === 'SCRIPT') d.remove();
  }
  o.after?.();
  clone.style.cssText += `position:relative;left:0;top:0;margin:0;width:${W}px;height:${H}px;transform:none;`;
  await Promise.all(ice.map(async ([d, el]) => {
    try { const im = document.createElement('img'); im.src = await still(el, fontCSS); im.setAttribute('style', 'display:block;width:100%;height:100%;margin:0'); d.appendChild(im); } catch { /* left empty */ }
  }));
  // a picture still on its way in is waited for (briefly), so the copy has it
  await Promise.all(imgs.map(([, live]) => arrived(live)));
  await Promise.all(imgs.map(async ([im, live]) => { try { im.src = await shown(live, scale); im.removeAttribute('srcset'); im.removeAttribute('loading'); } catch { im.remove(); } }));
  const xml = new XMLSerializer().serializeToString(clone);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><foreignObject x="0" y="0" width="100%" height="100%"><div xmlns="http://www.w3.org/1999/xhtml" style="width:${W}px;height:${H}px;overflow:hidden"><style>${fontCSS}${pcss}</style>${xml}</div></foreignObject></svg>`;
  // a data: URL, not a blob: URL; Chrome keeps the canvas clean only for the former
  const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  const im = new Image(); im.src = url; await im.decode();
  const c = document.createElement('canvas'); c.width = Math.round(W * scale); c.height = Math.round(H * scale);
  const x = c.getContext('2d'); x.scale(scale, scale);
  const draw = () => { x.clearRect(0, 0, W, H); x.drawImage(im, 0, 0, W, H); };
  draw();
  x.getImageData(0, 0, 1, 1); // throws here if the browser treats the drawing as tainted
  // Safari says the copy is ready before the pictures inside it are, so the first drawing can come out
  // without them (the photo on the last page went missing that way). Check each picture made it, and
  // draw again until it has; whatever still hasn't is listed, so the page can keep showing the real one.
  const boxes = imgs.map(([, live]) => box(live, r));
  let miss = gone(c, boxes, scale);
  for (let k = 0; k < 6 && miss.length; k++) { await new Promise((res) => setTimeout(res, 80 + k * 120)); draw(); miss = gone(c, boxes, scale); }
  c.missing = miss;
  return c;
}

// wait for a picture that is still loading, at most a couple of seconds
function arrived(img) {
  if (img.complete) return img.naturalWidth && img.decode ? img.decode().catch(() => {}) : Promise.resolve();
  return new Promise((res) => {
    const done = () => { clearTimeout(t); img.removeEventListener('load', done); img.removeEventListener('error', done); res(); };
    const t = setTimeout(done, 2500);
    img.addEventListener('load', done); img.addEventListener('error', done);
  });
}
// where a picture sits in the section, and the spots where the picture itself is solid (not see-through)
const masks = new Map();
function box(img, r) {
  const b = img.getBoundingClientRect(), o = { img, x: b.left - r.left, y: b.top - r.top, w: b.width, h: b.height, pts: null };
  // a picture the page itself isn't showing (faded out, hidden, left out of the copy) isn't checked
  let op = 1;
  for (let el = img; el && el.nodeType === 1; el = el.parentElement) { const cs = getComputedStyle(el); op *= +cs.opacity; if (cs.visibility === 'hidden' || el.hasAttribute('data-gl-skip')) op = 0; if (op < 0.5) { o.w = 0; return o; } if (el.classList.contains('gl-fx')) break; }
  if (!img.complete || !img.naturalWidth || o.w < 8 || o.h < 8) return o;
  const src = img.currentSrc || img.src;
  if (!masks.has(src)) {
    const G = 14, c = document.createElement('canvas'); c.width = G; c.height = G;
    const x = c.getContext('2d', { willReadFrequently: true });
    try { x.drawImage(img, 0, 0, G, G); const a = x.getImageData(0, 0, G, G).data, pts = []; for (let i = 0; i < G * G; i++) if (a[i * 4 + 3] > 220) pts.push([((i % G) + 0.5) / G, (((i / G) | 0) + 0.5) / G]); masks.set(src, pts); } catch { masks.set(src, []); }
  }
  o.pts = masks.get(src);
  return o;
}
// the pictures that didn't come out in the drawing: where the picture is solid, the drawing is still empty
function gone(c, boxes, scale) {
  const x = c.getContext('2d'), out = [];
  for (const o of boxes) {
    if (!o.pts) { if (o.w >= 8 && o.h >= 8 && !(o.img.complete && o.img.naturalWidth)) out.push(o.img); continue; }
    const X = Math.max(0, Math.floor(o.x * scale)), Y = Math.max(0, Math.floor(o.y * scale));
    const X2 = Math.min(c.width, Math.ceil((o.x + o.w) * scale)), Y2 = Math.min(c.height, Math.ceil((o.y + o.h) * scale));
    if (X2 - X < 2 || Y2 - Y < 2) continue;
    const d = x.getImageData(X, Y, X2 - X, Y2 - Y).data, w = X2 - X, h = Y2 - Y;
    let on = 0, n = 0;
    for (const [u, v] of o.pts) {
      const px = Math.floor((o.x + u * o.w) * scale) - X, py = Math.floor((o.y + v * o.h) * scale) - Y;
      if (px < 0 || py < 0 || px >= w || py >= h) continue;
      n++; if (d[(py * w + px) * 4 + 3] > 40) on++;
    }
    if (n >= 6 && on < n * 0.5) out.push(o.img);
  }
  return out;
}

export class EndGL {
  constructor(section, canvas, opts = {}) {
    this.opts = opts;
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true });
    if (!gl) throw new Error('WebGL2 unavailable');
    this.s = section; this.c = canvas; this.gl = gl; this.prog = program(gl);
    this.GW = 128; this.GH = 80; this.f = new Float32Array(this.GW * this.GH * 2); this.g = new Float32Array(this.f.length);
    this.up = new Float32Array(this.GW * this.GH * 4);
    this.ready = false; this.live = false; this.mouse = null; this.prev = null; this.on = false; this.quiet = 0;
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.tPage = this.tex(gl.LINEAR); this.tField = this.tex(gl.LINEAR);
    section.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { this.mouse = { x: e.clientX, y: e.clientY }; this.movedAt = performance.now(); } }, { passive: true });
    section.addEventListener('pointerleave', () => { this.mouse = null; this.prev = null; });
  }
  tex(filter) {
    const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }
  async capture() {
    if (!this.fontCSS) {
      const font = await toDataURL('assets/fonts/archivo-wdth.woff2');
      this.fontCSS = `@font-face{font-family:"Archivo";font-style:normal;font-weight:100 900;font-stretch:62% 125%;src:url(${font}) format("woff2")}`;
    }
    const r = this.s.getBoundingClientRect();
    const scale = Math.min(devicePixelRatio || 1, 1.5, 4096 / Math.max(1, r.height), 4096 / Math.max(1, r.width));
    const img = await rasterize(this.s, scale, this.fontCSS, this.opts);
    // a picture missing from the copy stays on the page, under the liquid, so it never disappears
    this.keep(img.missing);
    const gl = this.gl;
    this.c.width = img.width; this.c.height = img.height;
    gl.bindTexture(gl.TEXTURE_2D, this.tPage);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    const asp = img.height / img.width; this.GH = Math.max(40, Math.round(this.GW * asp));
    if (this.f.length !== this.GW * this.GH * 2) { this.f = new Float32Array(this.GW * this.GH * 2); this.g = new Float32Array(this.f.length); this.up = new Float32Array(this.GW * this.GH * 4); }
    this.ready = true;
  }
  // one step of a tiny liquid: carry the field along itself, soften it, let it settle, add the pointer
  step(dt) {
    const { GW, GH } = this; let f = this.f, g = this.g;
    const k = Math.min(3, dt * 60);
    const at = (x, y, c) => {
      x = Math.min(GW - 1.001, Math.max(0, x)); y = Math.min(GH - 1.001, Math.max(0, y));
      const x0 = x | 0, y0 = y | 0, fx = x - x0, fy = y - y0, i = (y0 * GW + x0) * 2 + c;
      return (f[i] * (1 - fx) + f[i + 2] * fx) * (1 - fy) + (f[i + GW * 2] * (1 - fx) + f[i + GW * 2 + 2] * fx) * fy;
    };
    const decay = Math.pow(0.955, k);
    let peak = 0;
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
      const i = (y * GW + x) * 2, vx = f[i], vy = f[i + 1];
      const sx = x - vx * GW * 0.5 * k, sy = y - vy * GH * 0.5 * k;
      let ax = at(sx, sy, 0), ay = at(sx, sy, 1);
      // viscosity: lean toward the neighbours
      const l = x > 0 ? i - 2 : i, rr = x < GW - 1 ? i + 2 : i, u = y > 0 ? i - GW * 2 : i, d = y < GH - 1 ? i + GW * 2 : i;
      ax = ax * 0.8 + (f[l] + f[rr] + f[u] + f[d]) * 0.05;
      ay = ay * 0.8 + (f[l + 1] + f[rr + 1] + f[u + 1] + f[d + 1]) * 0.05;
      g[i] = ax * decay; g[i + 1] = ay * decay;
      const m = Math.abs(g[i]) + Math.abs(g[i + 1]); if (m > peak) peak = m;
    }
    this.f = g; this.g = f; f = this.f;
    if (this.mouse && performance.now() - (this.movedAt || 0) > 90) this.prev = null;
    else if (this.mouse) {
      const r = this.s.getBoundingClientRect();
      const p = { x: (this.mouse.x - r.left) / r.width, y: (this.mouse.y - r.top) / r.height };
      if (this.prev) {
        const vx = (p.x - this.prev.x) / k, vy = (p.y - this.prev.y) / k;
        const sp = Math.hypot(vx, vy);
        if (sp > 0.0004) {
          const R = 0.09, cx = p.x * GW, cy = p.y * GH, rx = R * GW, ry = R * GW;
          const gain = Math.min(1, 0.006 / sp) * 0.9 + 0.35;
          for (let y = Math.max(0, (cy - ry * 2) | 0); y < Math.min(GH, cy + ry * 2); y++) for (let x = Math.max(0, (cx - rx * 2) | 0); x < Math.min(GW, cx + rx * 2); x++) {
            const dx = (x - cx) / rx, dy = (y - cy) / ry, w = Math.exp(-(dx * dx + dy * dy) * 1.6) * gain;
            const i = (y * GW + x) * 2; f[i] += vx * w; f[i + 1] += vy * w;
            f[i] = Math.max(-0.05, Math.min(0.05, f[i])); f[i + 1] = Math.max(-0.05, Math.min(0.05, f[i + 1]));
          }
          peak = Math.max(peak, sp);
        }
      }
      this.prev = p;
    }
    return peak;
  }
  frame(dt) {
    if (!this.live) { this.show(false); return; }
    // while the photo is being retaken the liquid keeps moving unseen, so it shows up mid-stroke
    if (!this.ready) { this.show(false); if (this.mouse) this.step(dt); return; }
    const peak = this.step(dt);
    if (peak < 0.00025) { this.quiet += dt; if (this.quiet > 0.12) { if (this.on) { this.f.fill(0); this.show(false); } return; } } else this.quiet = 0;
    this.show(true);
    const gl = this.gl, { GW, GH } = this, up = this.up, f = this.f;
    for (let i = 0, j = 0; i < f.length; i += 2, j += 4) { up[j] = f[i]; up[j + 1] = f[i + 1]; }
    gl.bindTexture(gl.TEXTURE_2D, this.tField);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, GW, GH, 0, gl.RGBA, gl.FLOAT, up);
    gl.viewport(0, 0, this.c.width, this.c.height);
    const p = this.prog; gl.useProgram(p.p);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tPage); gl.uniform1i(p.u.uPage, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.tField); gl.uniform1i(p.u.uField, 1);
    gl.uniform2f(p.u.uTexel, 1 / GW, 1 / GH); gl.uniform1f(p.u.uAmt, 0.85);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.activeTexture(gl.TEXTURE0);
  }
  keep(list = []) {
    const top = (el) => { while (el && el.parentElement !== this.s) el = el.parentElement; return el; };
    const want = new Set(list.map(top).filter(Boolean));
    this.s.querySelectorAll(':scope > .gl-keep').forEach((el) => { if (!want.has(el)) el.classList.remove('gl-keep'); });
    want.forEach((el) => el.classList.add('gl-keep'));
    this.missing = list.length;
  }
  // the live page hides its own content while the canvas draws it, so nothing doubles up
  show(v) { if (v === this.on) return; this.on = v; this.c.style.opacity = v ? '1' : '0'; this.s.classList.toggle('gl-live', v); }
}
