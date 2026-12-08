// One block per volume on the home page:
//   live volume -> its shelf of books + its Full Set offer
//   soon volume -> a small "Coming soon" teaser (no buying) with a WhatsApp notify button
import Link from "next/link";
import { money, notifyLink, LIVE_VOLUMES } from "@/lib/data";
import ProductCard, { Fan } from "./ProductCard";

export function LiveVolume({ v }) {
  const first = v.n === LIVE_VOLUMES[0]?.n;
  const many = LIVE_VOLUMES.length > 1;
  const per = money(Math.round(v.bundle.price / v.books.length));
  return (
    <>
      <section className="sec" id={first ? "books" : `vol-${v.n}`} style={{ paddingTop: first ? 0 : undefined }}>
        <div className="wrap">
          <div className="sec-head">
            <h2 className="h2 reveal">{first ? "The books" : `${v.title}`}</h2>
            <p className="muted reveal d1">{first
              ? "Pocket size (A6), 40 pages, made for adults. Each one is a 30-day challenge."
              : "Same five books, all-new puzzles."}</p>
          </div>
          <div className="shelf">{v.books.map((b, i) => <ProductCard key={b.id} p={b} i={i} />)}</div>
        </div>
      </section>

      <section className="sec" id={first ? "bundle" : `bundle-v${v.n}`} style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="bundle reveal">
            <div className="bundle-copy">
              <span className="mono acc">The Full Set{many ? ` · ${v.label}` : ""}</span>
              <h2>All five books.</h2>
              <div className="bundle-price"><span className="big">{money(v.bundle.price)}</span><s>{money(v.bundle.compareAt)}</s></div>
              <p className="muted" style={{ marginBottom: 28 }}>{per} a book · free shipping · save {money(v.bundle.compareAt - v.bundle.price)}</p>
              <button className="btn btn-acc" data-add={v.bundle.id}>Add the Full Set <span className="arr">→</span></button>
            </div>
            <Fan books={v.books} frontId={v.books[0].id} />
          </div>
        </div>
      </section>
    </>
  );
}

export function ComingSoon({ v }) {
  return (
    <section className="sec" id={`vol-${v.n}`} style={{ paddingTop: 0 }}>
      <div className="wrap">
        <div className="soon-row reveal">
          <div className="soon-covers" aria-hidden="true">
            {v.books.slice(0, 3).map(b => <img key={b.id} src={b.thumb} alt="" loading="lazy" />)}
          </div>
          <div>
            <span className="mono acc">Coming soon</span>
            <h3>{v.title} is almost here.</h3>
            <p className="muted">Five new books, {v.books.length * v.books[0].puzzles} new puzzles.</p>
          </div>
          <div className="soon-cta">
            <a className="btn btn-acc btn-sm" href={notifyLink(v)} target="_blank" rel="noopener noreferrer">Notify me</a>
            <Link className="btn btn-ghost btn-sm" href={`/book/${v.books[0].id}`}>Preview</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
