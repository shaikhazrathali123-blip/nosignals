// Shared Three.js pieces: a 3D pocket book with a real cover, and the op-art grid tunnel.
import * as THREE from "three";

const W = 1.05, H = 1.48, D = 0.075;           // A6 proportions, a little chunky for presence
const loader = new THREE.TextureLoader();

function canvasTex(w, h, draw) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

let shared;
function sharedTextures() {
  if (shared) return shared;
  const pages = canvasTex(64, 512, (g, w, h) => {
    g.fillStyle = "#f3f2ec"; g.fillRect(0, 0, w, h);
    g.strokeStyle = "rgba(0,0,0,.10)";
    for (let x = 1; x < w; x += 3) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  });
  const pagesH = canvasTex(512, 64, (g, w, h) => {
    g.fillStyle = "#f3f2ec"; g.fillRect(0, 0, w, h);
    g.strokeStyle = "rgba(0,0,0,.10)";
    for (let y = 1; y < h; y += 3) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  });
  const back = canvasTex(512, 720, (g, w, h) => {
    g.fillStyle = "#fff"; g.fillRect(0, 0, w, h);
    g.fillStyle = "#000"; g.font = "bold 56px Helvetica, Arial"; g.fillText("No Signals.", 40, 120);
    g.font = "22px Helvetica, Arial"; g.fillStyle = "#333";
    ["Thirty days.", "Twenty-five puzzles.", "Five pages to write.", "Zero notifications."].forEach((s, i) => g.fillText(s, 40, 190 + i * 34));
    g.font = "16px Helvetica, Arial"; g.fillText("NO PHONE  /  NO AI  /  JUST THINK", 40, h - 60);
    for (let i = 0, x = w - 190; i < 46; i++) { const bw = (i * 7) % 3 + 1; g.fillRect(x, h - 150, bw, 80); x += bw + 2; }
    g.fillRect(w - 70, h - 74, 30, 30);
  });
  return (shared = { pages, pagesH, back });
}

const spines = {};
function spineTex(vol = 1) {
  return spines[vol] ||= canvasTex(64, 1024, (g, w, h) => {
    g.fillStyle = "#fff"; g.fillRect(0, 0, w, h);
    g.save(); g.translate(w / 2, h / 2); g.rotate(Math.PI / 2);
    g.fillStyle = "#000"; g.font = "bold 30px Helvetica, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(`NO SIGNALS.   ·   VOL. ${String(vol).padStart(2, "0")}`, 0, 0); g.restore();
  });
}

export function makeBook(coverUrl, onLoad, vol = 1) {
  const t = sharedTextures();
  const cover = loader.load(coverUrl, onLoad);
  cover.colorSpace = THREE.SRGBColorSpace; cover.anisotropy = 8;
  const lam = map => new THREE.MeshLambertMaterial({ map });
  // box face order: +x, -x, +y, -y, +z (front), -z (back)
  const mats = [lam(t.pages), lam(spineTex(vol)), lam(t.pagesH), lam(t.pagesH),
    new THREE.MeshBasicMaterial({ map: cover }), new THREE.MeshBasicMaterial({ map: t.back })];
  const geo = new THREE.BoxGeometry(W, H, D);
  const mesh = new THREE.Mesh(geo, mats);
  const g = new THREE.Group(); g.add(mesh);
  // a soft fake shadow / glow card behind the book
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.9, H * 1.7),
    new THREE.MeshBasicMaterial({ map: glowTex(), transparent: true, depthWrite: false, opacity: .55 }));
  glow.position.z = -0.2; g.add(glow);
  g.userData.mesh = mesh;
  return g;
}

let _glow;
function glowTex() {
  return _glow ||= canvasTex(256, 256, (g, w, h) => {
    const r = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2);
    r.addColorStop(0, "rgba(212,255,42,.22)"); r.addColorStop(1, "rgba(212,255,42,0)");
    g.fillStyle = r; g.fillRect(0, 0, w, h);
  });
}

// Square perspective tunnel like the Mix cover. Call update(dt) every frame.
export function makeTunnel({ size = 7, length = 90, spacing = 2.2, div = 10, color = 0xffffff, opacity = .55 } = {}) {
  const group = new THREE.Group();
  const s = size / 2, pts = [];
  const rings = Math.ceil(length / spacing) + 1;
  for (let i = 0; i < rings; i++) {
    const z = -i * spacing;
    pts.push(-s, -s, z, s, -s, z, s, -s, z, s, s, z, s, s, z, -s, s, z, -s, s, z, -s, -s, z);
  }
  for (let k = 0; k <= div; k++) {
    const a = -s + (size * k) / div;
    for (const [x, y] of [[a, -s], [a, s], [-s, a], [s, a]]) pts.push(x, y, 4, x, y, -length);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity, fog: true });
  const lines = new THREE.LineSegments(geo, mat);
  group.add(lines);

  // the travelling "signal" pulse ring
  const pulseGeo = new THREE.BufferGeometry();
  pulseGeo.setAttribute("position", new THREE.Float32BufferAttribute([-s, -s, 0, s, -s, 0, s, -s, 0, s, s, 0, s, s, 0, -s, s, 0, -s, s, 0, -s, -s, 0], 3));
  const pulse = new THREE.LineSegments(pulseGeo, new THREE.LineBasicMaterial({ color: 0xd4ff2a, transparent: true, fog: true }));
  group.add(pulse);

  let off = 0, pz = -length;
  return {
    group, material: mat,
    update(dt, speed = 1) {
      off = (off + dt * speed * 2.2) % spacing;
      lines.position.z = off;
      pz += dt * speed * 14;
      if (pz > 6) pz = -length;
      pulse.position.z = pz;
      pulse.material.opacity = Math.min(1, (pz + length) / 20);
    },
  };
}

export function makeDust(count = 500, spread = 7, depth = 60) {
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() - .5) * spread; pos[i * 3 + 1] = (Math.random() - .5) * spread; pos[i * 3 + 2] = -Math.random() * depth;
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: .025, transparent: true, opacity: .7, fog: true }));
  return {
    points: pts,
    update(dt, speed = 1) {
      const a = geo.attributes.position.array;
      for (let i = 2; i < a.length; i += 3) { a[i] += dt * speed * 3; if (a[i] > 6) a[i] = -depth; }
      geo.attributes.position.needsUpdate = true;
    },
  };
}

export function baseRenderer(canvas) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
  r.setPixelRatio(Math.min(devicePixelRatio, 2));
  r.outputColorSpace = THREE.SRGBColorSpace;
  return r;
}

export const reduced = typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
export { THREE };
