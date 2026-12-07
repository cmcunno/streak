// Animated three.js backdrop: a slowly turning DNA double helix in a field of drifting "cells".
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, SphereGeometry, CylinderGeometry, MeshStandardMaterial,
  InstancedMesh, Object3D, Color, AmbientLight, PointLight, DirectionalLight, BufferGeometry,
  Float32BufferAttribute, Points, PointsMaterial, AdditiveBlending, CanvasTexture, Fog, Vector3, Quaternion
} from '../vendor/three.min.js';

const PRESETS = {
  hero:  { x: 3.2, y: 0, z: 0, scale: 1.0, opacity: 1.0, speed: 1 },
  home:  { x: 4.6, y: 0.4, z: -3, scale: 0.95, opacity: 0.55, speed: 0.6 },
  focus: { x: 5.2, y: 0, z: -7, scale: 0.9, opacity: 0.25, speed: 0.35 },
  result:{ x: 0, y: 0, z: -6, scale: 1.1, opacity: 0.4, speed: 1.4 }
};

function dotTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(0.3, 'rgba(255,255,255,.55)'); grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd; g.fillRect(0, 0, 64, 64);
  return new CanvasTexture(c);
}

export function initBackground(canvas) {
  let renderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  } catch (e) {
    canvas.style.display = 'none';
    return { setMode() {} };
  }
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = () => innerWidth < 760;
  renderer.setPixelRatio(Math.min(devicePixelRatio, small() ? 1.5 : 2));

  const scene = new Scene();
  scene.fog = new Fog(0x070b18, 10, 26);
  const camera = new PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 0, 14);

  scene.add(new AmbientLight(0x8fa8ff, 0.55));
  const key = new DirectionalLight(0xffffff, 1.1); key.position.set(5, 6, 8); scene.add(key);
  const rim1 = new PointLight(0x22d3ee, 40, 30); rim1.position.set(-6, 3, 4); scene.add(rim1);
  const rim2 = new PointLight(0xa855f7, 30, 30); rim2.position.set(6, -4, 3); scene.add(rim2);

  // --- DNA helix ---
  const helix = new Group();
  scene.add(helix);
  const PAIRS = 46, RISE = 0.34, RADIUS = 1.35, TWIST = 0.42;
  const sphereGeo = new SphereGeometry(0.17, 18, 14);
  const backboneMat = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.25, metalness: 0.3, transparent: true });
  const backbone = new InstancedMesh(sphereGeo, backboneMat, PAIRS * 2);
  const rungGeo = new CylinderGeometry(0.055, 0.055, 1, 8);
  const rungMat = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.4, metalness: 0.1, transparent: true });
  const rungs = new InstancedMesh(rungGeo, rungMat, PAIRS * 2);
  const baseCols = [new Color(0x22d3ee), new Color(0xa855f7), new Color(0x34d399), new Color(0xf472b6)];
  const o = new Object3D(), up = new Vector3(0, 1, 0), q = new Quaternion();
  for (let i = 0; i < PAIRS; i++) {
    const y = (i - PAIRS / 2) * RISE, a = i * TWIST;
    const p1 = new Vector3(Math.cos(a) * RADIUS, y, Math.sin(a) * RADIUS);
    const p2 = new Vector3(Math.cos(a + Math.PI) * RADIUS, y, Math.sin(a + Math.PI) * RADIUS);
    o.position.copy(p1); o.scale.setScalar(1); o.quaternion.identity(); o.updateMatrix(); backbone.setMatrixAt(i * 2, o.matrix);
    o.position.copy(p2); o.updateMatrix(); backbone.setMatrixAt(i * 2 + 1, o.matrix);
    backbone.setColorAt(i * 2, new Color(0x7dd3fc)); backbone.setColorAt(i * 2 + 1, new Color(0xc4b5fd));
    // two half-rungs (base pair) from each strand to the middle
    const mid = p1.clone().add(p2).multiplyScalar(0.5);
    const pair = i % 4;
    [[p1, mid, baseCols[pair]], [p2, mid, baseCols[(pair + 2) % 4]]].forEach(([a1, b1, col], k) => {
      const dir = b1.clone().sub(a1); const len = dir.length();
      q.setFromUnitVectors(up, dir.clone().normalize());
      o.position.copy(a1).add(dir.multiplyScalar(0.5)); o.quaternion.copy(q); o.scale.set(1, len * 0.92, 1); o.updateMatrix();
      rungs.setMatrixAt(i * 2 + k, o.matrix); rungs.setColorAt(i * 2 + k, col);
    });
  }
  helix.add(backbone, rungs);
  helix.rotation.z = -0.38;

  // --- particle field ---
  const N = small() ? 380 : 900;
  const pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
  const palette = [new Color(0x22d3ee), new Color(0x818cf8), new Color(0x34d399), new Color(0xf0abfc)];
  for (let i = 0; i < N; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 34; pos[i * 3 + 1] = (Math.random() - 0.5) * 22; pos[i * 3 + 2] = (Math.random() - 0.5) * 20 - 3;
    const c = palette[i % 4]; col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  const pg = new BufferGeometry();
  pg.setAttribute('position', new Float32BufferAttribute(pos, 3));
  pg.setAttribute('color', new Float32BufferAttribute(col, 3));
  const pm = new PointsMaterial({ size: 0.16, map: dotTexture(), vertexColors: true, transparent: true, opacity: 0.7, depthWrite: false, blending: AdditiveBlending });
  const field = new Points(pg, pm);
  scene.add(field);

  // --- state / animation ---
  let target = { ...PRESETS.hero }, cur = { ...PRESETS.hero };
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  addEventListener('pointermove', e => { mouse.tx = e.clientX / innerWidth - 0.5; mouse.ty = e.clientY / innerHeight - 0.5; }, { passive: true });

  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize); resize();

  let running = true, last = performance.now(), t = 0;
  document.addEventListener('visibilitychange', () => { running = !document.hidden; if (running) { last = performance.now(); requestAnimationFrame(loop); } });

  function loop(now) {
    if (!running) return;
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    const k = 1 - Math.pow(0.04, dt);
    for (const key in cur) cur[key] += (target[key] - cur[key]) * k;
    // On narrow screens centre the helix behind content
    const xOff = small() ? 0 : cur.x;
    const motion = reduceMotion ? 0.15 : 1;
    t += dt * cur.speed * motion;
    helix.position.set(xOff, cur.y, cur.z);
    helix.scale.setScalar(cur.scale);
    helix.rotation.y = t * 0.35;
    backboneMat.opacity = rungMat.opacity = small() ? cur.opacity * 0.45 : cur.opacity;
    field.rotation.y = t * 0.02; field.position.y = Math.sin(t * 0.2) * 0.3;
    mouse.x += (mouse.tx - mouse.x) * k; mouse.y += (mouse.ty - mouse.y) * k;
    camera.position.x = mouse.x * 1.2; camera.position.y = -mouse.y * 0.8;
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  return {
    setMode(m) { target = { ...(PRESETS[m] || PRESETS.home) }; },
    burst() { target.speed = 6; setTimeout(() => { target.speed = PRESETS.result.speed; }, 1200); }
  };
}
