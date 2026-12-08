// Product page viewer: one 3D book you can drag to spin.
// mountViewer(canvas, coverUrl, onReady, vol) -> cleanup()
import { THREE, makeBook, makeTunnel, baseRenderer, reduced } from "./common";

export function mountViewer(canvas, coverUrl, onReady, vol) {
  const renderer = baseRenderer(canvas);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x070707);
  scene.fog = new THREE.Fog(0x070707, 3, 30);
  const camera = new THREE.PerspectiveCamera(40, 1, .1, 80);
  camera.position.set(0, 0, 4.4);
  scene.add(new THREE.AmbientLight(0xffffff, 1.4));
  const d = new THREE.DirectionalLight(0xffffff, 1.5); d.position.set(-3, 3, 5); scene.add(d);

  const tunnel = makeTunnel({ size: 6, opacity: .22, div: 8 });
  scene.add(tunnel.group);
  const book = makeBook(coverUrl, onReady, vol);
  scene.add(book);

  let rotY = -.5, rotX = .08, vel = .004, dragging = false, px = 0, py = 0, t = 0, raf = 0;
  const down = e => { dragging = true; px = e.clientX; py = e.clientY; canvas.setPointerCapture(e.pointerId); };
  const move = e => {
    if (!dragging) return;
    const dx = e.clientX - px, dy = e.clientY - py; px = e.clientX; py = e.clientY;
    vel = dx * .008; rotY += vel; rotX = Math.max(-.6, Math.min(.6, rotX + dy * .005));
  };
  const up = () => dragging = false;
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up);

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize); ro.observe(canvas); resize();

  let last = performance.now();
  function loop(now) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt;
    if (!dragging) { vel += ((reduced ? 0 : .006) - vel) * .03; rotY += vel; rotX += (.08 - rotX) * .02; }
    book.rotation.set(rotX, rotY, 0);
    book.position.y = Math.sin(t * 1.2) * .05;
    tunnel.update(reduced ? 0 : dt, .6);
    renderer.render(scene, camera);
  }
  raf = requestAnimationFrame(loop);

  return () => { cancelAnimationFrame(raf); ro.disconnect(); renderer.dispose(); };
}
