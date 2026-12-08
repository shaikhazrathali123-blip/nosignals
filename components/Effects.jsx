"use client";
// Page-wide effect: fade-up ".reveal" elements on scroll.
import { usePathname } from "next/navigation";
import { useEffect } from "react";

export default function Effects() {
  const path = usePathname();

  useEffect(() => {
    const io = new IntersectionObserver(es => es.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    }), { threshold: .12, rootMargin: "0px 0px -40px" });
    const scan = () => document.querySelectorAll(".reveal:not(.in)").forEach(el => io.observe(el));
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); };
  }, [path]);

  return null;
}
