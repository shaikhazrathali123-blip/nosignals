import Link from "next/link";
import { money, isBuyable } from "@/lib/data";

export default function ProductCard({ p, i = 0 }) {
  return (
    <article className={`card reveal d${i % 4}`}>
      <Link className="card-img" href={`/book/${p.id}`}>
        <img src={p.thumb} alt={`No Signals. ${p.name} book cover`} loading="lazy" />
      </Link>
      <div className="card-body">
        <h3><Link href={`/book/${p.id}`}>{p.name}</Link></h3>
        <span className="type">{p.type}</span>
        <div className="card-foot">
          <span className="p">{money(p.price)}</span>
          {isBuyable(p.id)
            ? <button className="add-btn" data-add={p.id} data-open="0" aria-label={`Add ${p.name} to bag`}>+</button>
            : <span className="soon-label mono">Soon</span>}
        </div>
      </div>
    </article>
  );
}

export function Fan({ books, frontId }) {
  // fanned covers; the front book sits in the middle
  const order = frontId ? [...books.filter(b => b.id !== frontId), books.find(b => b.id === frontId)] : books;
  const slots = [0, 1, 3, 4, 2];
  return (
    <div className="fan">
      {order.map((b, k) => {
        const i = frontId ? slots[k] : k;
        return <img key={b.id} src={b.thumb} alt="" loading="lazy"
          style={{ "--i": i, "--a": Math.abs(i - 2), zIndex: i === 2 ? 6 : 5 - Math.abs(i - 2) }} />;
      })}
    </div>
  );
}
