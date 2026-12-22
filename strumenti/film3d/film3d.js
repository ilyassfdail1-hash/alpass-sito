/* Il film di al pass!: mentre si scorre, la comanda con il nome del locale esce dalle mani di Tic e attraversa il ristorante.
   Un mondo solo, in 3D, costruito qui: niente video e niente modelli scaricati. three.js, licenza MIT. */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, Shape, ExtrudeGeometry, SphereGeometry, BoxGeometry, CylinderGeometry, TorusGeometry, ConeGeometry,
  CapsuleGeometry, PlaneGeometry, CircleGeometry, Vector3, Matrix4, Quaternion, Euler, Color, Float32BufferAttribute, MeshStandardMaterial, MeshPhysicalMaterial, MeshBasicMaterial,
  CanvasTexture, TextureLoader, PointLight, SRGBColorSpace, NoToneMapping, PCFShadowMap, AdditiveBlending, Fog, DoubleSide
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { creaTic, luci, foglio, disegnaComanda } from './tic3d.js';

const BLU = 0x2b3f95, F = -1.9, PI = Math.PI;
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), liscio = (a, b, x) => { const t = lim((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const molla = t => t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
let seme = 11; const caso = () => (seme = seme * 16807 % 2147483647) / 2147483647;

/* tante forme, un oggetto solo: il telefono disegna in fretta */
class Mucchio {
  constructor() { this.g = []; }
  metti(geo, col, pos = [0, 0, 0], rot = [0, 0, 0], sc = [1, 1, 1]) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone(); g.deleteAttribute('uv');
    g.applyMatrix4(new Matrix4().compose(new Vector3(...pos), new Quaternion().setFromEuler(new Euler(...rot)), new Vector3(...sc)));
    const c = new Color(col), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
    g.setAttribute('color', new Float32BufferAttribute(a, 3)); this.g.push(g); return this;
  }
  mesh(mat, ombra = true) { const m = new Mesh(mergeGeometries(this.g), mat); m.castShadow = ombra; m.receiveShadow = true; this.g.forEach(g => g.dispose()); return m; }
}
const box = (w, h, d) => new BoxGeometry(w, h, d), cil = (a, b, h, s = 28, ap = false) => new CylinderGeometry(a, b, h, s, 1, ap), sfe = (r, a = 22, b = 16) => new SphereGeometry(r, a, b), cap = (r, l) => new CapsuleGeometry(r, l, 5, 14);

function persona(m, { x, dir, maglia, pelle, capelli, cuoco = false, y = 0, z = 0 }) {
  /* dir: +1 guarda verso +x, -1 verso -x, 0 verso chi guarda */
  const r = dir === 0 ? -PI / 2 : dir > 0 ? 0 : PI, P = (a, b, c) => [x + a * Math.cos(r) + c * Math.sin(r), y + b, z - a * Math.sin(r) + c * Math.cos(r)];
  m.metti(cap(0.37, 0.55), maglia, P(0, 1.55, 0));
  m.metti(sfe(0.36), pelle, P(0.03, 2.45, 0)); m.metti(sfe(0.06, 10, 8), pelle, P(0.4, 2.42, 0));
  [-0.13, 0.13].forEach(e => m.metti(sfe(0.045, 10, 8), 0x0e0f12, P(0.335, 2.52, e)));
  [-0.4, 0.4].forEach(e => { m.metti(cap(0.1, 0.5), maglia, P(0.28, 1.5, e), [0, r, -1.15]); m.metti(sfe(0.12, 12, 10), pelle, P(0.6, 1.36, e)); });
  if (cuoco) { m.metti(cil(0.33, 0.32, 0.26), 0xffffff, P(0, 2.8, 0)); [[0, 0], [0.18, 0.12], [-0.18, 0.12], [0.1, -0.2], [-0.12, -0.18]].forEach(([a, c]) => m.metti(sfe(0.25), 0xffffff, P(a, 3.05, c))); }
  else { m.metti(new SphereGeometry(0.385, 22, 14, 0, PI * 2, 0, PI * 0.52), capelli, P(-0.05, 2.5, 0), [0, r, 0.42]); }
}

function tavolo(i) {
  const g = new Group(), m = new Mucchio();
  m.metti(cil(1.2, 1.3, 1.2, 44), 0xffffff, [0, 0.62, 0]).metti(cil(1.26, 1.26, 0.06, 44), 0xffffff, [0, 1.24, 0]);
  [-1, 1].forEach(l => {
    const x = l * 1.95; m.metti(box(0.85, 0.12, 0.9), 0x1d2d78, [x, 0.8, 0]).metti(box(0.12, 1.15, 0.9), 0x1d2d78, [x + l * 0.4, 1.4, 0]);
    [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => m.metti(cil(0.045, 0.045, 0.8, 8), 0x1d2d78, [x + a * 0.34, 0.4, b * 0.36]));
    m.metti(cil(0.36, 0.26, 0.05), 0xe8ebf2, [l * 0.68, 1.3, 0.05]).metti(cil(0.24, 0.24, 0.03), 0xffffff, [l * 0.68, 1.33, 0.05]);
    m.metti(cil(0.09, 0.07, 0.24, 14), 0xb9c8ff, [l * 0.5, 1.4, -0.5]);
  });
  m.metti(cil(0.1, 0.12, 0.2, 14), 0xdfe3e9, [0, 1.37, 0]).metti(cil(0.045, 0.045, 0.22, 10), 0xffffff, [0, 1.56, 0]);
  g.add(m.mesh(MAT.creta));
  const luce = new Group(), l = new Mucchio();
  l.metti(cil(0.02, 0.02, 2.6, 6), 0x0e0f12, [0, 5.9, 0]).metti(new ConeGeometry(0.62, 0.55, 32, 1, true), 0x1d2d78, [0, 4.45, 0]);
  g.add(l.mesh(MAT.creta2, false));
  const bulbo = new Mesh(sfe(0.2), new MeshBasicMaterial({ color: 0x6f7cb0 })); bulbo.position.y = 4.24; g.add(bulbo);
  const fascio = new Mesh(new CylinderGeometry(0.5, 1.7, 3, 36, 1, true), new MeshBasicMaterial({ color: 0xffd98a, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, side: DoubleSide, map: SFUMA })); fascio.position.y = 2.75; g.add(fascio);
  const alone = new Mesh(new CircleGeometry(2.5, 40), new MeshBasicMaterial({ map: TONDO, color: 0xffc860, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false })); alone.rotation.x = -PI / 2; alone.position.y = 0.04; g.add(alone);
  const sopra = alone.clone(); sopra.material = alone.material; sopra.scale.setScalar(0.5); sopra.position.y = 1.29; g.add(sopra);
  const PELLI = [0xf2c9a5, 0xd9a074, 0x9a6442, 0xf0bf98, 0x6e4530], MAGLIE = [0xffffff, 0x8fa3ec, 0x17246b, 0xc9ced6, 0x5f78d8, 0xf0c77a], CAP = [0x2a1a12, 0x0e0f12, 0x7a4a22, 0xc9ced6, 0xb98a4a];
  const ospiti = [-1, 1].map((l, k) => { const o = new Mucchio(), n = i * 2 + k; persona(o, { x: 0, dir: -l, maglia: MAGLIE[(n * 5 + 1) % 6], pelle: PELLI[(n * 3) % 5], capelli: CAP[(n * 2 + i) % 5] }); const q = o.mesh(MAT.creta); q.position.x = l * 1.92; q.scale.setScalar(0.001); g.add(q); return q; });
  g.userData = { bulbo, fascio, alone, ospiti }; return g;
}

let MAT, SFUMA, TONDO;
function tela(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); f(x, w, h); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t; }
const TITOLO = '"Bricolage Grotesque","Arial Narrow",Arial,sans-serif';
function insegna(nome) {
  return tela(1536, 288, (x, w, h) => {
    if ('fontStretch' in x) x.fontStretch = 'extra-condensed'; x.fillStyle = '#13206B'; x.fillRect(0, 0, w, h); x.fillStyle = '#FFE3A3';
    for (let i = 0; i < 48; i++) { const a = 22 + i * (w - 44) / 47; [20, h - 20].forEach(y => { x.beginPath(); x.arc(a, y, 7, 0, 7); x.fill(); }); }
    let c = 200; const t = (nome || 'Il tuo locale').trim(); do { x.font = `800 ${c}px ${TITOLO}`; c -= 6; } while (c > 40 && x.measureText(t).width > w - 150);
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, w / 2, h / 2 + 8);
  });
}

function mondo(nome) {
  const w = new Group(); w.position.y = F; const su = [];   // su: pezzi che salgono da terra, con il loro momento
  const cresce = (o, t, asse = 'y') => { su.push({ o, t, asse }); w.add(o); return o; };
  /* pavimento a scacchi, muri, finestre */
  const pav = new Mesh(box(33, 0.5, 15.5), [null, null, new MeshStandardMaterial({ roughness: 0.55, map: tela(1056, 496, (x, W, H) => { for (let i = 0; i < 22; i++) for (let j = 0; j < 11; j++) { x.fillStyle = (i + j) % 2 ? '#C7D0F2' : '#F4F5F7'; x.fillRect(i * W / 22, j * H / 11, W / 22 + 1, H / 11 + 1); } }) }), 0, 0, 0].map(a => a || MAT.zoccolo));
  pav.position.set(-2.4, -0.26, -1.2); pav.receiveShadow = true; const pg = new Group(); pg.add(pav); cresce(pg, 0.045, 'tutto');
  const mu = new Mucchio(), BL = 0x4a62c4;
  mu.metti(box(33, 6.6, 0.4), BL, [-2.4, 3.3, -8.9]).metti(box(0.4, 6.6, 15.5), BL, [-18.7, 3.3, -1.2]).metti(box(33.2, 0.25, 0.7), 0xffffff, [-2.4, 6.65, -8.9]).metti(box(0.7, 0.25, 15.6), 0xffffff, [-18.7, 6.65, -1.2]);
  mu.metti(box(21, 1.7, 0.12), 0xf4f5f7, [-8.2, 0.85, -8.66]).metti(box(0.12, 1.7, 15), 0xf4f5f7, [-18.46, 0.85, -1.2]);
  [-15, -10.6, -6.2].forEach(x => { mu.metti(box(2.7, 3, 0.16), 0xffffff, [x, 3.9, -8.68]).metti(box(2.35, 2.65, 0.2), 0xffdf9b, [x, 3.9, -8.65]).metti(box(0.1, 2.65, 0.24), 0xffffff, [x, 3.9, -8.63]).metti(box(2.35, 0.1, 0.24), 0xffffff, [x, 3.9, -8.63]); });
  /* parete della cucina: piastrelle bianche */
  mu.metti(box(11, 6.2, 0.1), 0xffffff, [8.3, 3.1, -8.66]); for (let i = 1; i < 11; i++) mu.metti(box(0.035, 6.2, 0.12), 0xc9ced6, [2.8 + i, 3.1, -8.65]); for (let i = 1; i < 8; i++) mu.metti(box(11, 0.035, 0.12), 0xc9ced6, [8.3, i * 0.8, -8.65]);
  cresce(mu.mesh(MAT.creta), 0.06);
  /* cucina: fuochi, cappa, pentole, frigorifero, mensole */
  const cu = new Mucchio(), AC = 0xdfe3e9;
  cu.metti(box(5.2, 1.9, 2), AC, [6.8, 0.95, -7.4]).metti(box(5.2, 0.1, 2.05), 0x3a3d45, [6.8, 1.93, -7.4]);
  for (let i = 0; i < 4; i++) cu.metti(cil(0.12, 0.12, 0.14, 12), 0x0e0f12, [4.9 + i * 1.25, 1.55, -6.36], [PI / 2, 0, 0]);
  [[5.2, 0.62, 0.8], [6.9, 0.5, 1.15], [8.5, 0.68, 0.55]].forEach(([x, r, h], i) => { cu.metti(cil(r, r, h, 32), i === 1 ? 0x8fa3ec : 0xb9bfca, [x, 1.98 + h / 2, -7.4]).metti(cil(r * 1.04, r * 1.04, 0.07, 32), 0xffffff, [x, 2 + h, -7.4]).metti(sfe(0.09), 0x0e0f12, [x, 2.1 + h, -7.4]); [-1, 1].forEach(l => cu.metti(box(0.26, 0.07, 0.16), 0x0e0f12, [x + l * (r + 0.1), 1.9 + h * 0.8, -7.4])); });
  cu.metti(cil(0.9, 2.9, 1.3, 4), AC, [6.8, 5.1, -7.5], [0, PI / 4, 0], [1, 1, 0.55]).metti(box(1.3, 1.5, 0.9), AC, [6.8, 6.2, -7.9]);
  cu.metti(box(2.1, 4.7, 1.9), 0xffffff, [11.9, 2.35, -7.5]).metti(box(2.12, 0.06, 1.92), 0xc9ced6, [11.9, 3.2, -7.5]).metti(box(0.09, 1, 0.12), 0x3a3d45, [11.1, 2.3, -6.5]).metti(box(0.09, 0.8, 0.12), 0x3a3d45, [11.1, 3.9, -6.5]);
  cu.metti(box(1.9, 0.1, 0.8), 0xffffff, [3.4, 3.6, -8.3]); [2.8, 3.4, 4].forEach((x, i) => cu.metti(cil(0.22, 0.22, 0.55), [0xf0c77a, 0x8fa3ec, 0x5b8c3a][i], [x, 3.93, -8.3]));
  cresce(cu.mesh(MAT.creta), 0.1);
  const co = new Mucchio(); persona(co, { x: 8.9, y: 0.1, z: -2.2, dir: 0, maglia: 0xffffff, pelle: 0xd9a074, cuoco: true }); co.metti(cil(0.36, 0.42, 1.2), 0x17246b, [8.9, 0.62, -2.2]); cresce(co.mesh(MAT.creta), 0.13);
  /* il pass: banco, binario delle comande, lampade */
  const ba = new Mucchio();
  ba.metti(box(9.6, 1.75, 1.9), 0xffffff, [8, 0.875, 1]).metti(box(9.9, 0.14, 2.2), AC, [8, 1.83, 1]); for (let i = 0; i < 6; i++) ba.metti(box(1.36, 1.3, 0.06), 0x4a62c4, [4.1 + i * 1.56, 0.85, 1.96]);
  ba.metti(cil(0.07, 0.07, 4.4, 12), 0x3a3d45, [3.5, 3.95, 0.3]).metti(cil(0.07, 0.07, 4.4, 12), 0x3a3d45, [12.5, 3.95, 0.3]).metti(box(9.3, 0.2, 0.3), AC, [8, 6.1, 0.3]);
  [7.2, 11].forEach(x => ba.metti(cil(0.02, 0.02, 0.9, 6), 0x0e0f12, [x, 5.6, 0.3]).metti(new ConeGeometry(0.5, 0.5, 28, 1, true), 0x1d2d78, [x, 5, 0.3]).metti(sfe(0.17), 0xffe9b8, [x, 4.82, 0.3]));
  for (let i = 0; i < 6; i++) ba.metti(cil(0.52, 0.4, 0.06), 0xffffff, [12, 1.95 + i * 0.075, 1]);
  cresce(ba.mesh(MAT.creta2), 0.085);
  /* la bilancia con il piatto */
  const bi = new Group(); bi.position.set(7.3, 1.9, 1.15); cresce(bi, 0.14, 'tutto');
  const bm = new Mucchio(); bm.metti(box(1.9, 0.55, 1.35), 0x0e0f12, [0, 0.28, 0]).metti(cil(0.62, 0.5, 0.12), 0x3a3d45, [0, 0.62, -0.05]).metti(cil(1.02, 1.02, 0.07, 48), AC, [0, 0.72, -0.05]).metti(cil(0.98, 0.62, 0.13, 48), 0xffffff, [0, 0.83, -0.05]).metti(cil(0.66, 0.66, 0.03, 40), 0xf4f5f7, [0, 0.9, -0.05]); bi.add(bm.mesh(MAT.creta2));
  const dis = { v: -1, c: null }, dm = new Mesh(new PlaneGeometry(1.5, 0.42), new MeshBasicMaterial({ map: tela(480, 134, () => {}) })); dm.position.set(0, 0.29, 0.681); bi.add(dm);
  dis.scrivi = g => { if (g === dis.v) return; dis.v = g; const c = dm.material.map.image, x = c.getContext('2d'); x.fillStyle = '#0E0F12'; x.fillRect(0, 0, 480, 134); x.fillStyle = g > 50 ? '#FF4A50' : '#fff'; x.font = '900 124px Doto,"Courier New",monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(g + ' g', 240, 70); dm.material.map.needsUpdate = true; };
  const pa = new Mucchio(); for (let i = 0; i < 34; i++) { const r = 0.16 + caso() * 0.3; pa.metti(new TorusGeometry(r, 0.024, 7, 34, PI * (1.2 + caso() * 0.8)), [0xf5d47c, 0xf1c963, 0xf8dd93][i % 3], [(caso() - 0.5) * 0.2, 0.99 + (1 - r * 2) * 0.2 * caso() + i * 0.005, -0.05 + (caso() - 0.5) * 0.2], [PI / 2 + (caso() - 0.5) * 0.65, (caso() - 0.5) * 0.65, caso() * 6]); }
  pa.metti(sfe(0.17), 0xf79a1e, [0, 1.24, -0.03], [0, 0, 0], [1, 0.72, 1]); for (let i = 0; i < 26; i++) { const a = caso() * 6.28, r = caso() * 0.55; pa.metti(box(0.022, 0.022, 0.022), 0x2a1a12, [Math.cos(a) * r, 1.2 - r * 0.42, -0.05 + Math.sin(a) * r], [caso() * 3, caso() * 3, 0]); } const pasta = pa.mesh(MAT.lucida); bi.add(pasta);
  const dadi = []; for (let i = 0; i < 14; i++) { const d = new Mucchio(), a = i * 2.4, r = 0.13 + (i % 5) * 0.085; d.metti(box(0.17, 0.09, 0.15), 0xb5482f, [0, 0.03, 0]).metti(box(0.172, 0.055, 0.152), 0xf6cdb4, [0, -0.035, 0]); const m = d.mesh(MAT.lucida); m.userData = { x: Math.cos(a) * r, z: -0.05 + Math.sin(a) * r, y: 1.3 - r * 0.62, r: a }; bi.add(m); dadi.push(m); }
  /* il telefono con l'app vera */
  const te = new Group(); te.position.set(10.35, 1.9, 1.2); te.rotation.set(-0.1, -0.12, 0); cresce(te, 0.15, 'tutto');
  const ts = new Shape(), tw = 0.86, th = 1.8, tr = 0.22; ts.moveTo(-tw + tr, -th); ts.lineTo(tw - tr, -th); ts.quadraticCurveTo(tw, -th, tw, -th + tr); ts.lineTo(tw, th - tr); ts.quadraticCurveTo(tw, th, tw - tr, th); ts.lineTo(-tw + tr, th); ts.quadraticCurveTo(-tw, th, -tw, th - tr); ts.lineTo(-tw, -th + tr); ts.quadraticCurveTo(-tw, -th, -tw + tr, -th);
  const tb = new Mesh(new ExtrudeGeometry(ts, { depth: 0.1, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 4 }), new MeshPhysicalMaterial({ color: 0x24272e, roughness: 0.3, clearcoat: 0.8 })); tb.position.y = th + 0.02; tb.castShadow = true; te.add(tb);
  const sg = new ExtrudeGeometry(ts, { depth: 0.001, bevelEnabled: false }), pp = sg.attributes.position, uv = sg.attributes.uv; for (let i = 0; i < pp.count; i++) uv.setXY(i, (pp.getX(i) + tw) / (2 * tw), (pp.getY(i) + th) / (2 * th));
  const sc = new Mesh(sg, new MeshBasicMaterial({ color: 0xf2f2f7 })); sc.scale.set(0.93, 0.965, 1); sc.position.set(0, th + 0.02, 0.135); te.add(sc);
  new TextureLoader().load('img/app-serata.webp', t => { t.colorSpace = SRGBColorSpace; t.anisotropy = 8; sc.material.map = t; sc.material.color.set(0xffffff); sc.material.needsUpdate = true; w.userData.nuovo = true; });
  /* tavoli */
  const tavoli = []; [[-15.4, -5.6], [-11, -5.6], [-6.4, -5.6], [-15.4, -0.6], [-11, -0.6], [-6.4, -0.6], [-15.4, 4.2], [-11, 4.2], [-6.4, 4.2]].forEach(([x, z], i) => { const t = tavolo(i); t.position.set(x, 0, z); cresce(t, 0.075 + i * 0.008, 'tutto'); tavoli.push(t); });
  /* insegna con il nome del locale */
  const ig = new Group(); ig.position.set(-9.4, 7.95, -8.8); const ib = new Mucchio(); ib.metti(box(13.2, 2.7, 0.4), 0xffffff, [0, 0, 0]); [-5, 5].forEach(x => ib.metti(box(0.25, 0.9, 0.25), 0xffffff, [x, -1.3, 0])); ig.add(ib.mesh(MAT.creta2)); const im = new Mesh(new PlaneGeometry(12.8, 2.4), new MeshBasicMaterial({ map: insegna(nome) })); im.position.z = 0.25; ig.add(im); cresce(ig, 0.15, 'tutto');
  w.userData = { su, tavoli, dis, dadi, pasta, im, nuovo: true }; return w;
}

/* le inquadrature: momento, dove sta la camera, che cosa guarda. Una serie per lo schermo largo, una per quello alto */
const LARGO = [[0.15, [-5, 8.2, 25], [-4.5, 0.6, -1.5]], [0.29, [-16.5, 5.2, 14.5], [-12.4, -0.4, -2]], [0.42, [-3.2, 3.4, 13.5], [-10.2, 0.1, -2]], [0.54, [5.4, 3.7, 11.5], [7.2, 1.35, 0.5]], [0.63, [7.8, 3.1, 7.3], [7.3, 0.95, 1]], [0.695, [7.5, 2.9, 6.9], [7.3, 0.92, 1]], [0.76, [10.7, 2, 11.7], [10.35, 1.8, 1]], [0.81, [10.1, 2, 11.3], [10.35, 1.8, 1]], [0.885, [2, 17, 44], [-2.4, 1.4, -3]], [1, [-3, 18.5, 47], [-2.4, 1.4, -3]]];
const ALTO = [[0.15, [-1.5, 10, 38], [-1.8, 0.6, -1.5]], [0.29, [-15.4, 6.6, 21], [-12, -0.2, -1.5]], [0.42, [-5, 5, 20], [-9.6, 0.3, -1.5]], [0.54, [5.6, 4.4, 15], [7.2, 1.3, 0.5]], [0.63, [7.8, 3.7, 10.6], [7.3, 0.95, 1]], [0.695, [7.5, 3.5, 10.1], [7.3, 0.92, 1]], [0.76, [10.7, 2.1, 15.5], [10.35, 2, 1]], [0.81, [10.1, 2.1, 15], [10.35, 2, 1]], [0.885, [4, 66, 138], [-2.2, 0.5, -1]], [1, [0, 68, 141], [-2.2, 0.5, -1]]];

export function film(tela3, { nome = '', dpr, q, posto, lento } = {}) {
  let r; try { r = new WebGLRenderer({ canvas: tela3, alpha: false, antialias: true, powerPreference: 'high-performance' }); } catch (e) { return null; }
  const stretto = innerWidth < 900; let densita = dpr || Math.min(devicePixelRatio || 1, stretto ? 1.75 : 2);
  r.setPixelRatio(densita); r.toneMapping = NoToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = PCFShadowMap; r.setClearColor(BLU);
  seme = 11; MAT = { creta: new MeshStandardMaterial({ vertexColors: true, roughness: 0.62 }), creta2: new MeshStandardMaterial({ vertexColors: true, roughness: 0.4, side: DoubleSide }), lucida: new MeshPhysicalMaterial({ vertexColors: true, roughness: 0.35, clearcoat: 0.5 }), zoccolo: new MeshStandardMaterial({ color: 0x1d2d78, roughness: 0.6 }) };
  SFUMA = tela(8, 128, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#fff'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
  TONDO = tela(128, 128, x => { const g = x.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, '#fff'); g.addColorStop(0.5, '#777'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
  const scena = new Scene(); scena.fog = new Fog(BLU, 80, 160); const cam = new PerspectiveCamera(26, 1, 0.5, 400); const sole = luci(scena, r);
  sole.position.set(-8, 24, 16); sole.target.position.set(-2.4, F, -1.5); scena.add(sole.target); Object.assign(sole.shadow.camera, { left: -19, right: 19, top: 15, bottom: -13, near: 4, far: 50 }); sole.shadow.camera.updateProjectionMatrix(); sole.shadow.mapSize.setScalar(stretto ? 2048 : 3072); sole.shadow.radius = 4;
  /* di sera: il sole cala, si accendono le lampade */
  const cielo = sole.userData.cielo, contro = sole.userData.controluce, GIORNO = new Color(0xfff6ec), NOTTE = new Color(0xa9b8ff), SU0 = new Color(0xffffff), SU1 = new Color(0x8ea2ff);
  const calde = [[-15.2, 2.7, -3], [-10.9, 2.7, -2.4], [-6.6, 2.7, -3], [-11, 2.9, 4]].map(([x, y, z]) => { const l = new PointLight(0xffb867, 0, 15, 1.5); l.position.set(x, y + F, z); scena.add(l); return l; }), banco = new PointLight(0xffc98a, 0, 13, 1.4); banco.position.set(7.6, 4.6 + F, 2.8); scena.add(banco);
  const tic = creaTic('comanda'), u = tic.userData; scena.add(tic);
  const terra = new Mesh(new CircleGeometry(4.5, 48), new MeshBasicMaterial({ map: TONDO.clone(), color: 0x141f5c, transparent: true, opacity: 0.55, alphaMap: TONDO, depthWrite: false })); terra.material.map = null; terra.rotation.x = -PI / 2; terra.position.set(0.3, F + 0.015, -0.2); terra.scale.set(0.75, 0.4, 1); scena.add(terra);
  const w = mondo(nome), U = w.userData; scena.add(w);
  const carta = new Group(), fo = foglio(nome); fo.position.y = -1.0; carta.add(fo); scena.add(carta); fo.castShadow = true;
  /* il volo della comanda: mano di Tic, sopra i tavoli, binario del pass, verso chi guarda */
  const VOLO = [[0.03, [2.05, 1.12, 0.66], [-0.04, -0.2, -0.05], 1], [0.15, [-1.2, 5.4, 4.5], [0.25, 0.5, 0.3], 0.95], [0.27, [-11.6, 2.9, 3.4], [0.3, -0.5, -0.25], 0.62], [0.4, [-6.6, 2.7, 4.4], [0.15, 0.6, 0.2], 0.62], [0.53, [4.9, 4.05, 0.62], [0, 0, 0], 0.72], [0.89, [4.9, 4.05, 0.62], [0, 0, 0], 0.72]];
  const st = { p: 0, v: 0, mx: 0, my: 0, x: 0, y: 0, stampa: -9, vivo: true, vista: true }, A = new Vector3(), B = new Vector3(), C = new Vector3();
  let W = 0, H = 0, K = LARGO, eroe, ex = 0, ey = 0;
  function misura() {
    const b = tela3.getBoundingClientRect(); if (!b.width) return; W = b.width; H = b.height; r.setSize(W, H, false); cam.aspect = W / H; K = cam.aspect < 0.9 ? ALTO : LARGO;
    const t = Math.tan(cam.fov * PI / 360), o = posto && posto() || (cam.aspect < 0.9 ? { x: W * 0.5, y: H * 0.45, w: W, h: H * 0.46 } : { x: W * 0.72, y: H * 0.52, w: W * 0.55, h: H * 0.86 });
    const d = Math.max(5 * H / o.h / 2 / t, 5.1 * H / o.w / 2 / t); ex = (o.x - W / 2) / W; ey = (o.y - H / 2) / H;
    eroe = [0.03, [0.7, 0.62, d + 0.6], [0.7, 0.2, 0]];
  }
  const tra = (L, p) => { let i = 0; while (i < L.length - 2 && p > L[i + 1][0]) i++; return [L[i], L[i + 1], liscio(L[i][0], L[i + 1][0], p)]; };
  function quadro(ms) {
    const t = ms / 1000, p = st.p, s = cam.aspect < 0.9; st.x += (st.mx - st.x) * 0.08; st.y += (st.my - st.y) * 0.08;
    /* camera */
    const L = [eroe, ...K], [a, b, k] = tra(L, p); A.set(...a[1]).lerp(B.set(...b[1]), k); C.set(...a[2]).lerp(B.set(...b[2]), k);
    A.x += st.x * 0.25; A.y -= st.y * 0.15; cam.position.copy(A); cam.lookAt(C);
    /* il soggetto lascia il posto al testo: a destra sul computer, in alto sul telefono */
    const via = liscio(0.03, 0.14, p), fine = liscio(0.82, 0.885, p), kx = mix(ex, s ? 0 : 0.19 * liscio(0.17, 0.26, p) * (1 - fine), via), ky = mix(ey, s ? mix(-0.17, -0.08, fine) * liscio(0.15, 0.24, p) : -0.1 * fine, via);
    cam.near = mix(0.5, 2.5, fine); scena.fog.near = mix(80, 220, fine); scena.fog.far = mix(160, 440, fine);
    cam.setViewOffset(W, H, -kx * W, -ky * H, W, H);
    /* Tic */
    tic.rotation.y = 0.12 + st.x * 0.3 * (1 - liscio(0.05, 0.12, p)) - 0.35 * liscio(0.15, 0.3, p) + 0.35 * liscio(0.84, 0.9, p);
    u.pupille.forEach(q => { q.position.x = q.userData.x0 ?? (q.userData.x0 = q.position.x); q.position.x = q.userData.x0 + st.x * 0.075; q.position.y = -st.y * 0.075 + 0.05 * liscio(0.04, 0.1, p) * (1 - liscio(0.2, 0.3, p)); });
    const bat = t % 4.3; u.occhi.scale.y = bat < 0.13 ? Math.max(0.08, Math.abs(bat - 0.065) / 0.065) : 1; u.busto.position.y = Math.sin(t * 2) * 0.025; u.cap.rotation.z = -0.06 + Math.sin(t * 2 + 0.6) * 0.02; u.bs.rotation.z = Math.sin(t * 4.2) * 0.16; u.bd.rotation.z = 0.7 * liscio(0.03, 0.08, p) + Math.sin(t * 4.2 + 1) * 0.12 * liscio(0.84, 0.9, p);
    const sa = t - st.stampa; tic.position.y = sa >= 0 && sa < 0.7 ? Math.sin(sa / 0.7 * PI) * 0.42 : 0; terra.material.opacity = 0.55 * (1 - liscio(0.045, 0.08, p));
    /* il ristorante sale da terra */
    w.visible = p > 0.044; U.su.forEach(({ o, t: q, asse }) => { const e = Math.max(0.0001, molla(lim((p - q) / 0.05))); o.visible = p > q; if (asse === 'y') o.scale.set(1, e, 1); else o.scale.setScalar(e); });
    U.tavoli.forEach((o, i) => { const d = o.userData, ordine = [4, 3, 1, 6, 0, 7, 5, 2, 8].indexOf(i), q = 0.225 + ordine * 0.021, l = liscio(q, q + 0.018, p); d.bulbo.material.color.setHex(0x6f7cb0).lerp(CALDO, l); d.fascio.material.opacity = 0.2 * l; d.alone.material.opacity = 0.42 * l; d.ospiti.forEach((m, j) => { const e = molla(lim((p - q - 0.008 - j * 0.01) / 0.03)); m.visible = e > 0; m.scale.setScalar(Math.max(0.001, e)); m.rotation.z = Math.sin(t * 1.6 + i + j * 2) * 0.03; m.position.y = Math.abs(Math.sin(t * 1.3 + i * 2 + j)) * 0.03; }); });
    const sera = liscio(0.045, 0.2, p), acc = liscio(0.22, 0.42, p), cuc = liscio(0.12, 0.2, p);
    scena.environmentIntensity = mix(0.42, 0.2, sera); cielo.intensity = mix(0.75, 0.5, sera); cielo.color.copy(SU0).lerp(SU1, sera); sole.intensity = mix(1.75, 0.85, sera); sole.color.copy(GIORNO).lerp(NOTTE, sera); contro.intensity = mix(1.2, 0.35, sera);
    calde.forEach((l, i) => { l.intensity = 26 * liscio(0.225 + i * 0.04, 0.27 + i * 0.045, p); }); banco.intensity = 24 * cuc;
    /* il piatto: scende il guanciale, sale il peso */
    const nD = U.dadi.length; let giu = 0; U.dadi.forEach((m, i) => { const q = 0.565 + i * 0.0058, e = lim((p - q) / 0.022), d = m.userData; m.visible = e > 0; m.position.set(d.x, d.y + (1 - e * e) * 2.6, d.z); m.rotation.set((1 - e) * 5 + d.r % 0.5, d.r, (1 - e) * 3); if (e >= 1) giu++; });
    U.dis.scrivi(p < 0.54 ? 0 : giu * 5); U.pasta.scale.setScalar(Math.max(0.001, molla(lim((p - 0.5) / 0.05))));
    /* la comanda */
    const [c, d, j] = tra(VOLO, p), arco = Math.sin(j * PI) * (c[0] < 0.5 ? 0.9 : 0); carta.position.set(mix(c[1][0], d[1][0], j), mix(c[1][1], d[1][1], j) + arco, mix(c[1][2], d[1][2], j)); let sc = mix(c[3], d[3], j); const ond = liscio(0.04, 0.1, p) * (1 - liscio(0.49, 0.53, p));
    carta.rotation.set(mix(c[2][0], d[2][0], j) + Math.sin(t * 1.9) * 0.1 * ond, mix(c[2][1], d[2][1], j) + (p < 0.05 ? st.x * 0.22 + Math.sin(t * 1.3) * 0.03 : 0) + ond * Math.sin(p * 40) * 0.35, mix(c[2][2], d[2][2], j) + Math.sin(t * 1.7) * (0.012 + 0.05 * ond));
    const ks = t - st.stampa, es = ks >= 0 && ks < 1.1 ? 1 - Math.pow(1 - ks / 1.1, 3) : 1; carta.scale.set(sc, Math.max(0.02, es) * sc, sc);
    /* alla fine la comanda viene incontro e la pagina diventa carta */
    
    /* in sala la comanda resta davanti a chi guarda: e' lei che accompagna */
    const g = liscio(0.15, 0.22, p) * (1 - liscio(0.46, 0.53, p)); if (g > 0) { const th = Math.tan(cam.fov * PI / 360) * 5, os = s ? 0.3 : 0.36; A.set(((s ? 0.5 : 0.66) - 2 * kx) * th * cam.aspect, ((s ? 0.66 : 0.62) + 2 * ky) * th + Math.sin(t * 1.3) * 0.03, -5).applyQuaternion(cam.quaternion).add(cam.position); carta.position.lerp(A, g); carta.quaternion.slerp(cam.quaternion, g); carta.rotateZ(g * (-0.12 + Math.sin(t * 1.1) * 0.03 + (p - 0.33) * 0.8)); carta.rotateY(g * (-0.25 + (p - 0.3) * 1.6)); sc = mix(sc, os, g); carta.scale.setScalar(sc); }
    const fi = liscio(0.92, 0.966, p); if (fi > 0) { const D = Math.max(4.4, 4.95 / cam.aspect), t2 = Math.tan(cam.fov * PI / 360) * D * 2; /* D: sugli schermi stretti la comanda si ferma piu' lontano, cosi' il nome ci sta */ cam.getWorldDirection(B); B.multiplyScalar(D).add(cam.position); A.set(-kx * t2 * cam.aspect, ky * t2 + 0.95 * (1 + fi * 1.1) * sc, 0).applyQuaternion(cam.quaternion); B.add(A); carta.position.lerp(B, 1 - Math.pow(1 - fi, 3)); carta.quaternion.slerp(cam.quaternion, fi); carta.scale.multiplyScalar(1 + fi * 1.1); }
    r.render(scena, cam);
  }
  misura(); let id = 0, ultimo = 0, lenti = 0, fermi = 0;
  const giro = ms => { const dt = ms - ultimo; ultimo = ms; st.p += (st.v - st.p) * Math.min(1, dt * 0.009); if (Math.abs(st.v - st.p) < 0.0002) st.p = st.v; quadro(ms); if (!q) { if (dt > 40 && dt < 400) lenti++; else if (lenti > 0) lenti -= 0.5; if (lenti > 24 && densita > 1) { densita = Math.max(1, densita - 0.5); r.setPixelRatio(densita); misura(); lenti = 0; } } /* computer troppo lento per il 3D: si torna all'immagine ferma, ma solo se chi guarda e' ancora in cima */ fermi = dt > 120 ? fermi + 1 : Math.max(0, fermi - 1); if (!q && lento && st.v < 0.03 && fermi > (dt > 500 ? 3 : 8)) { st.vivo = st.vista = false; lento(); } if (cb) cb(st.p); id = st.vivo ? requestAnimationFrame(giro) : 0; };
  let cb = null; const avvia = () => { if (st.vivo && !id) { ultimo = performance.now(); id = requestAnimationFrame(giro); } };
  if (q === undefined) {
    if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', e => { st.mx = e.clientX / innerWidth * 2 - 1; st.my = e.clientY / innerHeight * 2 - 1; }, { passive: true });
    let lw = 0, lh = 0; new ResizeObserver(() => { const b = tela3.getBoundingClientRect(); if (Math.abs(b.width - lw) < 1 && Math.abs(b.height - lh) < 1) return; lw = b.width; lh = b.height; misura(); quadro(ultimo); }).observe(tela3);
    new IntersectionObserver(e => { st.vista = e[0].isIntersecting; st.vivo = st.vista && !document.hidden; avvia(); }).observe(tela3); document.addEventListener('visibilitychange', () => { st.vivo = st.vista && !document.hidden; avvia(); });
  }
  return {
    misura, vai(p, subito) { st.v = p; if (subito) st.p = p; }, ascolta(f) { cb = f; }, fermo(p, ms = 1200) { st.p = st.v = p; quadro(ms); },
    stampa(n) { fo.material.map.dispose(); fo.material.map = disegnaComanda(n); fo.material.needsUpdate = true; U.im.material.map.dispose(); U.im.material.map = insegna(n); U.im.material.needsUpdate = true; st.stampa = ultimo / 1000; }, info: () => ({ ...r.info.render, densita })
  };
}
const CALDO = new Color(0xffe3a3);
