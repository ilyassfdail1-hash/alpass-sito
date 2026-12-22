/* Tic in tre dimensioni: la comanda rossa di al pass!, con il cappello da chef.
   Usa three.js (licenza MIT, js/LICENSE-three.txt). Sorgente: strumenti/tic3d/tic3d.js */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, Shape, Path, ExtrudeGeometry, SphereGeometry,
  CylinderGeometry, TubeGeometry, CatmullRomCurve3, Vector3, MeshPhysicalMaterial, MeshStandardMaterial,
  MeshBasicMaterial, PlaneGeometry, ShadowMaterial, DirectionalLight, HemisphereLight, CanvasTexture,
  PMREMGenerator, SRGBColorSpace, NoToneMapping, PCFShadowMap, DoubleSide, CapsuleGeometry, CircleGeometry
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const ROSSO = 0xe4252b, INCHIOSTRO = 0x0e0f12, BIANCO = 0xffffff;

function tubo(punti, r, mat) {
  const m = new Mesh(new TubeGeometry(new CatmullRomCurve3(punti.map(p => new Vector3(...p))), 40, r, 14), mat);
  m.castShadow = true; return m;
}

function corpo(mat) {
  const w = 0.86, su = 1.18, giu = -1.05, r = 0.2, n = 6, s = new Shape();
  s.moveTo(-w, giu);
  const passo = 2 * w / n;
  for (let i = 0; i < n; i++) { s.lineTo(-w + passo * (i + 0.5), giu - 0.24); s.lineTo(-w + passo * (i + 1), giu); }
  s.lineTo(w, su - r); s.quadraticCurveTo(w, su, w - r, su); s.lineTo(-w + r, su); s.quadraticCurveTo(-w, su, -w, su - r); s.closePath();
  const g = new ExtrudeGeometry(s, { depth: 0.34, bevelEnabled: true, bevelThickness: 0.09, bevelSize: 0.07, bevelSegments: 8, curveSegments: 16 });
  g.translate(0, 0, -0.17);
  const m = new Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m;
}

/* la comanda di carta che Tic tiene in mano, con il nome del locale */
export function disegnaComanda(nome) {
  const c = document.createElement('canvas'); c.width = 720; c.height = 1080;
  const x = c.getContext('2d'); if ('fontStretch' in x) x.fontStretch = 'extra-condensed';
  const F = '"Courier Prime","Courier New",monospace';
  x.fillStyle = '#FCFCFA'; x.fillRect(0, 0, 720, 1080); x.fillStyle = '#0E0F12'; x.textAlign = 'center';
  x.font = `700 46px ${F}`; x.fillText('AL PASS!', 360, 92);
  const linea = y => { x.setLineDash([14, 10]); x.lineWidth = 4; x.strokeStyle = '#0E0F12'; x.beginPath(); x.moveTo(50, y); x.lineTo(670, y); x.stroke(); };
  linea(128);
  const testo = (nome || 'Il tuo locale').trim(), T = '"Bricolage Grotesque","Arial Narrow",Arial,sans-serif';
  let corpoT = 190, righe;
  do {
    x.font = `800 ${corpoT}px ${T}`; righe = ['']; 
    testo.split(/\s+/).forEach(p => { const k = righe.length - 1, prova = (righe[k] + ' ' + p).trim(); if (x.measureText(prova).width <= 620 || !righe[k]) righe[k] = prova; else righe.push(p); });
    corpoT -= 6; x.font = `800 ${corpoT}px ${T}`;
  } while (corpoT > 40 && (righe.length > 3 || righe.length * corpoT > 370 || righe.some(r => x.measureText(r).width > 620)));
  const alt = corpoT * 1.02, y0 = 345 - (righe.length - 1) * alt / 2 + corpoT * 0.33;
  righe.forEach((r, i) => x.fillText(r, 360, y0 + i * alt));
  linea(560);
  x.textAlign = 'left'; x.font = `700 50px ${F}`;
  [['1', 'Farsi trovare'], ['1', 'Farsi scegliere'], ['1', 'Farsi prenotare'], ['1', 'Conti a posto']].forEach((v, i) => { x.fillText(v[0], 64, 648 + i * 78); x.fillText(v[1], 128, 648 + i * 78); });
  linea(930); x.textAlign = 'center'; x.fillStyle = '#E4252B'; x.font = `700 46px ${F}`; x.fillText('SUBITO, CHEF!', 360, 1010);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
}

export function foglio(nome) {
  const w = 1.72, h = 2.58, g = new PlaneGeometry(w, h, 12, 48), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i), t = (h / 2 - y) / h;
    p.setZ(i, 0.2 * Math.sin(t * 2.6) + Math.pow(Math.max(0, t - 0.62), 2) * 4.6 + 0.03 * Math.cos(p.getX(i) * 2));
  }
  g.computeVertexNormals();
  const mat = new MeshStandardMaterial({ map: disegnaComanda(nome), roughness: 1, side: DoubleSide, envMapIntensity: 0.55 });
  const m = new Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; return m;
}

export function creaTic(posa) {
  const tic = new Group();
  const rosso = new MeshPhysicalMaterial({ color: ROSSO, roughness: 0.34, clearcoat: 0.7, clearcoatRoughness: 0.22 });
  const bianco = new MeshPhysicalMaterial({ color: BIANCO, roughness: 0.42, clearcoat: 0.25, clearcoatRoughness: 0.4 });
  const nero = new MeshPhysicalMaterial({ color: INCHIOSTRO, roughness: 0.25, clearcoat: 0.8 });
  const stampa = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 });
  const guancia = new MeshStandardMaterial({ color: 0xff7f80, roughness: 0.7 });
  const busto = new Group(); tic.add(busto);
  busto.add(corpo(rosso));

  /* occhi */
  const occhi = new Group(); occhi.position.set(0, 0.42, 0.25); busto.add(occhi);
  const pupille = [];
  [-0.33, 0.33].forEach(px => {
    const o = new Mesh(new SphereGeometry(0.25, 40, 32), bianco); o.scale.set(0.92, 1.12, 0.42); o.position.x = px; occhi.add(o);
    const pu = new Group(); pu.position.set(px, 0, 0.085);
    const n = new Mesh(new SphereGeometry(0.125, 32, 24), nero); n.scale.set(1, 1.15, 0.4); pu.add(n);
    const l = new Mesh(new SphereGeometry(0.04, 16, 12), new MeshBasicMaterial({ color: 0xffffff })); l.position.set(0.045, 0.055, 0.045); pu.add(l);
    occhi.add(pu); pupille.push(pu);
    const g = new Mesh(new SphereGeometry(0.115, 24, 16), guancia); g.scale.set(1.25, 0.72, 0.16); g.position.set(px * 1.72, -0.36, 0.005); occhi.add(g);
  });
  /* bocca */
  const b = new Shape(); b.moveTo(-0.2, 0); b.quadraticCurveTo(0, -0.05, 0.2, 0); b.bezierCurveTo(0.19, -0.27, -0.19, -0.27, -0.2, 0);
  const bocca = new Mesh(new ExtrudeGeometry(b, { depth: 0.02, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 4 }), nero);
  bocca.position.set(0, 0.06, 0.255); busto.add(bocca);
  const lingua = new Mesh(new SphereGeometry(0.1, 24, 16), guancia); lingua.scale.set(1, 0.5, 0.25); lingua.position.set(0, -0.09, 0.295); busto.add(lingua);
  /* le righe della comanda, in rilievo */
  [[0, -0.42, 1.12], [-0.12, -0.6, 0.88], [-0.04, -0.78, 1.04]].forEach(([px, py, l]) => {
    const r = new Mesh(new CapsuleGeometry(0.028, l, 6, 12), stampa); r.rotation.z = Math.PI / 2; r.position.set(px, py, 0.262); busto.add(r);
  });
  /* cappello */
  const cap = new Group(); cap.position.set(0, 1.2, 0); cap.rotation.z = -0.06; busto.add(cap);
  const fascia = new Mesh(new CylinderGeometry(0.52, 0.5, 0.36, 48), bianco); fascia.position.y = 0.16; fascia.castShadow = true; cap.add(fascia);
  [[0, 0.72, 0, 0.46], [-0.42, 0.56, 0.04, 0.36], [0.42, 0.56, 0.04, 0.36], [-0.2, 0.6, 0.3, 0.34], [0.22, 0.6, 0.3, 0.34], [-0.2, 0.6, -0.28, 0.34], [0.22, 0.6, -0.28, 0.34]].forEach(([a, c, d, r]) => {
    const s = new Mesh(new SphereGeometry(r, 40, 28), bianco); s.position.set(a, c, d); s.castShadow = true; cap.add(s);
  });
  /* gambe e scarpe */
  [-0.36, 0.36].forEach(px => {
    tic.add(tubo([[px, -1.05, 0], [px * 1.02, -1.4, 0.02], [px * 1.06, -1.72, 0]], 0.085, bianco));
    const s = new Mesh(new SphereGeometry(0.24, 32, 24, 0, Math.PI * 2, 0, Math.PI / 2), nero); s.scale.set(0.95, 0.85, 1.45); s.position.set(px * 1.1, -1.88, 0.12); s.castShadow = true; tic.add(s);
  });
  /* braccia: spalla come perno */
  const braccio = (lato, punti) => {
    const g = new Group(); g.position.set(lato * 0.88, 0.02, 0); busto.add(g);
    g.add(tubo(punti, 0.085, bianco));
    const f = punti[punti.length - 1], m = new Mesh(new SphereGeometry(0.2, 32, 24), bianco); m.position.set(...f); m.castShadow = true; g.add(m); g.userData.mano = m; return g;
  };
  let bs, bd, carta = null;
  if (posa === 'evviva') { bs = braccio(-1, [[0, 0, 0], [-0.42, 0.08, 0.05], [-0.62, 0.72, 0.1]]); bd = braccio(1, [[0, 0, 0], [0.42, 0.08, 0.05], [0.62, 0.72, 0.1]]); }
  else if (posa === 'indica') { bs = braccio(-1, [[0, 0, 0], [-0.4, -0.2, 0.05], [-0.32, -0.6, 0.2]]); bd = braccio(1, [[0, 0, 0], [0.5, 0.05, 0.1], [0.95, 0.12, 0.2]]); }
  else if (posa === 'vassoio') {
    bs = braccio(-1, [[0, 0, 0], [-0.4, -0.2, 0.05], [-0.32, -0.6, 0.2]]); bd = braccio(1, [[0, 0, 0], [0.5, -0.05, 0.1], [0.62, 0.5, 0.25]]);
    const v = new Group(); v.position.set(0.68, 0.76, 0.25); bd.add(v);
    const acc = new MeshPhysicalMaterial({ color: 0xdfe3e9, metalness: 1, roughness: 0.18 });
    const piatto = new Mesh(new CylinderGeometry(0.72, 0.66, 0.06, 56), acc); v.add(piatto);
    const cl = new Mesh(new SphereGeometry(0.52, 48, 32, 0, Math.PI * 2, 0, Math.PI / 2), acc); cl.position.y = 0.04; v.add(cl);
    const po = new Mesh(new SphereGeometry(0.075, 24, 16), acc); po.position.y = 0.62; v.add(po);
    v.traverse(o => { if (o.isMesh) o.castShadow = true; });
  } else { bs = braccio(-1, [[0, 0, 0], [-0.44, 0.05, 0.05], [-0.62, 0.66, 0.12]]); bd = braccio(1, [[0, 0, 0], [0.42, -0.12, 0.2], [0.72, 0.16, 0.5]]); }
  tic.userData = { busto, occhi, pupille, cap, bs, bd, carta };
  return tic;
}

export function luci(scena, r) {
  const pm = new PMREMGenerator(r); scena.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scena.environmentIntensity = 0.42;
  const e = new HemisphereLight(0xffffff, 0x8f9bd0, 0.75); scena.add(e);
  const k = new DirectionalLight(0xfff6ec, 1.75); k.position.set(-1.5, 8, 3.4); k.castShadow = true; k.shadow.mapSize.set(1536, 1536); k.shadow.radius = 9; k.shadow.blurSamples = 16;
  Object.assign(k.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 18 }); k.shadow.bias = -0.0006; k.shadow.normalBias = 0.03; scena.add(k); /*k*/
  const c = new DirectionalLight(0xb9c8ff, 1.2); c.position.set(4, 2.5, -3); scena.add(c); k.userData = { cielo: e, controluce: c }; return k;
}

export function monta(tela, { posa = 'comanda', nome = '', fermo = false, dpr } = {}) {
  let r; try { r = new WebGLRenderer({ canvas: tela, alpha: true, antialias: true, preserveDrawingBuffer: !!fermo }); } catch (e) { return null; }
  r.setPixelRatio(dpr || Math.min(devicePixelRatio || 1, 2)); r.toneMapping = NoToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = PCFShadowMap;
  const scena = new Scene(), cam = new PerspectiveCamera(26, 1, 0.1, 50); luci(scena, r);
  const tic = creaTic(posa), u = tic.userData; scena.add(tic);
  const terra = new Mesh(new CircleGeometry(6, 48), new ShadowMaterial({ opacity: 0.3 })); terra.rotation.x = -Math.PI / 2; terra.position.y = -1.88; terra.receiveShadow = true; scena.add(terra);
  let carta = null;
  if (posa === 'comanda') { carta = new Group(); const f = foglio(nome); f.castShadow = false; f.position.y = -1.0; carta.add(f); carta.userData.f = f; carta.position.set(2.05, 1.12, 0.66); carta.rotation.set(-0.04, -0.2, -0.05); scena.add(carta); }
  const stato = { mx: 0, my: 0, x: 0, y: 0, salto: -9, stampa: -9, vivo: true };
  function misura() { const b = tela.getBoundingClientRect(); if (!b.width) return; r.setSize(b.width, b.height, false); cam.aspect = b.width / b.height;
    const largo = carta ? 5.0 : posa === 'vassoio' ? 4.2 : 3.6, alto = 4.9, t = Math.tan(cam.fov * Math.PI / 360);
    const d = Math.max(alto / 2 / t, largo / 2 / t / cam.aspect); cam.position.set(carta ? 0.62 : posa === 'vassoio' ? 0.35 : 0, 0.55, d + 0.6); cam.lookAt(carta ? 0.62 : posa === 'vassoio' ? 0.35 : 0, 0.2, 0); cam.updateProjectionMatrix(); }
  function quadro(ms) {
    const t = ms / 1000; stato.x += (stato.mx - stato.x) * 0.08; stato.y += (stato.my - stato.y) * 0.08;
    tic.rotation.y = 0.12 + stato.x * 0.3; tic.rotation.x = stato.y * 0.06;
    u.pupille.forEach(p => { p.position.x = p.userData.x0 ?? (p.userData.x0 = p.position.x); p.position.x = p.userData.x0 + stato.x * 0.075; p.position.y = -stato.y * 0.075; });
    const bat = t % 4.3; u.occhi.scale.y = bat < 0.13 ? Math.max(0.08, Math.abs(bat - 0.065) / 0.065) : 1;
    u.busto.position.y = Math.sin(t * 2) * 0.025; u.cap.rotation.z = -0.06 + Math.sin(t * 2 + 0.6) * 0.02;
    if (posa === 'comanda') u.bs.rotation.z = Math.sin(t * 4.2) * 0.16; if (posa === 'evviva') { u.bs.rotation.z = Math.sin(t * 5) * 0.14; u.bd.rotation.z = -u.bs.rotation.z; }
    const s = t - stato.salto; tic.position.y = s >= 0 && s < 0.7 ? Math.sin(s / 0.7 * Math.PI) * 0.42 : 0;
    if (carta) { const k = t - stato.stampa, e = k >= 0 && k < 1.1 ? 1 - Math.pow(1 - k / 1.1, 3) : 1; carta.scale.set(1, Math.max(0.02, e), 1); carta.rotation.y = -0.2 + stato.x * 0.22 + Math.sin(t * 1.3) * 0.03; carta.rotation.z = -0.05 + Math.sin(t * 1.7) * 0.012; }
    r.render(scena, cam);
  }
  misura(); let id = 0, ora = 0, ro;
  const giro = ms => { ora = ms; quadro(ms); id = stato.vivo ? requestAnimationFrame(giro) : 0; };
  if (fermo) quadro(1200); else {
    addEventListener('pointermove', e => { stato.mx = e.clientX / innerWidth * 2 - 1; stato.my = e.clientY / innerHeight * 2 - 1; }, { passive: true });
    ro = new ResizeObserver(() => { misura(); if (!id) quadro(ora); }); ro.observe(tela);
    new IntersectionObserver(e => { stato.vivo = e[0].isIntersecting && !document.hidden; if (stato.vivo && !id) id = requestAnimationFrame(giro); }).observe(tela);
    document.addEventListener('visibilitychange', () => { stato.vivo = !document.hidden; if (stato.vivo && !id) id = requestAnimationFrame(giro); });
  }
  return {
    stampa(n) { if (!carta) return; const f = carta.userData.f; f.material.map.dispose(); f.material.map = disegnaComanda(n); f.material.needsUpdate = true; if (fermo) { misura(); quadro(1200); } else stato.stampa = stato.salto = ora / 1000; },
    salta() { stato.salto = ora / 1000; }, quadro
  };
}
