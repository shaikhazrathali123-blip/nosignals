"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "./CartProvider";
import { VOLUMES, LIVE_VOLUMES } from "@/lib/data";

export default function Nav() {
  const { count, bump, openBag } = useCart();
  const path = usePathname();
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const on = () => setSolid(scrollY > 30);
    on(); addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);
  return (
    <header className={`nav ${solid ? "solid" : ""}`}>
      <Link className="logo" href="/" aria-label="No Signals home">
        <span className="bars" aria-hidden="true"><i /><i /><i /><i /></span>No Signals.
      </Link>
      <nav className="nav-links">
        <Link href="/#books">Books</Link>
        {VOLUMES.filter(v => v.n !== LIVE_VOLUMES[0]?.n).map(v => (
          <Link key={v.n} href={`/#vol-${v.n}`}>{v.label}{v.status === "soon" ? <sup className="acc" style={{ marginLeft: 4, fontSize: 9 }}>SOON</sup> : null}</Link>
        ))}
        <Link href="/play" className={path === "/play" ? "on" : ""}>Play free</Link>
      </nav>
      <button className="bag-btn" aria-label="Open bag" onClick={() => openBag()}>
        Bag <span key={bump} className={`bag-count ${bump ? "bump" : ""}`}>{count}</span>
      </button>
    </header>
  );
}
