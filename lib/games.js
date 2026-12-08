// Free online puzzles: Sudoku, Maze, Word Search, fill-in Crossword.
// Each game gets a "daily" seed (same puzzle for everyone today) or a random one.
import { BOOKS, BUNDLE, money } from "./data";

// ---------------------------------------------------------------- helpers
export function rng(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const shuffle = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const today = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
export const dailySeed = salt => today() * 31 + salt;
const fmt = s => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

function timer(el) {
  let s = 0, id = null;
  return {
    start() { this.stop(); s = 0; el.textContent = fmt(0); id = setInterval(() => el.textContent = fmt(++s), 1000); },
    stop() { clearInterval(id); id = null; },
    get secs() { return s; },
  };
}

function winCard(root, title, line, bookId, again) {
  const b = BOOKS.find(x => x.id === bookId);
  let w = root.querySelector(".win");
  if (!w) { w = document.createElement("div"); w.className = "win"; root.append(w); }
  w.innerHTML = `<div style="max-width:380px">
    <span class="mono acc">Solved</span><h3>${title}</h3><p>${line}</p>
    <div class="panel book-plug" style="text-align:left;margin-bottom:16px"><img src="${b.thumb}" alt="">
      <div><div style="font-weight:600">Liked that? 25 more on paper.</div><div class="muted" style="font-size:13px">No Signals. ${b.name} · ${money(b.price)} — or all 5 for ${money(BUNDLE.price)}</div></div></div>
    <div class="ctrls" style="justify-content:center">
      <button class="btn btn-acc btn-sm" data-add="${b.id}">Add ${b.name} · ${money(b.price)}</button>
      <button class="btn btn-ghost btn-sm" data-again>New puzzle</button></div></div>`;
  w.querySelector("[data-again]").onclick = () => { w.classList.remove("show"); again(); };
  requestAnimationFrame(() => w.classList.add("show"));
}
const hideWin = root => root.querySelector(".win")?.classList.remove("show");

function seg(el, values, current, onPick) {
  el.innerHTML = values.map(v => `<button data-v="${v}" class="${v === current ? "on" : ""}">${v[0].toUpperCase() + v.slice(1)}</button>`).join("");
  el.onclick = e => { const b = e.target.closest("button"); if (!b) return; el.querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b)); onPick(b.dataset.v); };
}

// ================================================================= SUDOKU
function sudokuSolve(g, r, countMax = 2) {
  // returns number of solutions (up to countMax); fills g with the first one if r is given
  let count = 0;
  const rows = Array.from({ length: 9 }, () => new Set()), cols = Array.from({ length: 9 }, () => new Set()), box = Array.from({ length: 9 }, () => new Set());
  for (let i = 0; i < 81; i++) if (g[i]) { const y = i / 9 | 0, x = i % 9; rows[y].add(g[i]); cols[x].add(g[i]); box[(y / 3 | 0) * 3 + (x / 3 | 0)].add(g[i]); }
  const digits = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  (function go() {
    if (count >= countMax) return true;
    let best = -1, bestOpts = null;
    for (let i = 0; i < 81; i++) if (!g[i]) {
      const y = i / 9 | 0, x = i % 9, b = (y / 3 | 0) * 3 + (x / 3 | 0);
      const o = digits.filter(d => !rows[y].has(d) && !cols[x].has(d) && !box[b].has(d));
      if (!bestOpts || o.length < bestOpts.length) { best = i; bestOpts = o; if (o.length < 2) break; }
    }
    if (best < 0) { count++; return r ? true : false; }
    const opts = r ? shuffle(bestOpts.slice(), r) : bestOpts;
    const y = best / 9 | 0, x = best % 9, b = (y / 3 | 0) * 3 + (x / 3 | 0);
    for (const d of opts) {
      g[best] = d; rows[y].add(d); cols[x].add(d); box[b].add(d);
      if (go()) return true;
      g[best] = 0; rows[y].delete(d); cols[x].delete(d); box[b].delete(d);
    }
    return false;
  })();
  return count;
}

function makeSudoku(seed, level) {
  const r = rng(seed);
  const sol = Array(81).fill(0); sudokuSolve(sol, r, 1);
  const puz = sol.slice();
  const target = { easy: 40, medium: 32, hard: 26 }[level];
  let clues = 81;
  for (const i of shuffle([...Array(81).keys()], r)) {
    if (clues <= target) break;
    const keep = puz[i]; puz[i] = 0;
    if (sudokuSolve(puz.slice(), null, 2) !== 1) puz[i] = keep; else clues--;
  }
  return { puz, sol };
}

export function sudoku(root) {
  root.innerHTML = `<div class="board-wrap"><div class="sdk" id="sdk"></div></div>
  <div class="side">
    <div class="panel"><div class="stat-row"><span class="mono muted">Time</span><b id="s-time">00:00</b></div>
      <div class="stat-row" style="margin-top:6px"><span class="mono muted">Mistakes</span><b id="s-bad" style="font-size:18px">0</b></div></div>
    <div class="panel"><h4 class="mono muted">Level</h4><div class="seg" id="s-lvl"></div></div>
    <div class="panel"><div class="pad" id="s-pad"></div>
      <div class="ctrls" style="margin-top:10px">
        <button class="btn btn-ghost btn-sm" id="s-notes" style="flex:1">✎ Notes: off</button>
        <button class="btn btn-ghost btn-sm" id="s-hint" style="flex:1">Hint</button></div></div>
    <div class="ctrls"><button class="btn btn-ghost btn-sm" id="s-daily" style="flex:1">Today's puzzle</button><button class="btn btn-ghost btn-sm" id="s-new" style="flex:1">New puzzle</button></div>
    <p class="mono muted" style="font-size:11px">Tap a cell, then a number. Keyboard: 1–9, arrows, Backspace, N for notes.</p>
  </div>`;
  const board = root.querySelector("#sdk"), wrap = root.querySelector(".board-wrap");
  const T = timer(root.querySelector("#s-time"));
  let level = "medium", P, cur, notes, sel = -1, noteMode = false, bad = 0;

  function load(seed) {
    hideWin(wrap);
    P = makeSudoku(seed, level); cur = P.puz.slice(); notes = Array.from({ length: 81 }, () => new Set());
    sel = -1; bad = 0; root.querySelector("#s-bad").textContent = 0;
    board.innerHTML = cur.map((v, i) => `<button data-i="${i}" class="${P.puz[i] ? "given" : ""} ${i % 9 === 2 || i % 9 === 5 ? "c3" : ""} ${(i / 9 | 0) === 2 || (i / 9 | 0) === 5 ? "r3" : ""}" aria-label="Row ${(i / 9 | 0) + 1} column ${i % 9 + 1}"></button>`).join("");
    draw(); T.start();
  }
  function draw() {
    const cells = board.children, sv = sel >= 0 ? cur[sel] : 0;
    for (let i = 0; i < 81; i++) {
      const c = cells[i], y = i / 9 | 0, x = i % 9;
      const peer = sel >= 0 && (y === (sel / 9 | 0) || x === sel % 9 || ((y / 3 | 0) === ((sel / 9 | 0) / 3 | 0) && (x / 3 | 0) === ((sel % 9) / 3 | 0)));
      c.classList.toggle("sel", i === sel); c.classList.toggle("peer", peer && i !== sel);
      c.classList.toggle("same", !!sv && cur[i] === sv && i !== sel);
      c.classList.toggle("bad", !!cur[i] && !P.puz[i] && cur[i] !== P.sol[i]);
      c.innerHTML = cur[i] ? cur[i] : notes[i].size ? `<span class="notes">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<span>${notes[i].has(n) ? n : ""}</span>`).join("")}</span>` : "";
    }
    const counts = Array(10).fill(0); cur.forEach((v, i) => v && v === P.sol[i] && counts[v]++);
    root.querySelectorAll("#s-pad [data-n]").forEach(b => b.classList.toggle("used", counts[+b.dataset.n] >= 9));
  }
  function put(n) {
    if (sel < 0 || P.puz[sel]) return;
    if (noteMode && n) { notes[sel].has(n) ? notes[sel].delete(n) : notes[sel].add(n); draw(); return; }
    cur[sel] = n; notes[sel].clear();
    if (n && n !== P.sol[sel]) root.querySelector("#s-bad").textContent = ++bad;
    if (n && n === P.sol[sel]) { // clear that note from peers
      for (let i = 0; i < 81; i++) { const y = i / 9 | 0, x = i % 9, sy = sel / 9 | 0, sx = sel % 9;
        if (y === sy || x === sx || ((y / 3 | 0) === (sy / 3 | 0) && (x / 3 | 0) === (sx / 3 | 0))) notes[i].delete(n); }
    }
    draw();
    if (cur.every((v, i) => v === P.sol[i])) { T.stop(); winCard(wrap, "Nice brain.", `Solved in ${fmt(T.secs)} with ${bad} mistake${bad === 1 ? "" : "s"}.`, "sudoku", () => load(Date.now())); }
  }
  board.onclick = e => { const b = e.target.closest("button"); if (!b) return; sel = +b.dataset.i; draw(); };
  const pad = root.querySelector("#s-pad");
  pad.innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-n="${n}">${n}</button>`).join("") + `<button data-n="0" aria-label="Erase">⌫</button>`;
  pad.onclick = e => { const b = e.target.closest("button"); if (b) put(+b.dataset.n); };
  const nb = root.querySelector("#s-notes");
  const toggleNotes = () => { noteMode = !noteMode; nb.textContent = `✎ Notes: ${noteMode ? "on" : "off"}`; nb.classList.toggle("btn-acc", noteMode); nb.classList.toggle("btn-ghost", !noteMode); };
  nb.onclick = toggleNotes;
  root.querySelector("#s-hint").onclick = () => {
    let i = sel >= 0 && !P.puz[sel] && cur[sel] !== P.sol[sel] ? sel : cur.findIndex((v, k) => v !== P.sol[k]);
    if (i < 0) return; sel = i; const keep = noteMode; noteMode = false; put(P.sol[i]); noteMode = keep;
  };
  root.querySelector("#s-new").onclick = () => load(Date.now());
  root.querySelector("#s-daily").onclick = () => load(dailySeed(1));
  seg(root.querySelector("#s-lvl"), ["easy", "medium", "hard"], level, v => { level = v; load(dailySeed(1)); });
  root.addEventListener("keydown", e => {
    if (e.key >= "1" && e.key <= "9") put(+e.key);
    else if (e.key === "Backspace" || e.key === "Delete" || e.key === "0") put(0);
    else if (e.key.toLowerCase() === "n") toggleNotes();
    else if (e.key.startsWith("Arrow")) {
      e.preventDefault(); if (sel < 0) sel = 0;
      const d = { ArrowUp: -9, ArrowDown: 9, ArrowLeft: -1, ArrowRight: 1 }[e.key];
      sel = (sel + d + 81) % 81; draw(); board.children[sel].focus();
    }
  });
  load(dailySeed(1));
  return () => T.stop();
}

// ================================================================= MAZE
function makeMaze(n, r) {
  // walls: bit 1=N 2=E 4=S 8=W. Iterative recursive-backtracker.
  const cells = new Uint8Array(n * n).fill(15), seen = new Uint8Array(n * n);
  const stack = [0]; seen[0] = 1;
  const dirs = [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]];
  while (stack.length) {
    const c = stack[stack.length - 1], x = c % n, y = c / n | 0;
    const opts = dirs.filter(([dx, dy]) => { const nx = x + dx, ny = y + dy; return nx >= 0 && ny >= 0 && nx < n && ny < n && !seen[ny * n + nx]; });
    if (!opts.length) { stack.pop(); continue; }
    const [dx, dy, w, ow] = opts[Math.floor(r() * opts.length)];
    const nc = (y + dy) * n + x + dx;
    cells[c] &= ~w; cells[nc] &= ~ow; seen[nc] = 1; stack.push(nc);
  }
  return cells;
}

export function maze(root) {
  root.innerHTML = `<div class="board-wrap"><canvas id="maze-canvas" class="maze-canvas" width="1240" height="1240" tabindex="0" aria-label="Maze. Use arrow keys or swipe to move."></canvas></div>
  <div class="side">
    <div class="panel"><div class="stat-row"><span class="mono muted">Time</span><b id="m-time">00:00</b></div>
      <div class="stat-row" style="margin-top:6px"><span class="mono muted">Moves</span><b id="m-moves" style="font-size:18px">0</b></div></div>
    <div class="panel"><h4 class="mono muted">Level</h4><div class="seg" id="m-lvl"></div></div>
    <div class="panel"><div class="dpad"><button class="u" data-d="0,-1" aria-label="Up">▲</button><button class="l" data-d="-1,0" aria-label="Left">◀</button><button class="d" data-d="0,1" aria-label="Down">▼</button><button class="r" data-d="1,0" aria-label="Right">▶</button></div></div>
    <div class="ctrls"><button class="btn btn-ghost btn-sm" id="m-daily" style="flex:1">Today's maze</button><button class="btn btn-ghost btn-sm" id="m-new" style="flex:1">New maze</button></div>
    <p class="mono muted" style="font-size:11px">Arrows / WASD, swipe, or drag along the path. Holding a direction runs down the corridor.</p>
  </div>`;
  const cv = root.querySelector("#maze-canvas"), g = cv.getContext("2d"), wrap = root.querySelector(".board-wrap");
  const T = timer(root.querySelector("#m-time"));
  let level = "hard", n, cells, pos, trail, moves, done;
  const sizes = { easy: 12, medium: 20, hard: 30 };

  function load(seed) {
    hideWin(wrap); n = sizes[level]; cells = makeMaze(n, rng(seed));
    pos = 0; trail = [0]; moves = 0; done = false; root.querySelector("#m-moves").textContent = 0;
    draw(); T.start();
  }
  function draw() {
    const S = cv.width, pad = 30, c = (S - pad * 2) / n;
    g.fillStyle = "#0a0a0a"; g.fillRect(0, 0, S, S);
    // trail
    g.strokeStyle = "rgba(212,255,42,.55)"; g.lineWidth = c * .32; g.lineCap = g.lineJoin = "round";
    g.beginPath(); trail.forEach((t, i) => { const x = pad + (t % n + .5) * c, y = pad + ((t / n | 0) + .5) * c; i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke();
    // finish
    g.fillStyle = "#d4ff2a"; g.fillRect(pad + (n - 1) * c + c * .2, pad + (n - 1) * c + c * .2, c * .6, c * .6);
    // walls
    g.strokeStyle = "#f4f4f0"; g.lineWidth = Math.max(2, c * .12); g.lineCap = "square"; g.beginPath();
    for (let i = 0; i < n * n; i++) {
      const x = pad + (i % n) * c, y = pad + (i / n | 0) * c, w = cells[i];
      if (w & 1 && i !== 0) { g.moveTo(x, y); g.lineTo(x + c, y); }
      if (w & 8) { g.moveTo(x, y); g.lineTo(x, y + c); }
      if (i % n === n - 1 && w & 2) { g.moveTo(x + c, y); g.lineTo(x + c, y + c); }
      if ((i / n | 0) === n - 1 && w & 4 && i !== n * n - 1) { g.moveTo(x, y + c); g.lineTo(x + c, y + c); }
    }
    g.stroke();
    // player
    const px = pad + (pos % n + .5) * c, py = pad + ((pos / n | 0) + .5) * c;
    g.fillStyle = "#fff"; g.shadowColor = "#d4ff2a"; g.shadowBlur = 24;
    g.beginPath(); g.arc(px, py, c * .3, 0, Math.PI * 2); g.fill(); g.shadowBlur = 0;
  }
  const wallFor = (dx, dy) => dx === 1 ? 2 : dx === -1 ? 8 : dy === 1 ? 4 : 1;
  function step(dx, dy) {
    if (done || cells[pos] & wallFor(dx, dy)) return false;
    const x = pos % n + dx, y = (pos / n | 0) + dy;
    if (x < 0 || y < 0 || x >= n || y >= n) return false;
    pos = y * n + x; moves++;
    if (trail.length > 1 && trail[trail.length - 2] === pos) trail.pop(); else trail.push(pos);
    return true;
  }
  function run(dx, dy) {
    // move, then keep going while the corridor has no side openings
    if (!step(dx, dy)) return;
    let guard = 0;
    while (guard++ < n * n) {
      const w = cells[pos], open = [[0, -1], [1, 0], [0, 1], [-1, 0]].filter(([a, b]) => !(w & wallFor(a, b)));
      if (open.length !== 2 || pos === n * n - 1) break;
      const fwd = open.find(([a, b]) => !(a === -dx && b === -dy));
      if (!fwd || fwd[0] !== dx || fwd[1] !== dy) break;
      step(dx, dy);
    }
    after();
  }
  function after() {
    root.querySelector("#m-moves").textContent = moves; draw();
    if (pos === n * n - 1 && !done) { done = true; T.stop(); winCard(wrap, "Found it.", `Out in ${fmt(T.secs)} and ${moves} moves.`, "maze", () => load(Date.now())); }
  }
  const keys = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] };
  root.addEventListener("keydown", e => { const k = keys[e.key] || keys[e.key.toLowerCase()]; if (k) { e.preventDefault(); run(...k); } });
  root.querySelectorAll("[data-d]").forEach(b => b.onclick = () => run(...b.dataset.d.split(",").map(Number)));
  // drag along the path / swipe
  let drag = null;
  const cellAt = e => { const r = cv.getBoundingClientRect(), S = r.width, pad = 30 / cv.width * S, c = (S - pad * 2) / n;
    return [Math.floor((e.clientX - r.left - pad) / c), Math.floor((e.clientY - r.top - pad) / c)]; };
  cv.addEventListener("pointerdown", e => { drag = { x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId); cv.focus(); });
  cv.addEventListener("pointermove", e => {
    if (!drag) return;
    const [cx, cy] = cellAt(e), px = pos % n, py = pos / n | 0;
    const dx = cx - px, dy = cy - py;
    if (Math.abs(dx) + Math.abs(dy) === 1) { if (step(dx, dy)) { after(); drag.moved = true; } }
  });
  cv.addEventListener("pointerup", e => {
    if (drag && !drag.moved) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) > 24) Math.abs(dx) > Math.abs(dy) ? run(Math.sign(dx), 0) : run(0, Math.sign(dy)); }
    drag = null;
  });
  root.querySelector("#m-new").onclick = () => load(Date.now());
  root.querySelector("#m-daily").onclick = () => load(dailySeed(2));
  seg(root.querySelector("#m-lvl"), ["easy", "medium", "hard"], level, v => { level = v; load(dailySeed(2)); });
  load(dailySeed(2));
  return () => T.stop();
}

// ================================================================= WORD SEARCH
const THEMES = {
  "Mango Season": "MANGO ALPHONSO KESAR LANGRA PULP JUICE AAMRAS SUMMER RIPE CHUTNEY PICKLE SWEET ORCHARD TOTAPURI",
  "Monsoon": "RAIN CLOUD PUDDLE THUNDER UMBRELLA CHAI PAKORA DRIZZLE STORM PETRICHOR LIGHTNING SHOWER BREEZE MONSOON",
  "Cricket": "WICKET BOUNDARY SIXER BOWLER STUMPS UMPIRE INNINGS YORKER BOUNCER CENTURY CATCH PITCH OVER SPINNER",
  "Space": "PLANET GALAXY COMET ORBIT ROCKET NEBULA SATURN JUPITER METEOR ASTEROID TELESCOPE COSMOS LUNAR ECLIPSE",
  "Kitchen": "TAWA KADAI BELAN CHAKLA PRESSURE COOKER LADLE MASALA HALDI JEERA TADKA STEEL KETTLE GRATER",
  "Focus": "SILENCE PENCIL PATIENCE THINK BREATHE SLOW CALM FOCUS STILL QUIET MINDFUL OFFLINE PUZZLE BRAIN",
  "Ocean": "WHALE CORAL DOLPHIN OCTOPUS SEAHORSE JELLYFISH TURTLE LOBSTER ANCHOR REEF OYSTER SQUID TIDE WAVE",
  "Music": "SITAR TABLA RAGA RHYTHM MELODY HARMONIUM FLUTE VEENA TEMPO CHORUS GUITAR VIOLIN DHOLAK BEAT",
};
const LET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

function makeWS(seed, level) {
  const r = rng(seed);
  const names = Object.keys(THEMES); const theme = names[Math.floor(r() * names.length)];
  const size = { easy: 10, medium: 12, hard: 14 }[level];
  const count = { easy: 8, medium: 11, hard: 14 }[level];
  const dirs = level === "easy" ? [[1, 0], [0, 1]] : level === "medium" ? [[1, 0], [0, 1], [1, 1], [-1, 0]] : [[1, 0], [0, 1], [1, 1], [1, -1], [-1, 0], [0, -1], [-1, -1], [-1, 1]];
  const pool = shuffle(THEMES[theme].split(" ").filter(w => w.length <= size), r);
  const grid = Array(size * size).fill(""), placed = [];
  for (const w of pool) {
    if (placed.length >= count) break;
    let ok = false;
    for (let t = 0; t < 200 && !ok; t++) {
      const [dx, dy] = dirs[Math.floor(r() * dirs.length)];
      const x0 = Math.floor(r() * size), y0 = Math.floor(r() * size);
      const x1 = x0 + dx * (w.length - 1), y1 = y0 + dy * (w.length - 1);
      if (x1 < 0 || y1 < 0 || x1 >= size || y1 >= size) continue;
      let fits = true;
      for (let i = 0; i < w.length; i++) { const c = grid[(y0 + dy * i) * size + x0 + dx * i]; if (c && c !== w[i]) { fits = false; break; } }
      if (!fits) continue;
      for (let i = 0; i < w.length; i++) grid[(y0 + dy * i) * size + x0 + dx * i] = w[i];
      placed.push({ w, x0, y0, x1, y1 }); ok = true;
    }
  }
  for (let i = 0; i < grid.length; i++) if (!grid[i]) grid[i] = LET[Math.floor(r() * 26)];
  return { theme, size, grid, placed };
}

export function wordsearch(root) {
  root.innerHTML = `<div class="board-wrap"><div class="ws" id="ws"><svg class="ws-svg" id="ws-svg"></svg></div></div>
  <div class="side">
    <div class="panel"><div class="stat-row"><span class="mono muted">Time</span><b id="w-time">00:00</b></div>
      <div class="stat-row" style="margin-top:6px"><span class="mono muted">Found</span><b id="w-found" style="font-size:18px">0</b></div></div>
    <div class="panel"><h4 class="mono muted">Theme · <span class="acc" id="w-theme"></span></h4><div class="words" id="w-list"></div></div>
    <div class="panel"><h4 class="mono muted">Level</h4><div class="seg" id="w-lvl"></div></div>
    <div class="ctrls"><button class="btn btn-ghost btn-sm" id="w-daily" style="flex:1">Today's grid</button><button class="btn btn-ghost btn-sm" id="w-new" style="flex:1">New grid</button></div>
    <p class="mono muted" style="font-size:11px">Drag from the first letter to the last. Hard mode hides words backwards and diagonally.</p>
  </div>`;
  const ws = root.querySelector("#ws"), svg = root.querySelector("#ws-svg"), wrap = root.querySelector(".board-wrap");
  const T = timer(root.querySelector("#w-time"));
  let level = "hard", P, found, live;

  function load(seed) {
    hideWin(wrap); P = makeWS(seed, level); found = new Set();
    ws.style.gridTemplateColumns = `repeat(${P.size}, 1fr)`;
    ws.querySelectorAll("span").forEach(s => s.remove());
    ws.insertAdjacentHTML("beforeend", P.grid.map(c => `<span>${c}</span>`).join(""));
    svg.setAttribute("viewBox", `0 0 ${P.size} ${P.size}`); svg.innerHTML = `<line id="ws-live" stroke="rgba(255,255,255,.25)" stroke-width=".7" />`;
    live = svg.querySelector("#ws-live");
    root.querySelector("#w-theme").textContent = P.theme;
    list(); T.start();
  }
  function list() {
    root.querySelector("#w-list").innerHTML = P.placed.map(p => `<span class="${found.has(p.w) ? "got" : ""}">${p.w}</span>`).join("");
    root.querySelector("#w-found").textContent = `${found.size}/${P.placed.length}`;
  }
  const cellOf = e => { const r = ws.getBoundingClientRect(); return [Math.min(P.size - 1, Math.max(0, Math.floor((e.clientX - r.left) / r.width * P.size))), Math.min(P.size - 1, Math.max(0, Math.floor((e.clientY - r.top) / r.height * P.size)))]; };
  const snap = (a, b) => { // force straight / diagonal line
    let dx = b[0] - a[0], dy = b[1] - a[1];
    const ax = Math.abs(dx), ay = Math.abs(dy);
    if (ax > ay * 2) dy = 0; else if (ay > ax * 2) dx = 0; else { const m = Math.max(ax, ay); dx = Math.sign(dx) * m; dy = Math.sign(dy) * m; }
    return [Math.min(P.size - 1, Math.max(0, a[0] + dx)), Math.min(P.size - 1, Math.max(0, a[1] + dy))];
  };
  let start = null, end = null;
  const setLine = (l, a, b) => { l.setAttribute("x1", a[0] + .5); l.setAttribute("y1", a[1] + .5); l.setAttribute("x2", b[0] + .5); l.setAttribute("y2", b[1] + .5); };
  ws.addEventListener("pointerdown", e => { start = end = cellOf(e); ws.setPointerCapture(e.pointerId); setLine(live, start, end); });
  ws.addEventListener("pointermove", e => { if (!start) return; end = snap(start, cellOf(e)); setLine(live, start, end); });
  ws.addEventListener("pointerup", () => {
    if (!start) return;
    const hit = P.placed.find(p => !found.has(p.w) && ((p.x0 === start[0] && p.y0 === start[1] && p.x1 === end[0] && p.y1 === end[1]) || (p.x1 === start[0] && p.y1 === start[1] && p.x0 === end[0] && p.y0 === end[1])));
    if (hit) {
      found.add(hit.w);
      const l = document.createElementNS("http://www.w3.org/2000/svg", "line");
      l.setAttribute("stroke", "rgba(212,255,42,.45)"); l.setAttribute("stroke-width", ".72"); setLine(l, [hit.x0, hit.y0], [hit.x1, hit.y1]);
      svg.prepend(l); list();
      if (found.size === P.placed.length) { T.stop(); winCard(wrap, "Eagle eyes.", `All ${found.size} words in ${fmt(T.secs)}.`, "word_search", () => load(Date.now())); }
    }
    start = null; live.removeAttribute("x1"); live.setAttribute("x2", -1); live.setAttribute("x1", -1);
  });
  root.querySelector("#w-new").onclick = () => load(Date.now());
  root.querySelector("#w-daily").onclick = () => load(dailySeed(3));
  seg(root.querySelector("#w-lvl"), ["easy", "medium", "hard"], level, v => { level = v; load(dailySeed(3)); });
  load(dailySeed(3));
  return () => T.stop();
}

// ================================================================= CROSSWORD (fill-in)
const CW_WORDS = ("PENCIL PUZZLE SILENCE PATIENCE BRAIN FOCUS THINK QUIET OFFLINE MANGO MONSOON CHAI SAMOSA CRICKET WICKET " +
  "PLANET COMET ORBIT ROCKET GALAXY TIGER PEACOCK LOTUS RIVER GANGA HIMALAYA DESERT OCEAN ISLAND TEMPLE BAZAAR RICKSHAW " +
  "TRAIN METRO SCOOTER KITE DIWALI HOLI RANGOLI DIYA SITAR TABLA RAGA MELODY GARDEN JASMINE MARIGOLD NEEM BANYAN " +
  "SPICE MASALA HALDI JEERA PICKLE PAPAD LASSI KULFI JALEBI LADOO BIRYANI DOSA IDLI PANEER ROTI THALI").split(" ");

function makeCW(seed, level) {
  const r = rng(seed), N = 17;
  const want = { easy: 7, medium: 10, hard: 13 }[level];
  for (let attempt = 0; attempt < 30; attempt++) {
    const words = shuffle(CW_WORDS.slice(), r).slice(0, want + 8).sort((a, b) => b.length - a.length);
    const g = Array.from({ length: N }, () => Array(N).fill(""));
    const placed = [];
    const at = (x, y) => (x < 0 || y < 0 || x >= N || y >= N) ? "" : g[y][x];
    const fits = (w, x, y, dx, dy) => {
      const ex = x + dx * (w.length - 1), ey = y + dy * (w.length - 1);
      if (x < 0 || y < 0 || ex >= N || ey >= N) return -1;
      if (at(x - dx, y - dy) || at(ex + dx, ey + dy)) return -1;
      let cross = 0;
      for (let i = 0; i < w.length; i++) {
        const cx = x + dx * i, cy = y + dy * i, c = g[cy][cx];
        if (c) { if (c !== w[i]) return -1; cross++; }
        else if (at(cx + dy, cy + dx) || at(cx - dy, cy - dx)) return -1;
      }
      return cross;
    };
    const place = (w, x, y, dx, dy) => { for (let i = 0; i < w.length; i++) g[y + dy * i][x + dx * i] = w[i]; placed.push({ w, x, y, dx, dy }); };
    const first = words[0]; place(first, Math.floor((N - first.length) / 2), N >> 1, 1, 0);
    for (const w of words.slice(1)) {
      if (placed.length >= want) break;
      const opts = [];
      for (const p of placed) for (let i = 0; i < p.w.length; i++) for (let j = 0; j < w.length; j++) {
        if (p.w[i] !== w[j]) continue;
        const dx = p.dy, dy = p.dx, cx = p.x + p.dx * i, cy = p.y + p.dy * i;
        const x = cx - dx * j, y = cy - dy * j;
        if (fits(w, x, y, dx, dy) > 0) opts.push([x, y, dx, dy]);
      }
      if (opts.length) place(w, ...opts[Math.floor(r() * opts.length)]);
    }
    if (placed.length < want) continue;
    // crop
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (g[y][x]) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    const cols = x1 - x0 + 1, rows = y1 - y0 + 1;
    const sol = []; for (let y = y0; y <= y1; y++) sol.push(g[y].slice(x0, x1 + 1));
    placed.forEach(p => { p.x -= x0; p.y -= y0; });
    const starter = placed.reduce((a, b) => (b.w.length > a.w.length ? b : a));
    return { cols, rows, sol, placed, starter };
  }
  return makeCW(seed + 7, level === "hard" ? "medium" : "easy");
}

export function crossword(root) {
  root.innerHTML = `<div class="board-wrap"><div class="cw" id="cw"></div></div>
  <div class="side">
    <div class="panel"><div class="stat-row"><span class="mono muted">Time</span><b id="c-time">00:00</b></div>
      <div class="stat-row" style="margin-top:6px"><span class="mono muted">Words placed</span><b id="c-done" style="font-size:18px">0</b></div></div>
    <div class="panel"><h4 class="mono muted">Word list · fit them all</h4><div class="wl" id="c-list"></div></div>
    <div class="panel"><h4 class="mono muted">Level</h4><div class="seg" id="c-lvl"></div></div>
    <div class="ctrls"><button class="btn btn-ghost btn-sm" id="c-check" style="flex:1">Check</button><button class="btn btn-ghost btn-sm" id="c-reveal" style="flex:1">Reveal a word</button></div>
    <div class="ctrls"><button class="btn btn-ghost btn-sm" id="c-daily" style="flex:1">Today's grid</button><button class="btn btn-ghost btn-sm" id="c-new" style="flex:1">New grid</button></div>
    <p class="mono muted" style="font-size:11px">No clues — just the words. The grey word is your starter. Tap a cell and type; tap again to switch direction.</p>
  </div>`;
  const box = root.querySelector("#cw"), wrap = root.querySelector(".board-wrap");
  const T = timer(root.querySelector("#c-time"));
  let level = "hard", P, inputs, dir = [1, 0], solved = false;

  function load(seed) {
    hideWin(wrap); P = makeCW(seed, level); solved = false;
    box.style.gridTemplateColumns = `repeat(${P.cols}, 1fr)`;
    box.style.width = `min(100%, ${Math.min(600, P.cols * 44)}px)`;
    inputs = [];
    let html = "";
    for (let y = 0; y < P.rows; y++) for (let x = 0; x < P.cols; x++)
      html += P.sol[y][x] ? `<div><input maxlength="1" data-x="${x}" data-y="${y}" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Row ${y + 1} column ${x + 1}"></div>` : `<div></div>`;
    box.innerHTML = html;
    box.querySelectorAll("input").forEach(i => inputs[+i.dataset.y * P.cols + +i.dataset.x] = i);
    const s = P.starter;
    for (let i = 0; i < s.w.length; i++) { const el = cell(s.x + s.dx * i, s.y + s.dy * i); el.value = s.w[i]; el.readOnly = true; el.classList.add("given"); }
    const byLen = {}; P.placed.forEach(p => (byLen[p.w.length] ||= []).push(p.w));
    root.querySelector("#c-list").innerHTML = Object.keys(byLen).sort((a, b) => a - b).map(l => `<div><b>${l}</b>${byLen[l].sort().join(" · ")}</div>`).join("");
    progress(); T.start();
  }
  const cell = (x, y) => (x < 0 || y < 0 || x >= P.cols || y >= P.rows) ? null : inputs[y * P.cols + x] || null;
  function progress() {
    const ok = P.placed.filter(p => [...p.w].every((ch, i) => cell(p.x + p.dx * i, p.y + p.dy * i).value.toUpperCase() === ch)).length;
    root.querySelector("#c-done").textContent = `${ok}/${P.placed.length}`;
    if (ok === P.placed.length && !solved) { solved = true; T.stop(); winCard(wrap, "Every letter agrees.", `Grid filled in ${fmt(T.secs)}.`, "crossword", () => load(Date.now())); }
  }
  function highlight(el) {
    inputs.forEach(i => i && i.classList.remove("inword"));
    let x = +el.dataset.x, y = +el.dataset.y;
    if (!cell(x + dir[0], y + dir[1]) && !cell(x - dir[0], y - dir[1])) dir = [dir[1], dir[0]];
    while (cell(x - dir[0], y - dir[1])) { x -= dir[0]; y -= dir[1]; }
    for (let c; (c = cell(x, y)); x += dir[0], y += dir[1]) c.classList.add("inword");
  }
  box.addEventListener("focusin", e => { if (e.target.tagName === "INPUT") highlight(e.target); });
  box.addEventListener("mousedown", e => { if (e.target === document.activeElement && e.target.tagName === "INPUT") { dir = [dir[1], dir[0]]; highlight(e.target); } });
  box.addEventListener("input", e => {
    const el = e.target; el.value = el.value.slice(-1).toUpperCase().replace(/[^A-Z]/g, ""); el.classList.remove("bad");
    if (el.value) { let x = +el.dataset.x + dir[0], y = +el.dataset.y + dir[1], n;
      while ((n = cell(x, y)) && n.readOnly) { x += dir[0]; y += dir[1]; }
      n?.focus(); }
    progress();
  });
  box.addEventListener("keydown", e => {
    const el = e.target; if (el.tagName !== "INPUT") return;
    const x = +el.dataset.x, y = +el.dataset.y;
    const mv = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key];
    if (mv) { e.preventDefault(); dir = [Math.abs(mv[0]), Math.abs(mv[1])]; let nx = x + mv[0], ny = y + mv[1]; cell(nx, ny)?.focus(); highlight(document.activeElement); }
    if (e.key === "Backspace" && !el.value) { e.preventDefault(); const p = cell(x - dir[0], y - dir[1]); if (p) { if (!p.readOnly) p.value = ""; p.focus(); progress(); } }
  });
  root.querySelector("#c-check").onclick = () => P.placed.forEach(p => [...p.w].forEach((ch, i) => { const c = cell(p.x + p.dx * i, p.y + p.dy * i); if (c.value && c.value !== ch) c.classList.add("bad"); }));
  root.querySelector("#c-reveal").onclick = () => {
    const p = P.placed.find(p => ![...p.w].every((ch, i) => cell(p.x + p.dx * i, p.y + p.dy * i).value === ch)); if (!p) return;
    [...p.w].forEach((ch, i) => { const c = cell(p.x + p.dx * i, p.y + p.dy * i); c.value = ch; c.classList.remove("bad"); }); progress();
  };
  root.querySelector("#c-new").onclick = () => load(Date.now());
  root.querySelector("#c-daily").onclick = () => load(dailySeed(4));
  seg(root.querySelector("#c-lvl"), ["easy", "medium", "hard"], level, v => { level = v; load(dailySeed(4)); });
  load(dailySeed(4));
  return () => T.stop();
}
