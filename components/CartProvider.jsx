"use client";
// Bag state, the slide-in bag drawer, checkout over WhatsApp, and toasts.
// Any element with data-add="<product id>" adds that product when clicked
// (data-open="0" adds quietly with a toast instead of opening the bag).
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { SHOP, PRODUCTS, LIVE_VOLUMES, money, shippingFor, isBuyable, volumeOf } from "@/lib/data";

const Ctx = createContext(null);
export const useCart = () => useContext(Ctx);

const KEY = "ns-bag";
const load = () => {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "{}");
    return Object.fromEntries(Object.entries(raw).filter(([k, q]) => isBuyable(k) && q > 0));
  } catch { return {}; }
};

export default function CartProvider({ children }) {
  const [bag, setBag] = useState({});
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState("bag");
  const [toast, setToast] = useState(null);
  const [bump, setBump] = useState(0);
  const ready = useRef(false);
  const toastT = useRef();

  useEffect(() => { setBag(load()); ready.current = true; }, []);
  useEffect(() => { if (ready.current) try { localStorage.setItem(KEY, JSON.stringify(bag)); } catch {} }, [bag]);

  const say = useCallback(msg => {
    setToast(msg); clearTimeout(toastT.current);
    toastT.current = setTimeout(() => setToast(null), 2600);
  }, []);

  const openBag = useCallback((s = "bag") => { setStep(s); setOpen(true); }, []);

  const add = useCallback((id, { open: show = true } = {}) => {
    if (!isBuyable(id)) return;          // unknown, or its volume isn't live yet
    setBag(b => ({ ...b, [id]: (b[id] || 0) + 1 }));
    setBump(n => n + 1);
    if (show) openBag(); else say(`✓ ${PRODUCTS[id].name} added`);
  }, [openBag, say]);

  // delegated [data-add] buttons (also used by the games' win cards)
  useEffect(() => {
    const onClick = e => {
      const b = e.target.closest?.("[data-add]");
      if (!b) return;
      e.preventDefault();
      add(b.dataset.add, { open: b.dataset.open !== "0" });
    };
    const onKey = e => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("click", onClick);
    addEventListener("keydown", onKey);
    return () => { document.removeEventListener("click", onClick); removeEventListener("keydown", onKey); };
  }, [add]);

  const count = Object.values(bag).reduce((a, b) => a + b, 0);
  const subtotal = Object.entries(bag).reduce((s, [k, q]) => s + PRODUCTS[k].price * q, 0);
  const shipping = shippingFor(subtotal);
  const total = subtotal + shipping;

  const setQty = (k, q) => setBag(b => { const n = { ...b }; if (q <= 0) delete n[k]; else n[k] = q; return n; });
  // replace one volume's single books with that volume's Full Set
  const swapped = (b, v) => { const n = { ...b }; v.books.forEach(x => delete n[x.id]); n[v.bundle.id] = (n[v.bundle.id] || 0) + 1; return n; };
  const sub = b => Object.entries(b).reduce((s, [k, q]) => s + PRODUCTS[k].price * q, 0);
  const paid = b => sub(b) + shippingFor(sub(b));
  const swapToBundle = v => {
    setBag(b => swapped(b, v));
    say(`✓ Switched to the ${v.label} Full Set — all 5 books`);
  };

  function submit(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const lines = Object.entries(bag).map(([k, q]) => `• ${PRODUCTS[k].name} (${PRODUCTS[k].code}) × ${q} = ${money(PRODUCTS[k].price * q)}`);
    const msg = [`Hi! I'd like to order No Signals.`, ...lines, `Subtotal: ${money(subtotal)}`, `Shipping: ${shipping ? money(shipping) : "Free"}`, `Total: ${money(total)}`, ``,
      `Name: ${f.get("name")}`, `Phone: ${f.get("phone")}`, `Address: ${f.get("addr")}`, `PIN: ${f.get("pin")}`].join("\n");
    if (/X/.test(SHOP.whatsapp)) { say("Shop owner: set your WhatsApp number in lib/data.js"); return; }
    window.open(`https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  }

  // for each live volume with single books in the bag: what changes if they switch to its Full Set?
  // (compares whole-bag totals including shipping, so free shipping is counted)
  const many = LIVE_VOLUMES.length > 1;
  const upsells = LIVE_VOLUMES.filter(v => !bag[v.bundle.id] && v.books.some(b => bag[b.id])).map(v => {
    const after = swapped(bag, v);
    const diff = paid(after) - paid(bag);
    const freeShip = shipping > 0 && shippingFor(sub(after)) === 0 ? <> and <b>free shipping</b></> : null;
    const what = <b>all 5 {many ? `${v.label} ` : ""}books</b>;
    const text = diff > 0 ? <>Pay just <b>{money(diff)}</b> more and get {what}{freeShip}.</>
      : diff === 0 ? <>Same total — but you get {what}{freeShip}.</>
      : <>Switch to the {many ? `${v.label} ` : ""}Full Set: {what}{freeShip}, and you <b>save {money(-diff)}</b>.</>;
    return { v, text };
  });

  const items = Object.entries(bag);

  return (
    <Ctx.Provider value={{ bag, add, openBag, count, bump, say }}>
      {children}
      <div className={`scrim ${open ? "open" : ""}`} onClick={() => setOpen(false)} />
      <aside className={`drawer ${open ? "open" : ""}`} aria-label="Your bag" aria-hidden={!open}>
        <div className="drawer-head">
          <h3>{step === "bag" ? "Your bag" : "Checkout"}</h3>
          <button className="x" aria-label="Close" onClick={() => setOpen(false)}>✕</button>
        </div>
        <div className="drawer-body">
          {!items.length ? (
            <div className="empty"><div className="mono">Bag is empty</div><p>No signal here either.</p>
              <a className="btn btn-ghost btn-sm" href="/#books" onClick={() => setOpen(false)}>Browse the books</a></div>
          ) : step === "bag" ? (
            <>
              {items.map(([k, q]) => {
                const p = PRODUCTS[k];
                return (
                  <div className="line-item" key={k}>
                    <img src={p.thumb} alt="" />
                    <div>
                      <h4>{p.name}{many && p.id !== volumeOf(p).bundle.id ? ` · ${volumeOf(p).label}` : ""}</h4>
                      <div className="mono muted" style={{ fontSize: 10 }}>{p.type}</div>
                      <div className="qty">
                        <button aria-label="Less" onClick={() => setQty(k, q - 1)}>−</button><span>{q}</span>
                        <button aria-label="More" onClick={() => setQty(k, q + 1)}>+</button>
                      </div>
                      <button className="rm" onClick={() => setQty(k, 0)}>Remove</button>
                    </div>
                    <div>{money(p.price * q)}</div>
                  </div>
                );
              })}
              {upsells.map(({ v, text }) => (
                <div className="upsell" key={v.n}><span className="mono acc">Smart move</span><p>{text}</p>
                  <button className="btn btn-acc btn-sm" onClick={() => swapToBundle(v)}>Switch to {many ? `${v.label} ` : ""}Full Set · {money(v.bundle.price)}</button></div>
              ))}
            </>
          ) : (
            <form id="order" onSubmit={submit} style={{ display: "grid", gap: 14, padding: "12px 0" }}>
              <span className="mono acc">Delivery details</span>
              <label className="field"><span className="mono muted">Name</span><input name="name" required autoComplete="name" /></label>
              <label className="field"><span className="mono muted">Phone</span><input name="phone" required inputMode="tel" autoComplete="tel" /></label>
              <label className="field"><span className="mono muted">Address</span><textarea name="addr" rows={3} required autoComplete="street-address" /></label>
              <label className="field"><span className="mono muted">PIN code</span><input name="pin" required inputMode="numeric" maxLength={6} autoComplete="postal-code" /></label>
              {SHOP.upi && <p className="muted" style={{ fontSize: 13 }}>Pay by UPI to <b style={{ color: "var(--ink)" }}>{SHOP.upi}</b> after we confirm on WhatsApp.</p>}
            </form>
          )}
        </div>
        {!!items.length && (
          <div className="drawer-foot">
            <div className="row"><span className="muted">Subtotal</span><span>{money(subtotal)}</span></div>
            <div className="row"><span className="muted">Shipping</span>
              <span>{shipping ? money(shipping) : <b className="acc">Free</b>}</span></div>
            {shipping > 0 && <p className="mono acc" style={{ fontSize: 11 }}>Add {money(SHOP.freeShippingFrom - subtotal)} more for free shipping</p>}
            <div className="row"><span className="muted">Total</span><span className="total">{money(total)}</span></div>
            {step === "bag" ? (
              <>
                <p className="muted" style={{ fontSize: 13 }}>{SHOP.shippingNote}</p>
                <button className="btn btn-acc btn-block" onClick={() => setStep("details")}>Checkout <span className="arr">→</span></button>
              </>
            ) : (
              <>
                <button className="btn btn-acc btn-block" type="submit" form="order">Order on WhatsApp <span className="arr">→</span></button>
                <button className="btn btn-ghost btn-sm" onClick={() => setStep("bag")}>← Back to bag</button>
              </>
            )}
          </div>
        )}
      </aside>
      <div className={`toast ${toast ? "show" : ""}`} role="status">{toast}</div>
    </Ctx.Provider>
  );
}
