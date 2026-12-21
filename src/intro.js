// White "ghost sheet" intro: a small glossy 3D ghost (with a Santa hat) spins once as you scroll,
// a bit drunk and uneven on purpose; then the whole white screen lifts away with a ghost-hem edge.
import {
  WebGLRenderer, Scene, PerspectiveCamera, OrthographicCamera, Mesh, Group, PlaneGeometry, ShaderMaterial, NoBlending,
  ExtrudeGeometry, MeshPhysicalMaterial, MeshStandardMaterial, PMREMGenerator, DirectionalLight, Vector3, Box3,
  BufferGeometry, BufferAttribute, Float32BufferAttribute, SphereGeometry, TubeGeometry, Curve, SRGBColorSpace, ACESFilmicToneMapping, Color,
} from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const GHOST_D = 'M50 2 C31 11 17 28 16 54 C15 74 14 90 9 104 C7 109 5 113 2 118 C10 116 18 111 24 104 C27 110 31 114 37 118 C42 114 46 109 50 103 C54 109 58 114 63 118 C69 114 73 110 76 104 C82 111 90 116 98 118 C95 113 93 109 91 104 C86 90 85 74 84 54 C83 28 69 11 50 2 Z M27 49 C34 51 41 55 46 61 C44 67 37 70 31 66 C27 62 26 56 27 49 Z M73 49 C66 51 59 55 54 61 C56 67 63 70 69 66 C73 62 74 56 73 49 Z';

function init() {
  const canvas = document.getElementById('curtain');
  const I = window.MARA_INTRO || { spin: 0, lift: 0, active: true };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { return; }
  if (!renderer.getContext()) return;
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  canvas.style.position = 'fixed';
  canvas.style.height = '100lvh';

  /* ---- the sheet ---- */
  const sheetScene = new Scene();
  const ortho = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const sheetMat = new ShaderMaterial({
    blending: NoBlending, depthTest: false, depthWrite: false, toneMapped: false,
    uniforms: { uLift: { value: 0 }, uTime: { value: 0 }, uRes: { value: [1, 1] }, uGhost: { value: [0.5, 0.5] }, uGhostR: { value: 0.08 }, uChaos: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `
      precision highp float;
      varying vec2 vUv;
      uniform float uLift, uTime, uGhostR, uChaos; uniform vec2 uRes, uGhost;
      float ease(float t){ return t < .5 ? 4.*t*t*t : 1. - pow(-2.*t + 2., 3.) / 2.; }
      void main(){
        vec2 uv = vUv;
        float aspect = uRes.x / uRes.y;
        float base = mix(-0.3, 1.36, ease(uLift));
        float N = aspect > 1.2 ? 5. : 3.;
        float x = uv.x * N + 0.18 * sin(uTime * 0.9 + uv.x * 3.1) * (0.3 + uChaos) + 0.5;
        float f = fract(x) - 0.5;
        float tooth = pow(abs(f) * 2., 1.45);
        float amp = 0.075 + 0.05 * uChaos;
        float wave = 0.022 * sin(uv.x * 5.3 + uTime * 1.7) + 0.014 * sin(uv.x * 12.7 - uTime * 2.6);
        float hem = base - amp * (1. - tooth) + wave * (0.35 + uChaos);
        float px = 1.5 / uRes.y;
        float inside = smoothstep(hem - px, hem + px, uv.y);
        float edge = clamp((uv.y - hem) / 0.07, 0., 1.);
        vec3 col = mix(vec3(0.86), vec3(1.), smoothstep(0., 1., edge));
        vec2 d = (uv - uGhost) * vec2(aspect, 1.);
        float sh = exp(-dot(d * vec2(1., 4.), d * vec2(1., 4.)) / (uGhostR * uGhostR)) * 0.085;
        col -= sh;
        float below = (1. - inside) * exp(-(hem - uv.y) / 0.035) * 0.32 * step(0.002, uLift);
        float a = max(inside, below);
        gl_FragColor = vec4(col * inside, a);
      }`,
  });
  sheetScene.add(new Mesh(new PlaneGeometry(2, 2), sheetMat));

  /* ---- the ghost ---- */
  const scene = new Scene();
  const cam = new PerspectiveCamera(30, 1, 1, 3000);
  cam.position.set(0, 0, 900);
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentRotation.set(0.5, 2.4, 0);
  const key = new DirectionalLight(0xffffff, 1.6); key.position.set(-500, 650, 160); scene.add(key);
  const rim = new DirectionalLight(0xfff1e0, 1.6); rim.position.set(400, 100, -300); scene.add(rim);

  const svg = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><g transform="scale(1 -1)"><path fill-rule="evenodd" d="${GHOST_D}"/></g></svg>`);
  const shapes = svg.paths.flatMap(p => SVGLoader.createShapes(p));
  const geo = new ExtrudeGeometry(shapes, { depth: 10, bevelEnabled: true, bevelThickness: 5, bevelSize: 3.2, bevelSegments: 8, curveSegments: 28 });
  geo.center();
  const box = new Box3().setFromBufferAttribute(geo.attributes.position);
  const top = box.max.y;
  const body = new Mesh(geo, new MeshPhysicalMaterial({ color: 0x050506, metalness: 0.0, roughness: 0.5, clearcoat: 0.8, clearcoatRoughness: 0.12, envMapIntensity: 0.45 }));
  const ghost = new Group(); ghost.add(body);
  const holder = new Group(); holder.add(ghost); scene.add(holder);

  // Santa hat: fluffy band + velvet cone whose tip lags behind the spin + pompom
  const fur = new MeshStandardMaterial({ color: 0xf4f0e8, roughness: 1, envMapIntensity: 0.9 });
  const velvet = new MeshPhysicalMaterial({ color: 0xa30d1c, roughness: 0.55, sheen: 1, sheenRoughness: 0.45, sheenColor: new Color(0xff6b6b), envMapIntensity: 0.9 });
  const bandY = top - 19, rx = 27, rz = 16;
  class Ellipse extends Curve { getPoint(t, o = new Vector3()) { const a = t * Math.PI * 2; return o.set(Math.cos(a) * rx, 0, Math.sin(a) * rz); } }
  const bandGeo = new TubeGeometry(new Ellipse(), 96, 6.2, 14, true);
  fluff(bandGeo, 1.1);
  const band = new Mesh(bandGeo, fur); band.position.y = bandY; band.rotation.z = 0.12; ghost.add(band);
  const RINGS = 28, SEG = 26;
  const coneGeo = new BufferGeometry();
  const pos = new Float32Array((RINGS + 1) * (SEG + 1) * 3);
  coneGeo.setAttribute('position', new BufferAttribute(pos, 3));
  const idx = [], uvs = [];
  for (let r = 0; r <= RINGS; r++) for (let s = 0; s <= SEG; s++) uvs.push(s / SEG, r / RINGS);
  for (let r = 0; r < RINGS; r++) for (let s = 0; s < SEG; s++) { const a = r * (SEG + 1) + s, b = a + SEG + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  coneGeo.setIndex(idx); coneGeo.setAttribute('uv', new Float32BufferAttribute(uvs, 2));
  const cone = new Mesh(coneGeo, velvet); ghost.add(cone);
  const pomGeo = new SphereGeometry(8, 28, 20); fluff(pomGeo, 1.3);
  const pom = new Mesh(pomGeo, fur); ghost.add(pom);
  ghost.rotation.z = 0;

  const base = new Vector3(1, bandY + 2, 0);
  const restMid = new Vector3(3, bandY + 31, 1), restTip = new Vector3(33, bandY + 22, 5);
  const lenMid = restMid.distanceTo(base), lenTip = restTip.distanceTo(restMid);
  const midW = new Vector3(), tipW = new Vector3(), vMid = new Vector3(), vTip = new Vector3();
  let physInit = false;

  function fluff(g, amt) {
    const p = g.attributes.position, n = g.attributes.normal;
    for (let i = 0; i < p.count; i++) {
      const k = (Math.sin(i * 12.9898) * 43758.5453 % 1 + 1) % 1;
      p.setXYZ(i, p.getX(i) + n.getX(i) * k * amt, p.getY(i) + n.getY(i) * k * amt, p.getZ(i) + n.getZ(i) * k * amt);
    }
    g.computeVertexNormals();
  }

  const tmp = new Vector3(), T = new Vector3(), N = new Vector3(), B = new Vector3(), P = new Vector3();
  function bez(t, a, b, c, out) { const u = 1 - t; return out.set(u * u * a.x + 2 * u * t * b.x + t * t * c.x, u * u * a.y + 2 * u * t * b.y + t * t * c.y, u * u * a.z + 2 * u * t * b.z + t * t * c.z); }
  function buildCone(mid, tip) {
    N.set(1, 0, 0); B.set(0, 0, 1);
    const prev = new Vector3().copy(base);
    for (let r = 0; r <= RINGS; r++) {
      const t = r / RINGS;
      bez(t, base, mid, tip, P);
      bez(Math.min(1, t + 0.02), base, mid, tip, tmp); T.subVectors(tmp, P);
      if (T.lengthSq() < 1e-6) T.subVectors(P, prev);
      T.normalize();
      // parallel transport of the frame
      N.sub(tmp.copy(T).multiplyScalar(N.dot(T))).normalize();
      B.crossVectors(T, N).normalize();
      const k = Math.pow(1 - t, 0.7);
      const ax = (rx - 1) * k + 0.6, az = (rz - 1.5) * k + 0.6;
      for (let s = 0; s <= SEG; s++) {
        const a = (s / SEG) * Math.PI * 2;
        const wr = 1 + 0.045 * Math.sin(a * 5 + t * 9) * (1 - t);
        const i = (r * (SEG + 1) + s) * 3;
        pos[i] = P.x + (N.x * Math.cos(a) * ax + B.x * Math.sin(a) * az) * wr;
        pos[i + 1] = P.y + (N.y * Math.cos(a) * ax + B.y * Math.sin(a) * az) * wr;
        pos[i + 2] = P.z + (N.z * Math.cos(a) * ax + B.z * Math.sin(a) * az) * wr;
      }
      prev.copy(P);
    }
    coneGeo.attributes.position.needsUpdate = true;
    coneGeo.computeVertexNormals();
    coneGeo.computeBoundingSphere();
    pom.position.copy(tip);
  }

  /* ---- sizing ---- */
  let W = 1, Hh = 1, visH = 1, scale = 1;
  function resize() {
    W = canvas.clientWidth; Hh = canvas.clientHeight;
    renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
    renderer.setSize(W, Hh, false);
    cam.aspect = W / Hh; cam.updateProjectionMatrix();
    visH = 2 * Math.tan((cam.fov * Math.PI) / 360) * cam.position.z;
    const vh = innerHeight;
    const hp = Math.max(92, Math.min(150, vh * 0.16));
    scale = (hp * visH) / (116 * Hh);
    holder.scale.setScalar(scale);
    sheetMat.uniforms.uRes.value = [W * renderer.getPixelRatio(), Hh * renderer.getPixelRatio()];
  }
  new ResizeObserver(resize).observe(canvas);
  resize();

  /* ---- motion ---- */
  let ang = 0, angV = 0, lastSpin = I.spin, kick = 0, born = 0, mx = 0, my = 0, smx = 0, smy = 0;
  addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }, { passive: true });
  const noise = (t, s) => Math.sin(t * 1.31 + s) * 0.5 + Math.sin(t * 2.17 + s * 2.3) * 0.3 + Math.sin(t * 4.73 + s * 1.7) * 0.2;
  let last = performance.now(), wasActive = true;

  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!I.active) { if (wasActive) { wasActive = false; } return; }
    wasActive = true;
    const t = now / 1000;
    born = Math.min(1, born + dt / 1.1);

    // spin: spring towards the scroll target, so it lags, overshoots and wobbles
    const target = I.spin * Math.PI * 2;
    const dSpin = I.spin - lastSpin; lastSpin = I.spin;
    kick += Math.abs(dSpin) * 9;
    kick *= Math.pow(0.08, dt);
    angV += ((target - ang) * 34 - angV * 6.2) * dt;
    ang += angV * dt;
    const speed = Math.min(1, Math.abs(angV) / 7 + kick);
    smx += (mx - smx) * 0.06; smy += (my - smy) * 0.06;
    const calm = (1 - speed) * (1 - I.lift);
    ghost.rotation.y = ang + noise(t, 0) * (0.06 + speed * 0.22) + smx * 0.5 * calm;
    ghost.rotation.x = noise(t * 1.2, 3) * (0.04 + speed * 0.16) + smy * 0.3 * calm;
    ghost.rotation.z = noise(t * 0.9, 7) * (0.035 + speed * 0.14) - angV * 0.006;

    // follow the sheet up while it lifts
    const e = I.lift < 0.5 ? 4 * I.lift ** 3 : 1 - Math.pow(-2 * I.lift + 2, 3) / 2;
    const liftUv = (Math.max(0, (-0.3 + 1.66 * e) + 0.3)) ;
    const yOff = ((innerHeight - Hh) / 2) * -1;
    holder.position.y = (liftUv * Hh + yOff + Math.sin(t * 1.4) * 3 + noise(t * 0.7, 11) * 2 * (1 + speed * 3)) * (visH / Hh);
    holder.position.x = noise(t * 0.6, 5) * 2.2 * (visH / Hh) * (1 + speed * 2);
    const s = scale * (0.8 + 0.2 * (1 - Math.pow(1 - born, 3))) * (1 + Math.sin(t * 2.1) * 0.012);
    holder.scale.setScalar(s);

    // hat physics in world space
    ghost.updateWorldMatrix(true, false);
    const tW = tmp.copy(restTip); ghost.localToWorld(tW);
    const mW = P.copy(restMid); ghost.localToWorld(mW);
    if (!physInit) { tipW.copy(tW); midW.copy(mW); physInit = true; }
    const unit = scale;
    for (const [pt, tg, v, k, c] of [[midW, mW, vMid, 160, 14], [tipW, tW, vTip, 70, 7]]) {
      v.x += ((tg.x - pt.x) * k - v.x * c) * dt;
      v.y += ((tg.y - pt.y) * k - v.y * c - 260 * unit) * dt;
      v.z += ((tg.z - pt.z) * k - v.z * c) * dt;
      pt.addScaledVector(v, dt);
    }
    const midL = ghost.worldToLocal(N.copy(midW)).clone();
    const tipL = ghost.worldToLocal(B.copy(tipW)).clone();
    // keep lengths
    midL.sub(base).setLength(lenMid).add(base);
    tipL.sub(midL).setLength(lenTip).add(midL);
    buildCone(midL, tipL);

    // project the ghost centre to the sheet for its soft shadow
    tmp.set(0, -60, 0); body.localToWorld(tmp); tmp.project(cam);
    sheetMat.uniforms.uGhost.value = [tmp.x * 0.5 + 0.5, tmp.y * 0.5 + 0.5 - 0.03];
    sheetMat.uniforms.uGhostR.value = (scale * 116 / visH) * 0.55 * (1 - I.lift);
    sheetMat.uniforms.uLift.value = I.lift;
    sheetMat.uniforms.uTime.value = t;
    sheetMat.uniforms.uChaos.value = Math.min(1, speed + Math.sin(I.lift * Math.PI) * 0.8);

    renderer.autoClear = true;
    renderer.render(sheetScene, ortho);
    renderer.autoClear = false;
    renderer.clearDepth();
    renderer.render(scene, cam);
  }
  if (reduce) { /* still render, the springs just settle quickly */ }
  document.documentElement.classList.add('gl');
  requestAnimationFrame(loop);
}
init();
