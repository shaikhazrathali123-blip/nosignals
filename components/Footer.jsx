import Link from "next/link";
import { VOLUMES, SHOP } from "@/lib/data";

export default function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="foot">
          <div style={{ maxWidth: 340 }}>
            <div className="logo" style={{ color: "var(--ink)", marginBottom: 12 }}>No Signals.</div>
            <p>Pocket puzzle books for a mind without a screen. Made in India. Solved anywhere.</p>
          </div>
          <div className="foot-links">
            {VOLUMES.map(v => (
              <div key={v.n}><span className="mono" style={{ color: "var(--ink)" }}>Books · {v.label}{v.status === "soon" ? " (soon)" : ""}</span>
                {v.books.map(b => <Link key={b.id} href={`/book/${b.id}`}>{b.name}</Link>)}</div>
            ))}
            <div><span className="mono" style={{ color: "var(--ink)" }}>Play free</span>
              <Link href="/play#sudoku">Sudoku</Link><Link href="/play#maze">Maze</Link>
              <Link href="/play#wordsearch">Word Search</Link><Link href="/play#crossword">Crossword</Link></div>
            {SHOP.instagram && <div><span className="mono" style={{ color: "var(--ink)" }}>Say hi</span>
              <a href={`https://instagram.com/${SHOP.instagram}`} target="_blank" rel="noopener noreferrer">@{SHOP.instagram}</a></div>}
          </div>
        </div>
        <div className="row mono" style={{ fontSize: 10, marginTop: 36, flexWrap: "wrap", gap: 8 }}>
          <span>© {new Date().getFullYear()} No Signals. · Vol. 01</span><span>No phone · No AI · Just think</span>
        </div>
      </div>
    </footer>
  );
}
