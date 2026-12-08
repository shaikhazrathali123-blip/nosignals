"use client";
import { useEffect, useRef, useState } from "react";
import { PRODUCTS, DEAL, money, volumeOf, notifyLink } from "@/lib/data";
import { useCart } from "./CartProvider";

export function BookViewer({ cover, name, vol }) {
  const ref = useRef(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let cleanup, dead = false;
    import("@/lib/three/book")
      .then(m => { if (!dead) cleanup = m.mountViewer(ref.current, cover, () => setReady(true), vol); })
      .catch(() => ref.current?.remove());
    return () => { dead = true; cleanup?.(); };
  }, [cover, vol]);
  return (
    <div className="viewer">
      {!ready && <div className="viewer-fallback"><img src={cover} alt={`No Signals. ${name} cover`} /></div>}
      <canvas ref={ref} className="book-canvas" aria-label={`3D view of the ${name} book. Drag to spin.`} />
      <span className="viewer-hint mono">Drag to spin ↻</span>
    </div>
  );
}

export function BuyBox({ book, playName }) {
  const { add } = useCart();
  const [choice, setChoice] = useState(book.id);
  const [stuck, setStuck] = useState(false);
  const btn = useRef(null);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setStuck(!e.isIntersecting));
    io.observe(btn.current);
    return () => io.disconnect();
  }, []);
  const v = volumeOf(book), bundle = v.bundle, live = v.status === "live";
  const p = PRODUCTS[choice];
  const opts = [
    { id: book.id, t: `${book.name} only`, s: `1 book · 25 puzzles · + ${money(DEAL.shipping)} shipping`, pr: money(book.price) },
    { id: bundle.id, t: <>{v.label} Full Set — all 5 books <span className="badge mono" style={{ position: "static", marginLeft: 6 }}>Save {money(bundle.compareAt - bundle.price)}</span></>,
      s: `Includes ${book.name} + 4 more · ${money(Math.round(bundle.price / v.books.length))} per book · free shipping`, pr: <>{money(bundle.price)}<s>{money(bundle.compareAt)}</s></> },
  ];
  return (
    <>
      <div>
        {opts.map(o => (
          <label key={o.id} className={`option ${choice === o.id ? "sel" : ""}`}>
            <input type="radio" name="opt" checked={choice === o.id} onChange={() => setChoice(o.id)} />
            <div><div className="t">{o.t}</div><div className="s">{o.s}</div></div>
            <div className="pr">{o.pr}</div>
          </label>
        ))}
      </div>
      {live ? (
        <button ref={btn} className="btn btn-acc btn-block" style={{ marginTop: 8 }} onClick={() => add(choice)}>
          Add to bag · {money(p.price)} <span className="arr">→</span>
        </button>
      ) : (
        <>
          <button ref={btn} className="btn btn-acc btn-block" style={{ marginTop: 8 }} disabled>{v.label} launches soon</button>
          <a className="btn btn-ink btn-block" style={{ marginTop: 10 }} href={notifyLink(v)} target="_blank" rel="noopener noreferrer">Notify me on WhatsApp <span className="arr">→</span></a>
        </>
      )}
      <a className="btn btn-ghost btn-block" style={{ marginTop: 10 }} href={`/play#${book.play}`}>Try a free {playName} first</a>
      <div className={`sticky-buy ${stuck ? "show" : ""}`}>
        <div><div style={{ fontWeight: 600 }}>{p.name}</div><div className="mono muted" style={{ fontSize: 11 }}>{money(p.price)}</div></div>
        {live ? <button className="btn btn-acc btn-sm" onClick={() => add(choice)}>Add to bag</button>
          : <a className="btn btn-acc btn-sm" href={notifyLink(v)} target="_blank" rel="noopener noreferrer">Notify me</a>}
      </div>
    </>
  );
}
