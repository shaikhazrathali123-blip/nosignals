// =====================================================================
//  NO SIGNALS. — shop settings and product data
//  Edit the SHOP block before you go live.
// =====================================================================
export const SHOP = {
  currency: "₹",
  // WhatsApp number that receives orders: country code + number, digits only (e.g. "919876543210")
  whatsapp: "918520800787",
  // UPI ID shown at checkout (leave "" to hide)
  upi: "yourname@upi",
  // Instagram handle without @ (leave "" to hide)
  instagram: "nosignals.book",
  // shipping: orders below freeShippingFrom pay shippingFee; at or above it, shipping is free
  shippingFee: 100,
  freeShippingFrom: 500,
  shippingNote: "Delivery time is confirmed on WhatsApp before you pay.",
};

// =====================================================================
//  LAUNCH SWITCHES — one line per volume
//    "live" = on sale (shown, can be bought)
//    "soon" = teaser only (shown as Coming soon, cannot be bought)
//    "off"  = hidden everywhere (no pages)
//  On Vercel you can also override without editing code:
//    Settings → Environment Variables → NEXT_PUBLIC_VOL2 = live | soon | off, then redeploy.
// =====================================================================
const env = { 1: process.env.NEXT_PUBLIC_VOL1, 2: process.env.NEXT_PUBLIC_VOL2 };
export const VOLUME_STATUS = {
  1: env[1] || "live",
  2: env[2] || "soon",
};

export const shippingFor = subtotal => (subtotal > 0 && subtotal < SHOP.freeShippingFrom ? SHOP.shippingFee : 0);

const COMMON = {
  price: 150,
  pages: 40,
  size: "A6 pocket · 105 × 148 mm",
  binding: "Folded & saddle-stitched",
  print: "Black & white, pencil friendly",
  days: 30,
  puzzles: 25,
  writing: 5,
};

export const BOOKS = [
  {
    id: "mix", code: "NS-01-MIX", name: "The Mix", type: "Sudoku · Maze · Word Search · Crossword",
    cover: "/covers/mix.png", thumb: "/covers/mix_sm.jpg", accent: "Perspective tunnel",
    hook: "Four kinds of thinking. One pocket. Thirty days.",
    blurb: "The flagship. A different puzzle every day — sudoku, maze, word search, crossword, on rotation — so your brain never settles into autopilot. Day 6, 12, 18, 24 and 30 are writing days: one funny or thoughtful prompt, a pencil, and you.",
    levels: [["Sudoku", "Medium"], ["Maze", "Hard"], ["Word Search", "Hard"], ["Crossword", "Hard"]],
    trains: ["Logic", "Spatial sense", "Pattern spotting", "Vocabulary"],
    best: "You get bored doing the same thing twice.",
    play: "sudoku", badge: "Flagship",
  },
  {
    id: "sudoku", code: "NS-01-SDK", name: "Sudoku", type: "Number logic",
    cover: "/covers/sudoku.png", thumb: "/covers/sudoku_sm.jpg", accent: "Swelling digits",
    hook: "Nine numbers. Zero notifications.",
    blurb: "25 hand-checked medium sudokus, each with exactly one solution. No guessing needed — just clean logic, one cell at a time. The kind of focus that makes 20 minutes feel like 5.",
    levels: [["Sudoku", "Medium"]],
    trains: ["Deduction", "Working memory", "Patience"],
    best: "You like the click of a number falling into place.",
    play: "sudoku",
  },
  {
    id: "maze", code: "NS-01-MZE", name: "Maze", type: "Spatial pathfinding",
    cover: "/covers/maze.png", thumb: "/covers/maze_sm.jpg", accent: "Concentric rings",
    hook: "One way in. One way out. No GPS.",
    blurb: "25 hard mazes built for adults — long corridors, cruel dead ends, one true path. Trace it with a pencil, back up, try again. It is the most satisfying way to get lost.",
    levels: [["Maze", "Hard"]],
    trains: ["Planning ahead", "Spatial sense", "Calm under pressure"],
    best: "You'd rather find the way than be told it.",
    play: "maze",
  },
  {
    id: "word_search", code: "NS-01-WSR", name: "Word Search", type: "Pattern spotting",
    cover: "/covers/word_search.png", thumb: "/covers/word_search_sm.jpg", accent: "Hidden letters",
    hook: "The words are there. Are you looking?",
    blurb: "25 hard word searches — words run forwards, backwards and diagonally across dense grids. Themes from mango season to monsoon to cricket. Slow scanning, sudden wins.",
    levels: [["Word Search", "Hard"]],
    trains: ["Visual scanning", "Focus", "Vocabulary"],
    best: "You want something calm for the bus or the queue.",
    play: "wordsearch",
  },
  {
    id: "crossword", code: "NS-01-CRW", name: "Crossword", type: "Word fitting",
    cover: "/covers/crossword.png", thumb: "/covers/crossword_sm.jpg", accent: "Word boxes",
    hook: "Every letter has to agree with its neighbour.",
    blurb: "25 hard fill-in crosswords. You get the word list, grouped by length; the grid is empty except for one starter word. Fit every word so all crossings match. Pure reasoning, no trivia.",
    levels: [["Crossword", "Hard"]],
    trains: ["Reasoning", "Trial & error", "Word sense"],
    best: "You like puzzles that fight back a little.",
    play: "crossword",
  },
].map(b => ({ ...COMMON, vol: 1, ...b }));

export const BUNDLE = {
  id: "bundle", vol: 1, code: "NS-01-SET", name: "The Full Set", type: "All 5 books · Volume 01",
  price: 500, compareAt: BOOKS.reduce((s, b) => s + b.price, 0),
  thumb: "/covers/mix_sm.jpg",
};

// ---------------------------------------------------------------- Volume 02
// Same five books, all-new puzzles. Ids start with "v2-" (page: /book/v2-sudoku).
export const BOOKS_V2 = BOOKS.map(b => ({
  ...b,
  vol: 2,
  id: `v2-${b.id}`,
  code: b.code.replace("NS-01", "NS-02"),
  cover: b.cover.replace("/covers/", "/covers/v2/"),
  thumb: b.thumb.replace("/covers/", "/covers/v2/"),
  badge: b.id === "mix" ? "New" : undefined,
  blurb: b.blurb.replace(/^The flagship\. /, "The flagship, round two. ") + " Volume 02 has 25 all-new puzzles, different from Volume 01.",
}));

export const BUNDLE_V2 = {
  id: "v2-bundle", vol: 2, code: "NS-02-SET", name: "The Full Set · Vol. 02", type: "All 5 books · Volume 02",
  price: 500, compareAt: BOOKS_V2.reduce((s, b) => s + b.price, 0),
  thumb: "/covers/v2/mix_sm.jpg",
};

const ALL_VOLUMES = [
  { n: 1, label: "Vol. 01", title: "Volume 01", books: BOOKS, bundle: BUNDLE },
  { n: 2, label: "Vol. 02", title: "Volume 02", books: BOOKS_V2, bundle: BUNDLE_V2 },
].map(v => ({ ...v, status: VOLUME_STATUS[v.n] || "off" }));

export const VOLUMES = ALL_VOLUMES.filter(v => v.status !== "off");          // shown on the site
export const LIVE_VOLUMES = ALL_VOLUMES.filter(v => v.status === "live");    // can be bought
export const SOON_VOLUMES = ALL_VOLUMES.filter(v => v.status === "soon");    // teasers
export const volumeOf = p => ALL_VOLUMES.find(v => v.n === p.vol);
export const isBuyable = id => !!PRODUCTS[id] && VOLUME_STATUS[PRODUCTS[id].vol] === "live";
export const SHOWN_BOOKS = VOLUMES.flatMap(v => v.books);
export const LIVE_BOOKS = LIVE_VOLUMES.flatMap(v => v.books);

// handy numbers for marketing copy, all derived from the prices above
export const DEAL = {
  single: COMMON.price,
  bundle: BUNDLE.price,
  compareAt: BUNDLE.compareAt,
  save: BUNDLE.compareAt - BUNDLE.price,
  perBook: Math.round(BUNDLE.price / BOOKS.length),
  puzzles: BOOKS.length * COMMON.puzzles,
  liveBooks: LIVE_BOOKS.length,
  livePuzzles: LIVE_BOOKS.length * COMMON.puzzles,
  shipping: SHOP.shippingFee,
  freeFrom: SHOP.freeShippingFrom,
};

export const PRODUCTS = Object.fromEntries(ALL_VOLUMES.flatMap(v => [...v.books, v.bundle]).map(p => [p.id, p]));

export const INSIDE = [
  ["01", "Cover", "Op-art cover that looks like the puzzle inside."],
  ["02", "The deal", "No phone. No search. No AI. Just you and a pencil."],
  ["03", "30-day tracker", "Tick off each day. Watch the streak grow."],
  ["04", "25 puzzles", "One per day, every page footer has a small push."],
  ["05", "5 writing days", "Days 6 · 12 · 18 · 24 · 30 — funny and deep prompts."],
  ["06", "Answer pages", "At the back, so you don't peek by accident."],
  ["07", "Notes & finish line", "Day 30: write down how it felt."],
];

export const FAQ = [
  ["How big is the book?", "A6 — 105 × 148 mm. It genuinely fits a back pocket, a jacket pocket, or the smallest bag you own."],
  ["Is it hard?", "It's made for adults. Sudoku is medium; mazes, word searches and crosswords are hard. Stuck is part of the point — answers are at the back."],
  [`Why only ₹${BUNDLE.price} for all five?`, "Because we'd rather you build the habit than pick one and stop. Five books = five months of daily puzzles if you do one book a month."],
  ["Are the online games really free?", "Yes. Play sudoku, maze, word search and crossword here as much as you like — no sign-up, no ads. The book is for when you want to put the phone away."],
  ["How much is shipping?", `Orders of ₹${SHOP.freeShippingFrom} or more ship free — so the Full Set always ships free. Smaller orders pay ₹${SHOP.shippingFee} shipping.`],
  ["How do I pay and get it?", "Add books to your bag and tap Order on WhatsApp. We confirm your address and delivery, then you pay by UPI."],
  ["Is this a good gift?", "It's a cheap, thoughtful, phone-free gift. The full set is a great one for the friend who says they're 'just checking one thing'."],
];

export const money = n => SHOP.currency + n.toLocaleString("en-IN");

// WhatsApp link a visitor can tap to ask to be told when a volume launches
export const notifyLink = v =>
  `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(`Hi! Please tell me when No Signals. ${v.label} launches.`)}`;
