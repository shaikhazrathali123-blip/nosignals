import Link from "next/link";
import { FAQ, DEAL, money, LIVE_VOLUMES, SOON_VOLUMES } from "@/lib/data";
import { LiveVolume, ComingSoon } from "@/components/Volumes";
import { HeroCanvas } from "@/components/HomeBits";

const STEPS = [
  ["01", "One puzzle a day", "Sudoku, maze, word search or crossword. 25 puzzles over 30 days."],
  ["02", "Write every sixth day", "Five short prompts — some funny, some deep. Just a pencil and you."],
  ["03", "Answers at the back", "Stuck is part of it. Check only when you're really done."],
];

// keep the home FAQ short; the questions people ask most
const HOME_FAQ = FAQ.filter(([q]) => /big|hard|shipping|pay/i.test(q));

export default function Home() {
  return (
    <main>
      {/* ============ HERO ============ */}
      <section className="hero">
        <HeroCanvas />
        <div className="wrap hero-inner">
          <span className="eyebrow mono">Pocket puzzle books</span>
          <h1>No Signals.</h1>
          <p className="hero-sub">Thirty days of puzzles for your pocket. No phone, no AI — just you and a pencil.</p>
          <div className="hero-cta">
            <a className="btn btn-acc" href="#books">Shop the books <span className="arr">→</span></a>
            <Link className="btn btn-ghost" href="/play">Play free</Link>
          </div>
          <p className="hero-note mono">{money(DEAL.single)} a book · all 5 for {money(DEAL.bundle)} · free shipping on {money(DEAL.freeFrom)}+</p>
        </div>
      </section>

      {/* ============ IDEA ============ */}
      <section className="sec">
        <div className="wrap narrow">
          <p className="lead reveal">
            Reels end before you get bored. These puzzles don&apos;t. One hard page a day, no feed, no notifications —
            <span className="acc"> the slow, satisfying kind of focus.</span>
          </p>
        </div>
      </section>

      {/* ============ BOOKS + FULL SET (one block per live volume) ============ */}
      {LIVE_VOLUMES.map(v => <LiveVolume key={v.n} v={v} />)}

      {/* ============ COMING SOON (volumes switched to "soon" in lib/data.js) ============ */}
      {SOON_VOLUMES.map(v => <ComingSoon key={v.n} v={v} />)}

      {/* ============ HOW IT WORKS ============ */}
      <section className="sec" id="challenge">
        <div className="wrap">
          <h2 className="h2 reveal" style={{ marginBottom: 40 }}>How it works</h2>
          <div className="steps">
            {STEPS.map(([n, h, p], i) => (
              <div key={n} className={`reveal d${i}`}><span className="mono acc">{n}</span><h3>{h}</h3><p className="muted">{p}</p></div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ PLAY FREE ============ */}
      <section className="sec" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <Link href="/play" className="play-banner reveal">
            <div>
              <span className="mono acc">Free online</span>
              <h2>Try a puzzle first.</h2>
              <p className="muted">Sudoku, maze, word search and crossword. New one every day, no sign-up.</p>
            </div>
            <span className="circle" aria-hidden="true">→</span>
          </Link>
        </div>
      </section>

      {/* ============ FAQ ============ */}
      <section className="sec" style={{ paddingTop: 0 }}>
        <div className="wrap narrow">
          <h2 className="h2 reveal" style={{ marginBottom: 24 }}>Questions</h2>
          {HOME_FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        </div>
      </section>
    </main>
  );
}
