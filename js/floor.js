// The floor: a scroll-driven model of the Northwind floor, and the moment the team lead stopped at the front.
// Scene units are metres. x runs left to right, z runs from the back wall (-9) to the open side (+9).
import * as THREE from 'three';

const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const c01 = (x) => Math.min(1, Math.max(0, x));
const ease = (t) => 0.5 - 0.5 * Math.cos(Math.PI * c01(t));
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const alerp = (a, b, t) => a + wrap(b - a) * t;
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(',');
function rng(seed) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// The plan, from the office sketch: cabins along the back, the corridor in from the entry, the open floor in front.
const ROOMS = [
  { n: 'Cabin A', k: 'big', x0: -11.4, z0: -8.4, x1: -5.8, z1: -3.6, c: '#3f93b4', door: 'f' },
  { n: 'Cabin B', vp: 1, x0: -5.5, z0: -8.4, x1: -2.4, z1: -6.2, c: '#8b7ad6', door: 's' },
  { n: 'Cabin C', vp: 1, x0: -5.5, z0: -5.85, x1: -2.4, z1: -3.6, c: '#55b078', door: 's' },
  { n: 'Meeting room', k: 'conf', x0: 2.4, z0: -8.4, x1: 11.4, z1: -6.3, c: '#3f93b4', door: 's' },
  { n: 'Cabin D', x0: 2.4, z0: -5.9, x1: 5.2, z1: -3.6, c: '#d2a83c', door: 'f' },
  { n: 'Cabin E', k: 'mid', x0: 5.5, z0: -5.9, x1: 8.3, z1: -3.6, c: '#3f93b4', door: 'f' },
  { n: 'Cabin F', x0: 8.6, z0: -5.9, x1: 11.4, z1: -3.6, c: '#e0823f', door: 'f' },
];
const BX = [-8.6, -3.7, 3.7, 8.6], CX = [-0.85, 0, 0.85], RZ = [0.55, 1.8, 3.05, 4.3, 5.55];
const ME = { x: 8.6 + 0.85, z: 3.05 };
const SPOT = new THREE.Vector3(0, 0, -1.45);
const CF_END = [-0.45, -1.5], JS_END = [0.42, -1.27];

// Camera beats. t = look-at point, el/az in degrees, s = visible height, w = width that must fit, oy lifts the scene.
const K = [
  { p: 0.0, t: [0, 0, -0.2], el: 89.4, az: 0, s: 20.5, w: 25.5, oy: 0.03, m: { az: 90, s: 26.5, w: 20.5, oy: 0.04 } },
  { p: 0.1, t: [0, 0, -0.2], el: 89.4, az: 0, s: 20.5, w: 25.5, oy: 0.03, m: { az: 90, s: 26.5, w: 20.5, oy: 0.04 } },
  { p: 0.24, t: [-1, 0, -1.2], el: 50, az: 24, s: 17, w: 19, oy: 0.04, m: { w: 12.5, oy: 0.06 } },
  { p: 0.38, t: [-1.4, 0.4, -3.3], el: 40, az: 15, s: 10.5, w: 11, oy: 0.02, m: { w: 8.5, oy: 0.05 } },
  { p: 0.47, t: [-0.3, 0.7, -1.4], el: 33, az: 9, s: 9.2, w: 9.5, oy: 0, m: { w: 7, oy: 0.06 } },
  { p: 0.545, t: [4.4, 0.6, 0.1], el: 38, az: 10, s: 11, w: 13.5, oy: 0, m: { w: 11, oy: 0.04 } },
  { p: 0.66, t: [3.8, 0.6, -0.6], el: 36, az: 6, s: 10, w: 12, oy: 0, m: { w: 8.5, oy: 0.05 } },
  { p: 0.79, t: [0.02, 1.15, -1.38], el: 20, az: -3, s: 5.4, w: 5.2, oy: -0.02, m: { w: 4.4, oy: 0.02 } },
  { p: 0.91, t: [0, 0.8, -1.4], el: 34, az: -18, s: 10.5, w: 10, oy: 0.2, m: { w: 7.5, oy: 0.24 } },
  { p: 1.0, t: [0, 0.8, -1.4], el: 36, az: -22, s: 11, w: 10.5, oy: 0.2, m: { w: 7.5, oy: 0.24 } },
];

export function mountFloor(root, { getP, reduced = false } = {}) {
  const stage = root.querySelector('.fl-stage');
  const canvas = stage.querySelector('canvas');
  const tagLayer = stage.querySelector('.fl-tags');
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch (e) { stage.classList.add('no-gl'); return null; }
  const small = matchMedia('(max-width: 700px)').matches;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.75 : 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x08090b, 1);

  const scene = new THREE.Scene();
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 160);
  const std = (c, r = 0.8, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
  const add = (geo, mat, x, y, z, ry = 0, parent = scene, shadow = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = shadow; m.receiveShadow = true; parent.add(m); return m; };
  const dummy = new THREE.Object3D();

  function rr(w, d, r, h) {
    const s = new THREE.Shape(), x = -w / 2, y = -d / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + d - r); s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
    s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 6 }); g.rotateX(-Math.PI / 2); return g;
  }

  /* ---------- the floor plate, painted like the plan ---------- */
  function paint() {
    const PX = small ? 56 : 80, cv = document.createElement('canvas'); cv.width = 24 * PX; cv.height = 18 * PX;
    const g = cv.getContext('2d'), X = (x) => (x + 12) * PX, Z = (z) => (z + 9) * PX;
    g.fillStyle = '#121418'; g.fillRect(0, 0, cv.width, cv.height);
    g.fillStyle = '#16181d'; g.fillRect(X(-11.8), Z(-3.2), 23.6 * PX, 12.05 * PX);
    g.strokeStyle = 'rgba(255,255,255,.028)'; g.lineWidth = 1.5; g.beginPath();
    for (let x = -11.8; x <= 11.81; x += 0.6) { g.moveTo(X(x), Z(-3.2)); g.lineTo(X(x), Z(8.85)); }
    for (let z = -3.2; z <= 8.86; z += 0.6) { g.moveTo(X(-11.8), Z(z)); g.lineTo(X(11.8), Z(z)); }
    g.stroke();
    g.fillStyle = '#1a1c21'; g.fillRect(X(-2.1), Z(-9), 4.2 * PX, 5.8 * PX);
    g.setLineDash([PX * 0.25, PX * 0.22]); g.strokeStyle = 'rgba(255,255,255,.09)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(X(0), Z(-8.7)); g.lineTo(X(0), Z(-3.5)); g.stroke(); g.setLineDash([]);
    g.fillStyle = 'rgba(255,255,255,.016)'; g.fillRect(X(-1.7), Z(-0.6), 3.4 * PX, 9 * PX);
    ROOMS.forEach((r) => {
      const c = rgb(r.c);
      g.fillStyle = `rgba(${c},.13)`; g.strokeStyle = `rgba(${c},.62)`; g.lineWidth = 3;
      g.beginPath(); g.roundRect(X(r.x0), Z(r.z0), (r.x1 - r.x0) * PX, (r.z1 - r.z0) * PX, PX * 0.22); g.fill(); g.stroke();
      const d = door(r); g.strokeStyle = 'rgba(229,181,58,.85)'; g.lineWidth = 2.5; g.beginPath();
      if (r.door === 'f') { const hx = d.x + (r.x1 < 0 ? 0.4 : -0.4); g.moveTo(X(hx), Z(r.z1)); g.lineTo(X(hx), Z(r.z1 + 0.7)); g.arc(X(hx), Z(r.z1), 0.7 * PX, Math.PI / 2, r.x1 < 0 ? Math.PI : 0, r.x1 >= 0); }
      else { const hz = d.z + 0.4, sx = r.x1 < 0 ? 1 : -1; g.moveTo(X(d.x), Z(hz)); g.lineTo(X(d.x + sx * 0.7), Z(hz)); g.arc(X(d.x), Z(hz), 0.7 * PX, sx > 0 ? 0 : Math.PI, -Math.PI / 2, sx > 0); }
      g.stroke();
    });
    g.fillStyle = 'rgba(229,181,58,.9)'; g.fillRect(X(-1.1), Z(-8.98), 2.2 * PX, 0.08 * PX);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); return t;
  }
  function door(r) { return r.door === 'f' ? { x: r.x1 < 0 ? r.x1 - 0.65 : r.x0 + 0.65, z: r.z1 } : { x: r.x1 < 0 ? r.x1 : r.x0, z: r.z1 - 0.65 }; }

  add(new THREE.BoxGeometry(24.6, 0.5, 18.6), std('#0c0d10', 0.9), 0, -0.251, 0, 0, scene, false);
  const plate = add(new THREE.PlaneGeometry(24, 18), new THREE.MeshStandardMaterial({ map: paint(), roughness: 0.92 }), 0, 0.002, 0, 0, scene, false);
  plate.rotation.x = -Math.PI / 2;

  /* ---------- walls: solid outside, glass cabins inside ---------- */
  const wallM = std('#17191e', 0.85), capM = std('#2b2f36', 0.55);
  function wall(x0, z0, x1, z1, h = 2.0, t = 0.22) {
    const len = Math.hypot(x1 - x0, z1 - z0), ry = -Math.atan2(z1 - z0, x1 - x0);
    add(new THREE.BoxGeometry(len, h, t), wallM, (x0 + x1) / 2, h / 2, (z0 + z1) / 2, ry);
    add(new THREE.BoxGeometry(len, 0.03, t + 0.02), capM, (x0 + x1) / 2, h + 0.015, (z0 + z1) / 2, ry, scene, false);
  }
  wall(-12.3, -9.1, -1.25, -9.1); wall(1.25, -9.1, 12.3, -9.1);
  wall(-12.2, -9.2, -12.2, 9.3); wall(12.2, -9.2, 12.2, 9.3);
  add(new THREE.BoxGeometry(0.16, 2.3, 0.3), capM, -1.25, 1.15, -9.1); add(new THREE.BoxGeometry(0.16, 2.3, 0.3), capM, 1.25, 1.15, -9.1);
  add(new THREE.BoxGeometry(2.66, 0.16, 0.3), capM, 0, 2.3, -9.1);
  const winTex = (() => {
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 80; const g = cv.getContext('2d'), r = rng(3);
    const gr = g.createLinearGradient(0, 0, 0, 80); gr.addColorStop(0, '#0d1420'); gr.addColorStop(1, '#1c2636'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 80);
    for (let i = 0; i < 260; i++) { const y = 30 + r() * 48; g.fillStyle = r() < 0.7 ? `rgba(255,214,160,${0.25 + r() * 0.5})` : `rgba(190,215,255,${0.25 + r() * 0.4})`; g.fillRect(r() * 1024, y, 1.6, 1.6); }
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const winM = new THREE.MeshBasicMaterial({ map: winTex, color: '#9aa6b8' }), mullM = std('#22252b', 0.6);
  [-1, 1].forEach((s) => {
    const p = add(new THREE.PlaneGeometry(11.5, 0.9), winM, s * 12.085, 1.2, 2.9, -s * Math.PI / 2, scene, false); p.receiveShadow = false;
    for (let z = -2.85; z <= 8.66; z += 1.15) add(new THREE.BoxGeometry(0.04, 0.95, 0.05), mullM, s * 12.07, 1.2, z, 0, scene, false);
  });

  // the clock on the back wall, at the time it happened: 8:45 PM
  {
    const ck = new THREE.Group(); ck.position.set(2.0, 1.12, -8.975); scene.add(ck);
    add(new THREE.CylinderGeometry(0.3, 0.3, 0.04, 48), std('#1d2025', 0.5, 0.2), 0, 0, 0, 0, ck, false).rotation.x = Math.PI / 2;
    add(new THREE.CircleGeometry(0.265, 48), std('#e9e5dc', 0.6), 0, 0, 0.022, 0, ck, false);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, m = add(new THREE.BoxGeometry(0.012, i % 3 ? 0.03 : 0.05, 0.004), std('#202227', 0.5), Math.sin(a) * 0.225, Math.cos(a) * 0.225, 0.025, 0, ck, false); m.rotation.z = -a; }
    const hand = (len, w, ang, c) => { const h = new THREE.Group(); h.position.z = 0.028; h.rotation.z = -ang; ck.add(h); add(new THREE.BoxGeometry(w, len, 0.006), std(c, 0.5), 0, len / 2 - 0.03, 0, 0, h, false); };
    hand(0.15, 0.022, ((8 + 45 / 60) / 12) * Math.PI * 2, '#1a1c20'); hand(0.22, 0.014, (45 / 60) * Math.PI * 2, '#1a1c20');
    add(new THREE.CircleGeometry(0.018, 16), new THREE.MeshBasicMaterial({ color: '#f08646' }), 0, 0, 0.034, 0, ck, false);
  }
  const railMats = [];
  ROOMS.forEach((r) => {
    const gm = new THREE.MeshStandardMaterial({ color: r.c, transparent: true, opacity: 0.13, roughness: 0.1, depthWrite: false });
    const rail = new THREE.MeshBasicMaterial({ color: r.c, transparent: true, opacity: 0.8 }); railMats.push(rail);
    const H = 0.95;
    const seg = (ax, az, bx, bz) => {
      const len = Math.hypot(bx - ax, bz - az); if (len < 0.05) return; const ry = -Math.atan2(bz - az, bx - ax);
      const p = add(new THREE.BoxGeometry(len, H, 0.04), gm, (ax + bx) / 2, H / 2, (az + bz) / 2, ry, scene, false); p.renderOrder = 2;
      add(new THREE.BoxGeometry(len, 0.03, 0.06), rail, (ax + bx) / 2, H, (az + bz) / 2, ry, scene, false);
    };
    const d = door(r);
    seg(r.x0, r.z0, r.x1, r.z0);
    if (r.door === 'f') { seg(r.x0, r.z1, d.x - 0.4, r.z1); seg(d.x + 0.4, r.z1, r.x1, r.z1); seg(r.x0, r.z0, r.x0, r.z1); seg(r.x1, r.z0, r.x1, r.z1); }
    else { seg(r.x0, r.z1, r.x1, r.z1); const sx = d.x, ox = sx === r.x0 ? r.x1 : r.x0; seg(ox, r.z0, ox, r.z1); seg(sx, r.z0, sx, d.z - 0.4); seg(sx, d.z + 0.4, sx, r.z1); }
  });

  /* ---------- furniture ---------- */
  const wood = std('#4a3f35', 0.55), woodDark = std('#2a2622', 0.6), metal = std('#1c1e22', 0.5, 0.3);
  const chairs = [];
  function table(x, z, w, d, ry = 0) {
    add(rr(w, d, Math.min(0.12, d / 3), 0.05), wood, x, 0.7, z, ry);
    const lx = w / 2 - 0.12;
    [-1, 1].forEach((s) => add(new THREE.BoxGeometry(0.06, 0.7, d * 0.75), metal, x + Math.cos(ry) * s * lx, 0.35, z - Math.sin(ry) * s * lx, ry));
  }
  function roundTable(x, z, r) {
    add(new THREE.CylinderGeometry(r, r, 0.05, 32), wood, x, 0.72, z);
    add(new THREE.CylinderGeometry(0.035, 0.035, 0.7, 10), metal, x, 0.36, z);
    add(new THREE.CylinderGeometry(0.24, 0.26, 0.03, 24), metal, x, 0.015, z);
  }
  ROOMS.forEach((r) => {
    const cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2, w = r.x1 - r.x0;
    if (r.k === 'conf') {
      const tw = w - 2.4; add(rr(tw, 1.05, 0.5, 0.05), wood, cx, 0.7, cz); [-1, 1].forEach((s) => add(new THREE.BoxGeometry(0.08, 0.7, 0.6), metal, cx + s * (tw / 2 - 0.6), 0.35, cz));
      for (let i = 0; i < 5; i++) { const x = cx - tw / 2 + 0.7 + (i * (tw - 1.4)) / 4; chairs.push([x, cz - 0.8, 0], [x, cz + 0.8, Math.PI]); }
    } else if (r.k === 'big') {
      table(cx - 0.5, cz + 0.2, 2.6, 1.05);
      [-0.85, 0, 0.85].forEach((o) => chairs.push([cx - 0.5 + o, cz - 0.55, 0], [cx - 0.5 + o, cz + 0.95, Math.PI]));
      table(r.x1 - 0.75, r.z0 + 0.75, 1.0, 0.6, Math.PI / 2); chairs.push([r.x1 - 1.35, r.z0 + 0.75, Math.PI / 2]);
    } else if (r.k === 'mid') {
      table(cx, cz + 0.15, 1.5, 0.8); [-0.42, 0.42].forEach((o) => chairs.push([cx + o, cz + 0.82, Math.PI])); chairs.push([cx, cz - 0.55, 0]);
    } else { roundTable(cx, cz, 0.42); chairs.push([cx - 0.78, cz, Math.PI / 2], [cx + 0.78, cz, -Math.PI / 2]); }
  });

  // The open floor: two desks at the front, four blocks of benches, two meeting tables at the back.
  const fronts = [-6.1, 6.1];
  fronts.forEach((x) => {
    table(x, -2.05, 2.0, 0.85); chairs.push([x, -2.72, 0]);
    add(new THREE.BoxGeometry(0.62, 0.36, 0.03), metal, x, 1.03, -1.82);
    add(new THREE.BoxGeometry(0.05, 0.28, 0.05), metal, x, 0.86, -1.8);
  });
  [-6.1, 6.1].forEach((x) => {
    table(x, 7.6, 2.2, 1.05);
    chairs.push([x - 0.5, 6.78, 0], [x + 0.5, 6.78, 0], [x - 1.45, 7.6, Math.PI / 2], [x + 1.45, 7.6, -Math.PI / 2]);
  });
  const benches = [], laptops = [];
  const r0 = rng(7), team = [];
  const SHIRT = ['#4b5563', '#5b6b7a', '#7a6a5b', '#55665c', '#6d5f73', '#8a7f6a', '#3f4a5a', '#9a8f84', '#5d7287', '#3e6b6b', '#6b3f46', '#8a7440', '#a3a09a', '#46505e'];
  const SKIN = ['#8d5a3b', '#a8714a', '#b98159', '#c99470', '#7a4b30', '#d2a07a', '#9b6644'];
  const HAIR = ['#141110', '#1f1915', '#2b211b', '#3a2c22', '#17130f'];
  BX.forEach((bx) => RZ.forEach((rz) => {
    benches.push([bx, rz - 0.62]);
    CX.forEach((cx) => {
      const x = bx + cx, z = rz; chairs.push([x, z, Math.PI]);
      const me = Math.abs(x - ME.x) < 0.01 && Math.abs(z - ME.z) < 0.01;
      if (me) { laptops.push([x, z - 0.62]); return; }
      if (r0() < 0.17) return;
      laptops.push([x, z - 0.62]);
      team.push({ x, z, yaw: Math.PI, shirt: SHIRT[(r0() * SHIRT.length) | 0], skin: SKIN[(r0() * SKIN.length) | 0], hair: HAIR[(r0() * HAIR.length) | 0], long: r0() < 0.36, ph: r0() * 6.28 });
    });
  }));
  [[-6.6, 6.78, 0], [-5.6, 6.78, 0], [-7.55, 7.6, Math.PI / 2]].forEach(([x, z, yaw]) => team.push({ x, z, yaw, shirt: SHIRT[(r0() * SHIRT.length) | 0], skin: SKIN[(r0() * SKIN.length) | 0], hair: HAIR[(r0() * HAIR.length) | 0], long: r0() < 0.4, ph: r0() * 6.28, meet: true }));

  function inst(geo, mat, list, fn, shadow = true) {
    const m = new THREE.InstancedMesh(geo, mat, list.length);
    list.forEach((it, i) => { dummy.position.set(0, 0, 0); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); fn(it, dummy); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); });
    m.castShadow = shadow; m.receiveShadow = true; scene.add(m); return m;
  }
  inst(rr(2.7, 0.62, 0.05, 0.045), wood, benches, ([x, z], d) => d.position.set(x, 0.72, z));
  inst(new THREE.BoxGeometry(2.62, 0.48, 0.03), woodDark, benches, ([x, z], d) => d.position.set(x, 0.46, z - 0.27));
  inst(new THREE.BoxGeometry(0.05, 0.72, 0.54), metal, benches.flatMap(([x, z]) => [[x - 1.3, z], [x + 1.3, z]]), ([x, z], d) => d.position.set(x, 0.36, z));
  const seatM = std('#25282e', 0.7), backM = std('#2e3239', 0.7);
  inst(rr(0.46, 0.44, 0.08, 0.07), seatM, chairs, ([x, z, y], d) => { d.position.set(x, 0.42, z); d.rotation.y = y; });
  inst(rr(0.44, 0.06, 0.025, 0.46), backM, chairs, ([x, z, y], d) => { d.position.set(x - Math.sin(y) * 0.22, 0.52, z - Math.cos(y) * 0.22); d.rotation.y = y; });
  inst(new THREE.CylinderGeometry(0.03, 0.03, 0.42, 8), metal, chairs, ([x, z], d) => d.position.set(x, 0.21, z));
  inst(new THREE.CylinderGeometry(0.2, 0.22, 0.03, 18), metal, chairs, ([x, z], d) => d.position.set(x, 0.015, z), false);
  const lapM = std('#5a5f68', 0.4, 0.4);
  inst(new THREE.BoxGeometry(0.34, 0.018, 0.24), lapM, laptops, ([x, z], d) => d.position.set(x, 0.775, z + 0.04));
  inst(new THREE.BoxGeometry(0.34, 0.22, 0.012), lapM, laptops, ([x, z], d) => { d.position.set(x, 0.885, z - 0.1); d.rotation.x = -0.28; });
  const screenM = new THREE.MeshBasicMaterial({ color: '#6d8cc9' });
  inst(new THREE.PlaneGeometry(0.3, 0.18), screenM, laptops, ([x, z], d) => { d.position.set(x, 0.887, z - 0.092); d.rotation.x = -0.28; }, false);

  /* ---------- the team, instanced: torso, head, hair and two arms each ---------- */
  const N = team.length;
  const fabric = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.85 }), skinMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6 }), hairMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95 });
  const mk = (geo, mat, n) => { const m = new THREE.InstancedMesh(geo, mat, Math.max(1, n)); m.count = n; m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); return m; };
  const armGeo = new THREE.CapsuleGeometry(0.046, 0.25, 4, 8); armGeo.translate(0, -0.17, 0);
  const mT = mk(new THREE.CapsuleGeometry(0.165, 0.28, 6, 14), fabric, N), mH = mk(new THREE.SphereGeometry(0.132, 18, 14), skinMat, N);
  const mAL = mk(armGeo, fabric, N), mAR = mk(armGeo, fabric, N);
  const shortI = team.filter((p) => !p.long), longI = team.filter((p) => p.long);
  const mHS = mk(new THREE.SphereGeometry(0.142, 18, 10, 0, Math.PI * 2, 0, 1.45), hairMat, N);
  const longGeo = new THREE.SphereGeometry(0.15, 18, 14, Math.PI * 1.5 - 2.1, 4.2, 0.7, 1.75); longGeo.scale(1.02, 1.22, 1.05);
  const mHL = mk(longGeo, hairMat, longI.length);
  const col = new THREE.Color();
  team.forEach((p, i) => { mT.setColorAt(i, col.set(p.shirt)); mAL.setColorAt(i, col); mAR.setColorAt(i, col); mH.setColorAt(i, col.set(p.skin)); });
  team.forEach((p, i) => mHS.setColorAt(i, col.set(p.hair)));
  longI.forEach((p, i) => { mHL.setColorAt(i, col.set(p.hair)); p.hi = i; });
  [mT, mH, mAL, mAR, mHS, mHL].forEach((m) => m.instanceColor && (m.instanceColor.needsUpdate = true));
  const dB = new THREE.Object3D(), dT = new THREE.Object3D(), dHd = new THREE.Object3D(), dL = new THREE.Object3D(), dR = new THREE.Object3D(), dHair = new THREE.Object3D(), dDrape = new THREE.Object3D();
  dB.add(dT); dT.add(dHd, dL, dR); dHd.add(dHair, dDrape); dHair.position.set(0, 0.022, -0.012); dHair.rotation.x = -0.32; dDrape.position.set(0, -0.004, -0.012);
  dT.position.set(0, 0.82, 0.02); dHd.position.set(0, 0.47, 0); dL.position.set(0.2, 0.2, 0); dR.position.set(-0.2, 0.2, 0);
  dHd.rotation.order = 'YXZ';
  const tScale = new THREE.Matrix4().makeScale(1.12, 1, 0.8), tmpM = new THREE.Matrix4();
  const DOWN = new THREE.Vector3(0, -1, 0), va = new THREE.Vector3(), vb = new THREE.Vector3(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion();
  const aimQ = (q, x, y, z) => q.setFromUnitVectors(DOWN, va.set(x, y, z).normalize());

  /* ---------- the two characters ---------- */
  const TORSO = new THREE.LatheGeometry([[0, 0], [0.15, 0], [0.168, 0.07], [0.172, 0.2], [0.182, 0.33], [0.2, 0.44], [0.212, 0.52], [0.19, 0.59], [0.12, 0.645], [0.06, 0.66], [0, 0.662]].map(([r, y]) => new THREE.Vector2(r, y)), 36);
  function person(o) {
    const M = (c, r = 0.8) => std(c, r);
    const skin = M(o.skin, 0.55), top = M(o.top), legs = M(o.legs), shoe = M(o.shoe, 0.45), hair = M(o.hair, 0.95), ink = M('#120e0c', 0.4);
    const g = new THREE.Group(), body = new THREE.Group(); g.add(body); scene.add(g);
    const P = {};
    const leg = (sx) => {
      const hip = new THREE.Group(); hip.position.set(sx * 0.092, 0.88, 0); body.add(hip);
      add(new THREE.CapsuleGeometry(0.088, 0.27, 4, 14), legs, 0, -0.215, 0, 0, hip);
      const knee = new THREE.Group(); knee.position.set(0, -0.43, 0); hip.add(knee);
      add(new THREE.CapsuleGeometry(0.074, 0.26, 4, 14), legs, 0, -0.2, 0, 0, knee);
      add(rr(0.13, 0.27, 0.055, 0.075), shoe, 0, -0.445, 0.045, 0, knee);
      return { hip, knee };
    };
    P.L = leg(1); P.R = leg(-1);
    const torso = new THREE.Group(); torso.position.set(0, 0.86, 0); body.add(torso); P.torso = torso;
    add(TORSO, top, 0, 0, 0, 0, torso).scale.set(1.08, 1, 0.74);
    add(new THREE.SphereGeometry(0.16, 20, 12), legs, 0, 0.03, 0, 0, torso).scale.set(1.08, 0.45, 0.8);
    if (o.under === 'v') {
      const sh = new THREE.Shape(); sh.moveTo(-0.072, 0.6); sh.lineTo(0.072, 0.6); sh.lineTo(0, 0.37); sh.lineTo(-0.072, 0.6);
      add(new THREE.ShapeGeometry(sh), M(o.shirt, 0.8), 0, 0, 0.16, 0, torso, false);
      [-1, 1].forEach((s2) => { const l = new THREE.Shape(); l.moveTo(s2 * 0.072, 0.6); l.lineTo(s2 * 0.13, 0.55); l.lineTo(s2 * 0.03, 0.33); l.lineTo(0, 0.37); l.lineTo(s2 * 0.072, 0.6); add(new THREE.ShapeGeometry(l), M(o.lapel, 0.7), 0, 0, 0.162, 0, torso, false); });
      [0.3, 0.2].forEach((y) => add(new THREE.SphereGeometry(0.01, 8, 6), ink, 0, y, 0.136, 0, torso, false));
    } else if (o.under) add(new THREE.BoxGeometry(0.11, 0.44, 0.02), M(o.under, 0.9), 0, 0.34, 0.125, 0, torso, false);
    if (o.collar) {
      add(new THREE.TorusGeometry(0.078, 0.02, 8, 24), top, 0, 0.652, 0.005, 0, torso, false).rotation.x = Math.PI / 2;
      [-1, 1].forEach((s2) => { const c2 = add(new THREE.BoxGeometry(0.062, 0.045, 0.014), top, s2 * 0.052, 0.618, 0.1, 0, torso, false); c2.rotation.set(-0.45, 0, s2 * 0.55); });
    }
    (o.details || []).forEach(([w, h, d, x, y, z, c, rz = 0]) => { const m = add(new THREE.BoxGeometry(w, h, d), M(c, 0.7), x, y, z, 0, torso, false); m.rotation.z = rz; });
    add(new THREE.CylinderGeometry(0.058, 0.066, 0.14, 14), skin, 0, 0.68, 0, 0, torso);
    const head = new THREE.Group(); head.position.set(0, 0.875, 0); head.rotation.order = 'YXZ'; torso.add(head); P.head = head;
    add(new THREE.SphereGeometry(0.165, 48, 36), skin, 0, 0, 0, 0, head).scale.set(0.93, 1.06, 0.97);
    [-1, 1].forEach((s2) => {
      add(new THREE.SphereGeometry(0.036, 12, 10), skin, s2 * 0.158, -0.012, -0.005, 0, head).scale.set(0.6, 1, 0.8);
      add(new THREE.SphereGeometry(0.02, 12, 10), ink, s2 * 0.057, -0.004, 0.153, 0, head, false).scale.set(1, 1.3, 0.55);
      add(new THREE.BoxGeometry(0.058, 0.012, 0.014), hair, s2 * 0.058, 0.05, 0.154, 0, head, false).rotation.z = s2 * -0.1;
    });
    add(new THREE.SphereGeometry(0.026, 12, 10), skin, 0, -0.04, 0.158, 0, head, false).scale.set(0.8, 1, 1);
    if (!o.beard) add(new THREE.TorusGeometry(0.03, 0.0065, 6, 18, Math.PI), ink, 0, -0.074, 0.145, 0, head, false).rotation.z = Math.PI;
    const cap = add(new THREE.SphereGeometry(0.172, 56, 40), hair, 0, o.hairY || 0.04, -(o.hairZ || 0.02), 0, head); cap.scale.set(o.hairW || 1, o.hairH || 0.95, 1.02);
    if (o.quiff) { const q = add(new THREE.SphereGeometry(0.1, 20, 12), hair, 0, 0.152, 0.03, 0, head); q.scale.set(1.3, 0.55, 1.05); q.rotation.x = -0.2; }
    if (o.long) add(new THREE.SphereGeometry(0.178, 32, 18, Math.PI * 1.5 - 2.0, 4.0, 0.9, 1.55), hair, 0, -0.02, -0.03, 0, head).scale.set(1, 1.28, 1.05);
    if (o.beard) {
      const bd = add(new THREE.SphereGeometry(0.173, 48, 20, Math.PI / 2 - 1.55, 3.1, 1.66, 1.12), hair, 0, -0.006, 0.0, 0, head); bd.scale.set(0.95, 1.08, 1); bd.rotation.x = 0.27;
      add(new THREE.CapsuleGeometry(0.015, 0.064, 4, 8), hair, 0, -0.068, 0.152, 0, head, false).rotation.z = Math.PI / 2;
    }
    const arm = (sx) => {
      const sh = new THREE.Group(); sh.position.set(sx * 0.232, 0.55, 0); torso.add(sh);
      add(new THREE.CapsuleGeometry(0.066, 0.2, 4, 12), top, 0, -0.15, 0, 0, sh);
      const el = new THREE.Group(); el.position.set(0, -0.3, 0); sh.add(el);
      add(new THREE.CapsuleGeometry(0.058, 0.18, 4, 12), top, 0, -0.135, 0, 0, el);
      add(new THREE.SphereGeometry(0.052, 14, 10), skin, 0, -0.3, 0, 0, el).scale.set(0.8, 1.1, 0.72);
      return { sh, el };
    };
    P.AL = arm(1); P.AR = arm(-1);
    g.scale.setScalar(o.scale || 1);
    return { g, body, P };
  }
  function pose(ch, o) {
    const P = ch.P;
    P.L.hip.rotation.x = o.hl || 0; P.L.knee.rotation.x = o.kl || 0; P.R.hip.rotation.x = o.hr || 0; P.R.knee.rotation.x = o.kr || 0;
    const arm = (A, d) => { aimQ(qa, d[0], d[1], d[2]); A.sh.quaternion.copy(qa); aimQ(qb, d[3], d[4], d[5]); A.el.quaternion.copy(qa).invert().multiply(qb); };
    arm(P.AL, o.al); arm(P.AR, o.ar);
    P.head.rotation.set(o.hp || 0, o.hy || 0, 0);
    ch.body.position.set(0, o.by || 0, o.bz || 0);
  }
  const me0 = person({ skin: '#b07c58', hair: '#171210', top: '#6e6a40', under: '#ecebe6', legs: '#2b3242', shoe: '#e4e1da', beard: true, collar: true, hairY: 0.088, hairZ: 0.056, hairH: 1.0, hairW: 0.99,
    details: [[0.085, 0.022, 0.012, 0.095, 0.46, 0.137, '#5b5734'], [0.085, 0.022, 0.012, -0.095, 0.46, 0.137, '#5b5734'], [0.011, 0.062, 0.008, 0.095, 0.505, 0.142, '#e9e9e9', -0.5]] });
  const cof = person({ skin: '#c4906b', hair: '#3d3936', top: '#253250', under: 'v', shirt: '#cdd8ea', lapel: '#1c2640', legs: '#24262b', shoe: '#4a3427', hairY: 0.05, hairZ: 0.035, hairH: 0.9, hairW: 0.965, scale: 1.04,
    details: [[0.03, 0.026, 0.01, 0.105, 0.47, 0.14, '#cdd8ea']] });

  // People standing around that day: two by the cabin he came out of, two near the front.
  const EXTRA = [
    { x: -2.2, z: -3.3, f: [-2.95, -2.85], o: { skin: '#a8714a', hair: '#1f1915', top: '#5b6b7a', legs: '#2a2d33', shoe: '#2b2b2b' } },
    { x: -2.95, z: -2.85, f: [-2.2, -3.3], o: { skin: '#d2a07a', hair: '#2b211b', top: '#8a7f6a', legs: '#3a3f4a', shoe: '#d9d6cf', long: true } },
    { x: 2.3, z: -2.55, f: [2.95, -2.05], o: { skin: '#8d5a3b', hair: '#141110', top: '#3e6b6b', legs: '#24262b', shoe: '#2b2b2b' } },
    { x: 2.95, z: -2.05, f: [2.3, -2.55], o: { skin: '#c99470', hair: '#17130f', top: '#a3a09a', legs: '#2b3242', shoe: '#e4e1da', long: true } },
  ].map((e) => ({ ...e, ch: person(e.o), yaw: Math.atan2(e.f[0] - e.x, e.f[1] - e.z) }));

  /* ---------- markers, light, and the beam ---------- */
  const ringM = new THREE.MeshBasicMaterial({ color: '#f08646', transparent: true, opacity: 0.8, depthWrite: false });
  const here = add(new THREE.RingGeometry(0.5, 0.56, 64), ringM, SPOT.x, 0.012, SPOT.z, 0, scene, false); here.rotation.x = -Math.PI / 2;
  const hereFill = add(new THREE.CircleGeometry(0.5, 64), new THREE.MeshBasicMaterial({ color: '#f08646', transparent: true, opacity: 0.12, depthWrite: false }), SPOT.x, 0.011, SPOT.z, 0, scene, false); hereFill.rotation.x = -Math.PI / 2;
  const meRingM = ringM.clone(); const meRing = add(new THREE.RingGeometry(0.34, 0.39, 48), meRingM, ME.x, 0.012, ME.z, 0, scene, false); meRing.rotation.x = -Math.PI / 2;

  const hemi = new THREE.HemisphereLight(0xb4c2da, 0x17120e, 1.15); scene.add(hemi);
  const key = new THREE.DirectionalLight(0xfff0e0, 2.3); key.position.set(-9, 17, 8); key.castShadow = true;
  key.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048); Object.assign(key.shadow.camera, { left: -15, right: 15, top: 13, bottom: -13, near: 1, far: 60 });
  key.shadow.camera.updateProjectionMatrix(); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; scene.add(key);
  const spot = new THREE.SpotLight(0xffd2a6, 0, 0, 0.3, 0.55, 0); spot.position.set(0, 9.5, -1.45); spot.target.position.copy(SPOT);
  spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -0.0005; scene.add(spot, spot.target);
  const beamMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uOp: { value: 0 }, uCol: { value: new THREE.Color(0xffd7b0) } },
    vertexShader: 'varying float vY; varying vec3 vN; varying vec3 vV; void main(){ vY = uv.y; vec4 wp = modelMatrix * vec4(position, 1.0); vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - wp.xyz); gl_Position = projectionMatrix * viewMatrix * wp; }',
    fragmentShader: 'uniform float uOp; uniform vec3 uCol; varying float vY; varying vec3 vN; varying vec3 vV; void main(){ float f = abs(dot(normalize(vN), normalize(vV))); float a = pow(f, 2.4) * (0.18 + 0.82 * vY) * smoothstep(0.0, 0.12, vY); gl_FragColor = vec4(uCol * a * uOp, 1.0); }',
  });
  const beam = add(new THREE.CylinderGeometry(0.1, 2.75, 9.4, 64, 1, true), beamMat, SPOT.x, 4.7, SPOT.z, 0, scene, false); beam.renderOrder = 5;
  const DN = 140, dpos = new Float32Array(DN * 3), dseed = [];
  for (let i = 0; i < DN; i++) dseed.push([Math.random(), Math.random() * 6.28, Math.random()]);
  const dgeo = new THREE.BufferGeometry(); dgeo.setAttribute('position', new THREE.BufferAttribute(dpos, 3));
  const dust = new THREE.Points(dgeo, new THREE.PointsMaterial({ color: 0xffe2c4, size: small ? 2 : 2.4, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(dust);

  /* ---------- labels over the model ---------- */
  const tags = [], vv = new THREE.Vector3();
  function tag(cls, html, at, vis) { const el = document.createElement('div'); el.className = 'tg ' + cls; el.innerHTML = `<span>${html}</span>`; tagLayer.appendChild(el); tags.push({ el, at, vis, o: -1 }); return el; }
  const planOnly = (p) => 1 - ss(0.11, 0.2, p);
  ROOMS.forEach((r) => { const el = tag('rm', r.n, () => vv.set((r.x0 + r.x1) / 2, 0.1, port ? (r.z0 + r.z1) / 2 : r.z1 - 0.35), planOnly); if (r.x1 - r.x0 > 6 || r.vp) tags[tags.length - 1].vert = el; });
  tag('rm', 'Corridor', () => vv.set(0, 0.1, port ? -5.0 : -6.2), planOnly);
  tag('rm', 'Entry', () => vv.set(0, 0.1, -8.55), planOnly);
  tag('rm dim', 'Open floor', () => vv.set(0, 0.1, 6.9), planOnly);
  tag('here', 'Where it happened', () => (port ? vv.set(SPOT.x - 1.0, 0.1, SPOT.z) : vv.set(SPOT.x, 0.1, SPOT.z + 0.95)), (p) => 1 - ss(0.14, 0.22, p));
  const headW = (ch, dy) => ch.P.head.getWorldPosition(vv).add(va.set(0, dy, 0));
  tag('me', 'Me', () => headW(me0, 0.42), (p) => Math.max(1 - ss(0.14, 0.22, p), ss(0.5, 0.53, p) * (1 - ss(0.84, 0.87, p))));
  tag('cf', 'Team lead', () => headW(cof, 0.42), (p) => ss(0.25, 0.28, p) * (1 - ss(0.6, 0.63, p)));
  tags[tags.length - 1].clamp = 'c'; tags[tags.length - 2].clamp = 'c';
  tag('bub', '“Your effort isn’t going unnoticed. Good job.”', () => headW(cof, 0.5), (p) => ss(0.73, 0.755, p) * (1 - ss(0.865, 0.89, p))); tags[tags.length - 1].clamp = 'b';

  /* ---------- paths ---------- */
  function path(pts) {
    const seg = []; let L = 0;
    for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], l = Math.hypot(bx - ax, bz - az); seg.push({ ax, az, bx, bz, l, L0: L, yaw: Math.atan2(bx - ax, bz - az) }); L += l; }
    return { L, at(u) { const d = c01(u) * L; let s = seg[seg.length - 1]; for (const x of seg) if (d <= x.L0 + x.l) { s = x; break; } const k = c01((d - s.L0) / s.l); return { x: lerp(s.ax, s.bx, k), z: lerp(s.az, s.bz, k), yaw: s.yaw, d }; } };
  }
  const cfPath = path([[-4.0, -4.75], [-2.95, -4.25], [-1.4, -4.25], [-0.45, -2.9], CF_END]);
  const jsPath = path([[ME.x, ME.z + 0.15], [10.75, 3.22], [10.75, -0.6], [1.7, -0.8], JS_END]);

  /* ---------- per-frame ---------- */
  let port = false, ov = null, W = 1, H = 1, pd = reduced ? 0.93 : 0, target = pd, mx = 0, my = 0, smx = 0, smy = 0, cfYaw = 0, jsYaw = Math.PI, forced = false;
  const cK = { t: [0, 0, 0], el: 0, az: 0, s: 0, w: 0, oy: 0 };
  function camAt(p) {
    let i = 0; while (i < K.length - 2 && p > K[i + 1].p) i++;
    const port = W / H < 0.85, f = (k, n) => (port && k.m && k.m[n] !== undefined ? k.m[n] : k[n]);
    const a = K[i], b = K[i + 1], u = ss(0, 1, (p - a.p) / (b.p - a.p));
    for (let j = 0; j < 3; j++) cK.t[j] = lerp(a.t[j], b.t[j], u);
    for (const n of ['el', 'az', 's', 'w', 'oy']) cK[n] = lerp(f(a, n), f(b, n), u);
    return cK;
  }
  const cap = [...stage.querySelectorAll('.cp')].map((el) => ({ el, a: +el.dataset.a, b: +el.dataset.b }));
  const end = stage.querySelector('.fl-end'), bar = stage.querySelector('.fl-bar i'), hint = stage.querySelector('.fl-hint');

  function frame(t, dt) {
    const p = pd; port = W / H < 0.85;
    // camera
    const c = ov || camAt(p), par = ov ? 0 : ss(0.14, 0.3, p);
    const el = THREE.MathUtils.degToRad(c.el + smy * 3 * par), az = THREE.MathUtils.degToRad(c.az + smx * 7 * par), R = 70;
    cam.position.set(c.t[0] + R * Math.cos(el) * Math.sin(az), c.t[1] + R * Math.sin(el), c.t[2] + R * Math.cos(el) * Math.cos(az));
    cam.lookAt(c.t[0], c.t[1], c.t[2]);
    const asp = W / H, size = Math.max(c.s, c.w / asp), hh = size / 2;
    cam.left = -hh * asp; cam.right = hh * asp; cam.top = hh - c.oy * size; cam.bottom = -hh - c.oy * size; cam.updateProjectionMatrix();

    // light
    const sp = ss(0.4, 0.5, p), fin = ss(0.86, 0.93, p), dim = sp * (1 - 0.35 * fin);
    hemi.intensity = lerp(1.15, 0.42, dim); key.intensity = lerp(2.3, 0.7, dim);
    spot.intensity = 7.5 * sp; beamMat.uniforms.uOp.value = 0.5 * sp; dust.material.opacity = 0.55 * sp;
    screenM.color.setRGB(lerp(0.15, 0.1, dim), lerp(0.26, 0.2, dim), lerp(0.6, 0.48, dim));
    railMats.forEach((m) => (m.opacity = lerp(0.8, 0.45, dim)));
    const pulse = 0.5 + 0.5 * Math.sin(t * 3);
    ringM.opacity = (1 - ss(0.3, 0.42, p)) * (0.55 + 0.4 * pulse); hereFill.material.opacity = (1 - ss(0.3, 0.42, p)) * 0.14;
    meRingM.opacity = (1 - ss(0.5, 0.55, p)) * (0.5 + 0.4 * pulse);
    for (let i = 0; i < DN; i++) { const [r, a, s] = dseed[i], y = ((s + t * 0.03) % 1) * 7.5 + 0.4, rad = Math.sqrt(r) * (2.6 * (1 - y / 9.4)); dpos[i * 3] = SPOT.x + Math.cos(a + t * 0.05) * rad; dpos[i * 3 + 1] = y; dpos[i * 3 + 2] = SPOT.z + Math.sin(a + t * 0.05) * rad; }
    dgeo.attributes.position.needsUpdate = true;

    // team lead: walks in, stops at the front, gestures, then an arm round my shoulder
    const cu = ease((p - 0.22) / 0.2), cpt = cfPath.at(cu), walkC = ss(0, 0.03, cu) * (1 - ss(0.97, 1, cu));
    const gest = ss(0.44, 0.47, p) * (1 - ss(0.55, 0.58, p)), point = ss(0.58, 0.62, p) * (1 - ss(0.69, 0.72, p)), hug = ss(0.72, 0.76, p) * (1 - ss(0.93, 0.97, p));
    const cyT = cu < 0.995 ? cpt.yaw : 0 + point * 0.35 + hug * 0.12;
    cfYaw = alerp(cfYaw, cyT, forced ? 1 : 1 - Math.exp(-dt * 9));
    cof.g.position.set(cpt.x, 0, cpt.z); cof.g.rotation.y = cfYaw;
    const ph = (cpt.d / 1.15) * Math.PI * 2, sw = Math.sin(ph) * 0.5 * walkC;
    const talk = Math.sin(t * 2.4) * 0.12 * gest;
    const restL = [0.12, -1, 0.05, 0.1, -1, 0.15], restR = [-0.12, -1, 0.05, -0.1, -1, 0.15];
    const mixA = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
    let ar = mixA(restR, [-0.15, -1, -sw * 1.2, -0.1, -0.9, -sw * 1.2 + 0.25], walkC);
    ar = mixA(ar, [-0.25, -0.75, 0.55, -0.15, 0.35 + talk, 1], gest);
    let al = mixA(restL, [0.15, -1, sw * 1.2, 0.1, -0.9, sw * 1.2 + 0.25], walkC);
    al = mixA(al, [0.7, -0.55, 0.45, 0.85, -0.1, 0.55], point);
    al = mixA(al, [0.95, 0.22, -0.08, 0.55, -0.12, 0.82], hug);
    pose(cof, { hl: -sw, kl: Math.max(0, Math.sin(ph)) * 0.6 * walkC, hr: sw, kr: Math.max(0, -Math.sin(ph)) * 0.6 * walkC, al, ar, by: Math.abs(Math.sin(ph)) * 0.025 * walkC, hp: -0.05 * gest, hy: hug * 0.25 + point * 0.2 });

    // me: typing, look up, stand, walk to the front, hand on heart
    const look = ss(0.4, 0.48, p), stand = ss(0.52, 0.56, p), ju = ease((p - 0.555) / 0.15), jpt = jsPath.at(ju), walkJ = ss(0, 0.03, ju) * (1 - ss(0.97, 1, ju));
    const sitK = 1 - stand;
    const jx = ju > 0 ? jpt.x : ME.x, jz = ju > 0 ? jpt.z : lerp(ME.z - 0.02, ME.z + 0.15, stand);
    const jyT = ju <= 0 ? Math.PI : ju < 0.995 ? jpt.yaw : 0;
    jsYaw = alerp(jsYaw, jyT, forced ? 1 : 1 - Math.exp(-dt * 9));
    me0.g.position.set(jx, 0, jz); me0.g.rotation.y = jsYaw;
    const jph = (jpt.d / 1.05) * Math.PI * 2, jsw = Math.sin(jph) * 0.5 * walkJ, typ = (1 - look) * sitK;
    const heart = ss(0.79, 0.82, p) * (1 - ss(0.92, 0.95, p));
    let jl = mixA([0.12, -1, 0.05, 0.1, -1, 0.15], [0.1, -0.5, 0.85, 0.05, -0.3, 1], sitK);
    let jr = mixA([-0.12, -1, 0.05, -0.1, -1, 0.15], [-0.1, -0.5, 0.85, -0.05, -0.3, 1], sitK);
    const tw = Math.sin(t * 17) * 0.08 * typ;
    jl[4] += tw; jr[4] -= tw;
    jl = mixA(jl, [0.15, -1, jsw * 1.2, 0.1, -0.9, jsw * 1.2 + 0.25], walkJ);
    jr = mixA(jr, [-0.15, -1, -jsw * 1.2, -0.1, -0.9, -jsw * 1.2 + 0.25], walkJ);
    jr = mixA(jr, [0.05, -0.88, 0.47, 0.85, 0.5, 0.15], heart);
    pose(me0, { hl: lerp(-jsw, -Math.PI / 2, sitK), kl: lerp(Math.max(0, Math.sin(jph)) * 0.6 * walkJ, Math.PI / 2, sitK), hr: lerp(jsw, -Math.PI / 2, sitK), kr: lerp(Math.max(0, -Math.sin(jph)) * 0.6 * walkJ, Math.PI / 2, sitK),
      al: jl, ar: jr, by: lerp(Math.abs(Math.sin(jph)) * 0.025 * walkJ, -0.4, sitK), bz: sitK * -0.02, hp: lerp(0, 0.3, typ) - 0.08 * look * sitK + heart * 0.12, hy: -0.22 * hug * (1 - heart * 0.5) });

    // the team: typing, then everyone looks up to the front, then applause
    const clap = ss(0.76, 0.79, p) * (1 - ss(0.93, 0.98, p));
    const lx = ju > 0 ? lerp(cpt.x, (cpt.x + jx) / 2, ss(0, 0.4, ju)) : cpt.x, lz = ju > 0 ? lerp(cpt.z, (cpt.z + jz) / 2, ss(0, 0.4, ju)) : cpt.z;
    const lookW = look;
    const typing = 1 - look;
    EXTRA.forEach((e, i) => {
      e.ch.g.position.set(e.x, 0, e.z); e.ch.g.rotation.y = alerp(e.yaw, Math.atan2(lx - e.x, lz - e.z), look);
      const cl = Math.sin(t * 14 + i * 1.7) * 0.5 + 0.5, chat = (1 - look) * Math.sin(t * 2 + i * 2) * 0.12;
      let al = [0.12, -1, 0.05, 0.1, -1, 0.15], ar = [-0.12, -1, 0.05, -0.1, -1, 0.15];
      if (i % 2 === 0) ar = mixA(ar, [-0.2, -0.85, 0.4, -0.1, 0.1 + chat, 1], 1 - look);
      al = mixA(al, [0.15, -0.6, 0.78, -(0.55 + 0.35 * cl), 0.35, 0.75], clap);
      ar = mixA(ar, [-0.15, -0.6, 0.78, 0.55 + 0.35 * cl, 0.35, 0.75], clap);
      pose(e.ch, { al, ar, hp: -0.04 * look });
    });
    team.forEach((q, i) => {
      const rel = wrap(Math.atan2(lx - q.x, lz - q.z) - q.yaw);
      const tq = Math.max(-0.55, Math.min(0.55, rel * 0.35)) * lookW, hq = Math.max(-1.1, Math.min(1.1, rel * 0.65)) * lookW;
      dB.position.set(q.x, 0, q.z); dB.rotation.y = q.yaw + tq;
      dT.position.y = 0.82 + Math.sin(t * 1.6 + q.ph) * 0.004;
      dHd.rotation.set(lerp(0.28, -0.12, look) + (q.meet ? -0.05 : 0), hq - tq, 0);
      const ty = Math.sin(t * 16 + q.ph) * 0.09 * typing, cl = Math.sin(t * 15 + q.ph) * 0.5 + 0.5;
      // arm directions in torso space: typing on the laptop, resting, clapping
      let L = [lerp(0.08, -0.06, typing), lerp(-1, -0.55 + ty, typing), lerp(0.1, 0.85, typing)];
      let Rr = [lerp(-0.08, 0.06, typing), lerp(-1, -0.55 - ty, typing), lerp(0.1, 0.85, typing)];
      if (look > 0) { L = [lerp(L[0], 0.0, look), lerp(L[1], -0.62, look), lerp(L[2], 0.78, look)]; Rr = [lerp(Rr[0], 0.0, look), lerp(Rr[1], -0.62, look), lerp(Rr[2], 0.78, look)]; }
      if (clap > 0) { L = [lerp(L[0], -(0.3 + 0.35 * cl), clap), lerp(L[1], -0.05, clap), lerp(L[2], 0.92, clap)]; Rr = [lerp(Rr[0], 0.3 + 0.35 * cl, clap), lerp(Rr[1], -0.05, clap), lerp(Rr[2], 0.92, clap)]; }
      aimQ(dL.quaternion, L[0], L[1], L[2]); aimQ(dR.quaternion, Rr[0], Rr[1], Rr[2]);
      dB.updateMatrixWorld(true);
      mT.setMatrixAt(i, tmpM.multiplyMatrices(dT.matrixWorld, tScale)); mH.setMatrixAt(i, dHd.matrixWorld);
      mAL.setMatrixAt(i, dL.matrixWorld); mAR.setMatrixAt(i, dR.matrixWorld);
      mHS.setMatrixAt(i, dHair.matrixWorld); if (q.long) mHL.setMatrixAt(q.hi, dDrape.matrixWorld);
    });
    [mT, mH, mAL, mAR, mHS, mHL].forEach((m) => (m.instanceMatrix.needsUpdate = true));

    renderer.render(scene, cam);

    // overlay
    for (const g of tags) {
      if (g.vert) g.el.classList.toggle('v', port);
      const o = g.vis(p);
      if (o <= 0.01) { if (g.o !== 0) { g.el.style.opacity = 0; g.o = 0; } continue; }
      g.at().project(cam); const x = (vv.x * 0.5 + 0.5) * W, y = (-vv.y * 0.5 + 0.5) * H;
      let X = x;
      if (g.clamp) { const bw = g.el.firstChild.offsetWidth || 200, k = g.clamp === 'b' ? 0.16 : 0.5; X = Math.min(W - 14 - (1 - k) * bw, Math.max(14 + k * bw, x)); }
      g.el.style.transform = `translate3d(${X.toFixed(1)}px,${y.toFixed(1)}px,0)`; g.el.style.opacity = o.toFixed(3); g.o = o;
    }
    cap.forEach((c2) => c2.el.classList.toggle('on', p >= c2.a && p < c2.b));
    end.classList.toggle('on', fin > 0.5); end.style.setProperty('--f', fin.toFixed(3));
    bar.style.transform = `scaleY(${p.toFixed(4)})`;
    hint.style.opacity = (1 - ss(0.005, 0.03, p)).toFixed(3);
  }

  function resize() { const r = stage.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height); renderer.setSize(W, H, false); }
  resize(); const ro = new ResizeObserver(resize); ro.observe(stage);
  const onMove = (e) => { const r = stage.getBoundingClientRect(); mx = ((e.clientX - r.left) / r.width) * 2 - 1; my = ((e.clientY - r.top) / r.height) * 2 - 1; }, onLeave = () => { mx = 0; my = 0; };
  stage.addEventListener('pointermove', onMove); stage.addEventListener('pointerleave', onLeave);

  let live = false, last = performance.now(), raf = 0;
  const io = new IntersectionObserver(([e]) => { live = e.isIntersecting; if (live && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }, { rootMargin: '100px' });
  io.observe(stage);
  function loop(now) {
    raf = 0; if (!live) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!forced) { target = reduced ? 0.93 : c01(getP()); pd += (target - pd) * (1 - Math.exp(-dt * 5.5)); if (Math.abs(target - pd) < 0.0002) pd = target; smx += (mx - smx) * (1 - Math.exp(-dt * 3)); smy += (my - smy) * (1 - Math.exp(-dt * 3)); }
    frame(reduced ? 0 : now / 1000, dt);
    raf = requestAnimationFrame(loop);
  }
  const destroy = () => {
    live = false; cancelAnimationFrame(raf); raf = 0; io.disconnect(); ro.disconnect();
    stage.removeEventListener('pointermove', onMove); stage.removeEventListener('pointerleave', onLeave);
    scene.traverse((o) => { o.geometry?.dispose(); [].concat(o.material || []).forEach((m) => { m.map?.dispose(); m.dispose(); }); });
    renderer.dispose(); renderer.forceContextLoss(); tagLayer.innerHTML = '';
  };
  const api = { destroy, set(p, t = 1) { forced = true; pd = p; frame(t, 0.016); }, view(v) { ov = v ? { w: v.s, oy: 0, ...v } : null; frame(1, 0.016); }, release() { forced = false; } };
  return api;
}
