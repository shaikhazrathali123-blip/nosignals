import Link from "next/link";
import { BOOKS, DEAL, money } from "@/lib/data";
import Games from "@/components/Games";
import { Fan } from "@/components/ProductCard";

export const metadata = {
  title: "Play free — No Signals.",
  description: "Free online sudoku, maze, word search and crossword from No Signals. New puzzle every day. No sign-up, no ads.",
};

export default function Play() {
  return (
    <main className="wrap">
      <div className="play-head">
        <span className="kicker mono">// Free forever · new puzzle daily</span>
        <h1 className="h2">Play free.<br /><span className="muted">Then put it down.</span></h1>
      </div>
      <Games />
      <section className="sec">
        <div className="bundle reveal" style={{ minHeight: 420 }}>
          <div className="bundle-copy">
            <span className="kicker mono">// Take it offline</span>
            <h2 style={{ fontSize: "clamp(36px,5vw,64px)" }}>Screens off.<br /><span className="acc">Pencil on.</span></h2>
            <p className="muted" style={{ margin: "16px 0 26px" }}>Same puzzles, on paper, in your pocket. 25 per book, harder than the ones here. {money(DEAL.single)} a book or all 5 for {money(DEAL.bundle)}.</p>
            <div className="hero-cta" style={{ marginTop: 0 }}>
              <button className="btn btn-acc" data-add="bundle">Full Set · {money(DEAL.bundle)} <span className="arr">→</span></button>
              <Link className="btn btn-ghost" href="/#books">See the books</Link>
            </div>
          </div>
          <Fan books={BOOKS} />
        </div>
      </section>
    </main>
  );
}
