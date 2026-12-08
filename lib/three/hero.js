// Landing hero: infinite op-art tunnel + five orbiting 3D books.
// mountHero(canvas, { onPick }) -> cleanup()
import { THREE, makeBook, makeTunnel, makeDust, baseRenderer, reduced } from "./common";
import { BOOKS } from "../data";

export function mountHero(canvas, { onPick } = {}) {
  const renderer = baseRenderer(canvas);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x050505);
  scene.fog = new THREE.Fog(0x050505, 4, 46);
  const camera = new THREE.PerspectiveCamera(55, 1, .1, 120);
  camera.position.set(0, 0, 7);

  scene.add(new THREE.AmbientLight(0xffffff, 1.3));
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(3, 4, 6); scene.add(key);

  const tunnel = makeTunnel({ opacity: .3 });
  scene.add(tunnel.group);
  const dust = makeDust(160); scene.add(dust.points);

  const cluster = new THREE.Group(); scene.add(cluster);
  const books = BOOKS.map((b, i) => {
    const g = makeBook(b.cover, undefined, b.vol);
    g.userData.id = b.id; g.userData.i = i;
    g.userData.mesh.userData.root = g;
    cluster.add(g);
    return g;
  });
  const hero = books[0];
  hero.scale.setScalar(1.45);
  const orbiters = books.slice(1);

  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2(-9, -9), look = new THREE.Vector2();
  let hovered = null;
  const onMove = e => {
    look.set(e.clientX / innerWidth - .5, e.clientY / innerHeight - .5);
    const r = canvas.getBoundingClientRect();
    mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  };
  const onClick = () => { if (hovered) onPick?.(hovered.userData.id); };
  addEventListener("pointermove", onMove, { passive: true });
  canvas.addEventListener("click", onClick);

  let mobile = false;
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    mobile = w < 760;
    const mid = !mobile && w < 1200;
    cluster.position.set(mobile ? 0 : mid ? 1.2 : 1.9, mobile ? 2.05 : mid ? 1.05 : .45, 0);
    cluster.scale.setScalar(mobile ? .58 : mid ? .8 : 1);
  }
  addEventListener("resize", resize); resize();

  let visible = true, t = 0, last = performance.now(), boost = 1, intro = 0, raf = 0;
  const io = new IntersectionObserver(([e]) => visible = e.isIntersecting);
  io.observe(canvas);
  const tmp = new THREE.Vector3();

  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (!visible) { last = now; return; }
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    const sp = reduced ? 0 : 1;
    t += dt * sp;
    intro = Math.min(1, intro + dt * .55);
    const ease = 1 - Math.pow(1 - intro, 3);

    const scroll = Math.min(1.2, scrollY / innerHeight);
    boost += ((1 + scroll * 5 + (1 - ease) * 10) - boost) * .08;
    tunnel.update(dt * sp, boost);
    dust.update(dt * sp, boost);

    camera.position.x += (look.x * .9 - camera.position.x) * .04;
    camera.position.y += (-look.y * .6 - camera.position.y) * .04;
    camera.position.z = 7 - scroll * 2.4 + (1 - ease) * 6;
    camera.lookAt(mobile ? 0 : .8, mobile ? 0 : .2, 0);
    camera.rotation.z = Math.sin(t * .2) * .02;

    ray.setFromCamera(mouse, camera);
    const hit = ray.intersectObjects(books.map(b => b.userData.mesh))[0];
    hovered = hit ? hit.object.userData.root : null;
    canvas.style.cursor = hovered ? "pointer" : "";

    hero.position.y = Math.sin(t * 1.1) * .08;
    hero.rotation.y = Math.sin(t * .5) * .35 + look.x * .4 - .25;
    hero.rotation.x = Math.sin(t * .7) * .06 + look.y * .2;
    const hs = (hovered === hero ? 1.55 : 1.45) * ease;
    hero.scale.lerp(tmp.set(hs, hs, hs), .12);

    orbiters.forEach((b, i) => {
      const a = t * .32 + (i / orbiters.length) * Math.PI * 2;
      const rx = 2.35 + scroll * 1.6, rz = 1.5;
      b.position.set(Math.cos(a) * rx * ease, Math.sin(a * 2) * .25 + Math.sin(a) * .55, Math.sin(a) * rz - .4);
      b.rotation.y = -Math.cos(a) * .7 + Math.sin(t + i) * .15;
      b.rotation.z = Math.sin(t * .6 + i) * .08;
      const s = (hovered === b ? 1.18 : .95) * ease;
      b.scale.lerp(tmp.set(s, s, s), .12);
    });

    renderer.render(scene, camera);
  }
  raf = requestAnimationFrame(frame);

  return () => {
    cancelAnimationFrame(raf); io.disconnect();
    removeEventListener("pointermove", onMove); removeEventListener("resize", resize);
    canvas.removeEventListener("click", onClick);
    renderer.dispose();
  };
}
