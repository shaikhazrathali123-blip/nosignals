"use client";
// Interactive bits of the landing page.
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

export function HeroCanvas() {
  const ref = useRef(null);
  const router = useRouter();
  useEffect(() => {
    let cleanup, dead = false;
    import("@/lib/three/hero")
      .then(m => { if (!dead) cleanup = m.mountHero(ref.current, { onPick: id => router.push(`/book/${id}`) }); })
      .catch(() => ref.current?.remove());
    return () => { dead = true; cleanup?.(); };
  }, [router]);
  return <canvas ref={ref} className="hero-canvas" aria-hidden="true" />;
}
