/* The Experience character: a small porcelain head, ray-marched in one WebGL shader with soft shadows
   and ambient occlusion. It turns its head towards the pointer, its eyes follow it the rest of the way,
   its lids track the gaze and blink, its pupils open when you hover a role. When the pointer rests,
   it looks around on its own. */
(() => {
  const cv = document.querySelector('#xpEye');
  if (!cv) return;
  const gl = cv.getContext('webgl2', { premultipliedAlpha: true, antialias: false, alpha: true });
  if (!gl) { cv.remove(); return; }
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const VS = `#version 300 es
  in vec2 p; out vec2 uv;
  void main() { uv = p; gl_Position = vec4(p, 0., 1.); }`;

  const FS = `#version 300 es
  precision highp float;
  in vec2 uv; out vec4 o;
  uniform mat3 uHead;    // head-local to world
  uniform vec3 uFL, uFR; // where each eye looks, head-local unit vectors
  uniform vec3 uNU, uNL; // lid edge planes: upper and lower (normals, head space)
  uniform float uPupil;
  uniform vec3 uAcc;     // accent, linear
  uniform float uPx;     // one pixel in uv units
  uniform vec2 uAnt;     // antenna sway (head-local x, z)

  const vec3 EL = vec3(-.36, .1, .6), ER = vec3(.36, .1, .6);
  const float RE = .27, RL = .284;
  mat3 HT;

  float smin(float a, float b, float k) { float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
  float smax(float a, float b, float k) { return -smin(-a, -b, k); }
  float sdEll(vec3 p, vec3 r) { float k0 = length(p / r), k1 = length(p / (r * r)); return k0 * (k0 - 1.) / k1; }
  float lid(vec3 q) {
    float lq = length(q);
    if (lq > .36) return lq - .3;                                   // far from this eye: cheap bound
    float sh = abs(lq - RL) - .014;
    return max(sh, min(-dot(q, uNU), -dot(q, uNL))) - .003;
  }
  float head(vec3 p) {
    float h = sdEll(p, vec3(1., .92, .86));
    h = smin(h, length(p - vec3(0., -.24, .12)) - .76, .4);         // fuller cheeks and chin
    if (p.z > .15 && p.y < .55 && p.y > -.6) {                       // the face, only where it can be
      h = smax(h, -(length(p - EL) - .3), .04);                      // eye sockets
      h = smax(h, -(length(p - ER) - .3), .04);
      // a small, calm smile, pressed a little way into the surface
      vec2 mc = p.xy - vec2(0., -.25);
      float arc = length(vec2(length(mc) - .16, max(mc.y + .1, 0.)));
      float g = max(max(arc - .022, -h - .028), .3 - p.z);
      h = smax(h, -g, .018);
      h = smin(h, min(lid(p - EL), lid(p - ER)), .035);
    }
    if (p.y > .6) {                                                  // antenna stem, a beat behind the head
      vec3 a0 = vec3(0., .84, 0.), a1 = a0 + normalize(vec3(uAnt.x, 1., uAnt.y)) * .32;
      vec3 pa = p - a0, ba = a1 - a0; float hh = clamp(dot(pa, ba) / dot(ba, ba), 0., 1.);
      h = smin(h, length(pa - ba * hh) - .026, .06);
    }
    return h;
  }
  vec2 map(vec3 pw) {
    vec3 p = HT * pw;
    float h = head(p);
    float e = min(length(p - EL), length(p - ER)) - RE;
    vec3 tip = vec3(0., .84, 0.) + normalize(vec3(uAnt.x, 1., uAnt.y)) * .32;
    float bl = length(p - tip) - .085;
    vec2 r = e < h ? vec2(e, 2.) : vec2(h, 1.);
    return bl < r.x ? vec2(bl, 3.) : r;
  }
  vec3 nrm(vec3 p) {
    const vec2 k = vec2(1, -1) * .0012;
    return normalize(k.xyy * map(p + k.xyy).x + k.yyx * map(p + k.yyx).x + k.yxy * map(p + k.yxy).x + k.xxx * map(p + k.xxx).x);
  }
  float shadow(vec3 ro, vec3 rd) {
    float r = 1., t = .02;
    for (int i = 0; i < 18; i++) { float d = map(ro + rd * t).x; r = min(r, 9. * d / t); t += clamp(d, .03, .22); if (r < .004 || t > 2.2) break; }
    return clamp(r, 0., 1.);
  }
  float ao(vec3 p, vec3 n) {
    float s = 0., w = 1.;
    for (int i = 1; i <= 3; i++) { float h = .04 * float(i * i); s += (h - map(p + n * h).x) * w; w *= .6; }
    return clamp(1. - s * 1.9, 0., 1.);
  }
  float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
  float fbm(vec2 p) { float s = 0., a = .5; for (int k = 0; k < 4; k++) { s += a * vn(p); p *= 2.03; a *= .5; } return s; }
  float box(vec3 r, vec3 c, vec2 sz, float soft) {
    vec3 x = normalize(cross(vec3(0, 1, 0), c)), y = cross(c, x);
    if (dot(r, c) < 0.) return 0.;
    vec2 q = vec2(dot(r, x), dot(r, y)) / max(dot(r, c), 1e-3);
    vec2 d = abs(q) - sz; float e = length(max(d, 0.)) + min(max(d.x, d.y), 0.);
    return 1. - smoothstep(-soft, soft, e);
  }

  void main() {
    HT = transpose(uHead);
    vec3 ro = vec3(0., .02, 4.6), rd = normalize(vec3(uv * .29, -1.));
    vec3 L = normalize(vec3(-.55, .72, .62));
    // floor shadow: the head floats a little above an unseen floor
    vec2 sq = (uv - vec2(.05, -.86)) / vec2(.58, .1);
    float fsh = exp(-dot(sq, sq) * 1.1) * .3;
    // bounding sphere
    float b = dot(ro, rd), c = dot(ro, ro) - 1.36 * 1.36, disc = b * b - c;
    if (disc < 0.) { o = vec4(0, 0, 0, fsh); return; }
    float t = -b - sqrt(disc), tEnd = -b + sqrt(disc);
    vec2 hit = vec2(1e9, 0.); float dmin = 1e9, tmin = t;
    for (int i = 0; i < 72; i++) {
      vec2 h = map(ro + rd * t);
      if (h.x < dmin) { dmin = h.x; tmin = t; }
      if (h.x < .0008) { hit = vec2(t, h.y); break; }
      t += h.x * .92;
      if (t > tEnd) break;
    }
    float pw = uPx * .29 * tmin * 1.2;                        // a pixel's size at that depth
    float cov = hit.y > 0. ? 1. : 1. - smoothstep(0., pw, dmin);
    if (cov <= 0.) { o = vec4(0, 0, 0, fsh); return; }
    float tt = hit.y > 0. ? hit.x : tmin;
    vec3 p = ro + rd * tt, n = nrm(p);
    float mat = hit.y > 0. ? hit.y : 1.;
    float sh = shadow(p + n * .004, L), oc = ao(p, n);
    float dl = max(dot(n, L), 0.) * sh;
    float fres = pow(1. - max(dot(n, -rd), 0.), 4.);
    vec3 sky = vec3(.92, .95, 1.) * (.55 + .45 * n.y), bounce = uAcc * (.6 - .4 * n.y);
    vec3 col;
    if (mat < 1.5) {
      // porcelain clay: soft key, cool sky, blue bounce from the page, a little warmth in the shadows
      vec3 base = vec3(.86, .85, .82);
      col = base * (dl * vec3(1.05, 1., .94) * 1.15 + (sky * .42 + bounce * .36) * oc);
      col += base * vec3(.5, .22, .16) * .1 * (1. - dl) * oc;
      col += pow(max(dot(reflect(rd, n), L), 0.), 18.) * .12 * sh;
      col = mix(col, uAcc * 1.2 + .03, fres * .45 * oc);
    } else if (mat > 2.5) {
      // the antenna bead: deep blue glass
      vec3 R = reflect(rd, n);
      col = uAcc * (.25 + .9 * dl) * oc;
      col += box(R, normalize(vec3(-.5, .55, .67)), vec2(.3, .2), .1) * .9 + pow(max(dot(R, L), 0.), 300.) * 1.2;
      col = mix(col, vec3(.85, .9, 1.), fres * .5);
    } else {
      vec3 q = HT * p, nl = HT * n;
      bool left = length(q - EL) < length(q - ER);
      vec3 F = left ? uFL : uFR;
      vec3 X = normalize(cross(vec3(0, 1, 0), F)), Y = cross(F, X);
      vec3 l = vec3(dot(nl, X), dot(nl, Y), dot(nl, F));
      float th = acos(clamp(l.z, -1., 1.));
      const float IR = .62;
      float rho = th / IR, phi = atan(l.y, l.x);
      vec3 scl = vec3(.9, .89, .86) * mix(.82, 1., smoothstep(0., .8, l.z));
      float fib = fbm(vec2(phi * 9., rho * 2.6)) * .6 + fbm(vec2(phi * 24., rho * 5.)) * .4;
      vec3 deep = vec3(.004, .01, .09), mid = uAcc * .8, lite = mix(uAcc, vec3(.6, .7, 1.), .55);
      vec3 iris = mix(lite, mid, smoothstep(.2, .55, rho));
      iris = mix(iris, deep, smoothstep(.55, 1., rho));
      iris *= .55 + .75 * fib;
      iris *= 1. - smoothstep(.8, 1., rho) * .85;
      float pr = uPupil / IR;
      iris = mix(iris, vec3(.002, .003, .01), smoothstep(pr + .02, pr - .02, rho));
      float inIris = smoothstep(1.03, .97, rho);
      vec3 alb = mix(scl, iris, inIris);
      col = alb * (.35 * oc + .85 * dl + (sky * .25 + bounce * .2) * oc);
      vec3 N = normalize(n + (uHead * F) * .25 * inIris);
      vec3 R = reflect(rd, N);
      float sp = box(R, normalize(vec3(-.5, .55, .67)), vec2(.3, .2), .08) * .85;
      sp += box(R, normalize(vec3(.6, .3, .74)), vec2(.06, .26), .05) * .35;
      sp += pow(max(dot(R, L), 0.), 600.) * 1.4;
      col += sp * mix(.45, 1., inIris) * (.35 + .65 * sh) * oc;
      col = mix(col, uAcc * .9 + .02, fres * .35);
    }
    col = pow(col, vec3(1. / 2.2));
    o = vec4(col * cov, cov) + vec4(0, 0, 0, fsh) * (1. - cov);
  }`;

  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  let prog;
  try {
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  } catch (err) { console.warn('Character unavailable.', err); cv.remove(); return; }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = {}; ['uHead', 'uFL', 'uFR', 'uNU', 'uNL', 'uPupil', 'uAcc', 'uPx', 'uAnt'].forEach((k) => { U[k] = gl.getUniformLocation(prog, k); });

  const accent = () => {
    const v = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
    const m = v.match(/^#([0-9a-f]{6})$/i), n = m ? parseInt(m[1], 16) : 0x2337ff;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => (c / 255) ** 2.2);
  };
  let acc = accent();

  const EL = [-0.36, 0.1, 0.6], ER = [0.36, 0.1, 0.6];
  let tx = 0, ty = 0, lastMove = 0, wanderAt = 0, hover = false;
  let yaw = 0, pitch = 0, roll = 0, vyaw = 0, vpitch = 0, gx = 0, gy = 0, ax = 0, az = 0, avx = 0, avz = 0;
  let pupil = 0.2, blink = 0, blinkT = -1, nextBlink = performance.now() + 2200;
  addEventListener('pointermove', (e) => {
    const b = cv.getBoundingClientRect();
    tx = e.clientX - (b.left + b.width / 2); ty = e.clientY - (b.top + b.height / 2); lastMove = performance.now();
    hover = !!e.target.closest?.('.xp-row');
  }, { passive: true });
  addEventListener('pointerdown', () => { if (blinkT < 0) blinkT = performance.now(); }, { passive: true });

  let W = 0, H = 0;
  const size = () => {
    const b = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 1.4);
    const w = Math.round(b.width * d), h = Math.round(b.height * d);
    if (w && (w !== W || h !== H)) { W = cv.width = w; H = cv.height = h; gl.viewport(0, 0, w, h); }
    return b;
  };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  let on = false, raf = 0, last = 0, prev = null, dirty = true;
  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(50, now - (last || now)) / 16.67; last = now;
    const bx = size();
    if (!W) return;
    if (now - lastMove > 2600 && now > wanderAt) {                    // resting pointer: look around
      const a = Math.random() * Math.PI * 2, d = 140 + Math.random() * 420;
      tx = Math.cos(a) * d; ty = Math.sin(a) * d * 0.55; wanderAt = now + 1100 + Math.random() * 2000;
    }
    // the head turns part of the way, softly; the eyes go the rest
    const S = Math.max(240, bx.width);
    const ty0 = clamp(Math.atan2(tx, S * 2.2) * 0.85, -0.5, 0.5), tp0 = clamp(Math.atan2(ty, S * 2.2) * 0.75, -0.35, 0.35);
    const k = calm ? 1 : 0.08, damp = 0.78;
    vyaw = (vyaw + (ty0 - yaw) * k * dt) * damp ** dt; vpitch = (vpitch + (tp0 - pitch) * k * dt) * damp ** dt;
    yaw += vyaw * dt; pitch += vpitch * dt;
    roll += ((-yaw * 0.18) - roll) * 0.05 * dt;
    // the antenna lags the head: pushed by the head's turn speed, springs back
    avx = (avx + (-vyaw * 1.6 - ax) * 0.12 * dt) * 0.86 ** dt; avz = (avz + (vpitch * 1.6 - az) * 0.12 * dt) * 0.86 ** dt;
    ax += avx * dt; az += avz * dt;
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), cr = Math.cos(roll), sr = Math.sin(roll);
    // R = Ry * Rx * Rz, column-major for GL
    const Ry = [cy, 0, -sy, 0, 1, 0, sy, 0, cy], Rx = [1, 0, 0, 0, cp, sp, 0, -sp, cp], Rz = [cr, sr, 0, -sr, cr, 0, 0, 0, 1];
    const mul = (A, B) => { const C = new Array(9); for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) C[c * 3 + r] = A[r] * B[c * 3] + A[3 + r] * B[c * 3 + 1] + A[6 + r] * B[c * 3 + 2]; return C; };
    const R = mul(mul(Ry, Rx), Rz);
    // look target in world (in front of the face), then into head space
    const gk = calm ? 1 : 0.22;
    gx += (tx / S * 6.5 - gx) * gk * dt; gy += (-ty / S * 6.5 - gy) * gk * dt;
    const T = [gx, gy, 8];        // far enough that the eyes barely converge
    const Tl = [0, 1, 2].map((c) => R[c * 3] * T[0] + R[c * 3 + 1] * T[1] + R[c * 3 + 2] * T[2]);   // R^T * T
    const aim = (E) => {
      let f = [Tl[0] - E[0], Tl[1] - E[1], Tl[2] - E[2]]; const m = Math.hypot(...f); f = f.map((v) => v / m);
      const lim = 0.8; if (f[2] < lim) { const s = Math.sqrt((1 - lim * lim) / (f[0] * f[0] + f[1] * f[1])); f = [f[0] * s, f[1] * s, lim]; }
      return f;
    };
    const fl = aim(EL), fr = aim(ER);
    // blinks: quick down, softer up; sometimes twice
    if (blinkT < 0 && now > nextBlink) { blinkT = now; nextBlink = now + 2400 + Math.random() * 3600 + (Math.random() < 0.18 ? -2000 : 0); }
    if (blinkT >= 0) {
      const e = now - blinkT; blink = e < 70 ? e / 70 : e < 200 ? 1 - (e - 70) / 130 : 0;
      if (e >= 200) blinkT = -1;
    }
    const elev = (fl[1] + fr[1]) / 2;
    const wide = hover ? 0.12 : 0;
    const upOpen = 0.78 + wide + elev * 0.6, loOpen = -0.98 - wide * 0.4 + elev * 0.3;
    const up = upOpen + (-0.1 - upOpen) * blink, lo = loOpen + (-0.16 - loOpen) * blink;
    pupil += ((hover ? 0.27 : 0.2) - pupil) * 0.06 * dt;

    // draw only when something moved: a resting character costs nothing
    const sig = [yaw, pitch, roll, fl[0], fl[1], fr[0], fr[1], up, lo, pupil, ax, az, W];
    if (prev && !dirty && sig.every((v, i) => Math.abs(v - prev[i]) < 2e-4)) return;
    prev = sig; dirty = false;
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniformMatrix3fv(U.uHead, false, new Float32Array(R));
    gl.uniform3f(U.uFL, fl[0], fl[1], fl[2]); gl.uniform3f(U.uFR, fr[0], fr[1], fr[2]);
    gl.uniform3f(U.uNU, 0, Math.cos(up), -Math.sin(up)); gl.uniform3f(U.uNL, 0, -Math.cos(lo), Math.sin(lo));
    gl.uniform1f(U.uPupil, pupil);
    gl.uniform3f(U.uAcc, acc[0], acc[1], acc[2]);
    gl.uniform1f(U.uPx, 2 / W);
    gl.uniform2f(U.uAnt, ax, az);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  const start = () => { if (on) return; on = true; last = 0; raf = requestAnimationFrame(frame); };
  const stop = () => { if (!on) return; on = false; cancelAnimationFrame(raf); };
  new IntersectionObserver(([en]) => { en.isIntersecting && innerWidth > 860 ? start() : stop(); }, { rootMargin: '100px 0px' }).observe(document.querySelector('#experience'));
  new MutationObserver(() => { acc = accent(); dirty = true; }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  window.PFBuddy = { cv, look: (x, y) => { tx = x; ty = y; lastMove = performance.now(); }, blink: () => { blinkT = performance.now(); } };
})();
