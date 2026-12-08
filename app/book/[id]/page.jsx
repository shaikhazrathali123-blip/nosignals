import Link from "next/link";
import { notFound } from "next/navigation";
import { SHOP, SHOWN_BOOKS, money, volumeOf, notifyLink } from "@/lib/data";
import ProductCard, { Fan } from "@/components/ProductCard";
import { BookViewer, BuyBox } from "@/components/BookBits";

const PLAY_NAME = { sudoku: "Sudoku", maze: "Maze", wordsearch: "Word Search", crossword: "Crossword" };

export function generateStaticParams() {
  return SHOWN_BOOKS.map(b => ({ id: b.id }));   // volumes switched "off" get no pages
}
export const dynamicParams = false;

export async function generateMetadata({ params }) {
  const { id } = await params;
  const b = SHOWN_BOOKS.find(x => x.id === id);
  if (!b) return {};
  const v = volumeOf(b);
  return {
    title: `No Signals. ${b.name} ${v.label} — ${v.status === "live" ? money(b.price) : "coming soon"} · pocket puzzle book`,
    description: `${b.hook} ${b.blurb.split(". ")[0]}. 30-day challenge, 25 puzzles, 5 writing days. ${money(b.price)}, or all 5 books for ${money(v.bundle.price)}.`,
    openGraph: { images: [b.cover] },
    ...(v.status === "live" ? {} : { robots: { index: false } }),
  };
}

function Level({ l }) {
  const n = { Easy: 1, Medium: 2, Hard: 3 }[l] || 2;
  return <span className="lvl">{[1, 2, 3].map(i => <i key={i} className={i <= n ? "on" : ""} />)}</span>;
}

export default async function BookPage({ params }) {
  const { id } = await params;
  const b = SHOWN_BOOKS.find(x => x.id === id);
  if (!b) notFound();
  const v = volumeOf(b), live = v.status === "live";
  const perBook = money(Math.round(v.bundle.price / v.books.length));

  return (
    <main className="pdp">
      <div className="wrap">
        <div className="pdp-grid">
          <BookViewer cover={b.cover} name={b.name} vol={b.vol} />

          <div>
            <div className="crumbs mono"><Link href="/">Home</Link> / <Link href={live ? "/#books" : `/#vol-${v.n}`}>{v.label}</Link> / {b.name}</div>
            <span className="mono acc">{v.label}{live ? "" : " · Coming soon"}</span>
            <h1>{b.name}</h1>
            <p className="hook">{b.hook}</p>
            <p className="blurb">{b.blurb}</p>

            <BuyBox book={b} playName={PLAY_NAME[b.play]} />

            <table className="specs" style={{ marginTop: 40 }}><tbody>
              <tr><td>Inside</td><td>{b.puzzles} puzzles · {b.writing} writing days · answers at the back</td></tr>
              <tr><td>Difficulty</td><td>{b.levels.map(([n, l]) => <div key={n}>{b.levels.length > 1 ? `${n} — ` : ""}{l}<Level l={l} /></div>)}</td></tr>
              <tr><td>Size</td><td>A6 pocket · {b.pages} pages</td></tr>
              <tr><td>Shipping</td><td>Free on {money(SHOP.freeShippingFrom)}+ · else {money(SHOP.shippingFee)}</td></tr>
            </tbody></table>
          </div>
        </div>

        <section className="sec" style={{ paddingBottom: 0 }}>
          <div className="bundle reveal">
            <div className="bundle-copy">
              <span className="mono acc">The Full Set · {v.label}</span>
              <h2>All five books.</h2>
              <div className="bundle-price"><span className="big">{money(v.bundle.price)}</span><s>{money(v.bundle.compareAt)}</s></div>
              <p className="muted" style={{ marginBottom: 28 }}>{perBook} a book · free shipping · save {money(v.bundle.compareAt - v.bundle.price)}</p>
              {live ? <button className="btn btn-acc" data-add={v.bundle.id}>Add the Full Set <span className="arr">→</span></button>
                : <a className="btn btn-acc" href={notifyLink(v)} target="_blank" rel="noopener noreferrer">Notify me when it launches <span className="arr">→</span></a>}
            </div>
            <Fan books={v.books} frontId={b.id} />
          </div>
        </section>

        <section className="sec">
          <div className="sec-head"><h2 className="h2 reveal">More in {v.label}</h2></div>
          <div className="others">{v.books.filter(x => x.id !== b.id).map((x, i) => <ProductCard key={x.id} p={x} i={i} />)}</div>
        </section>

      </div>
    </main>
  );
}
