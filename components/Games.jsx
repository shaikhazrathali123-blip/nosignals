"use client";
// Tabs for the four free puzzles. Each game is a plain-DOM module mounted into its section.
import { useEffect, useRef, useState } from "react";
import * as G from "@/lib/games";

const TABS = [["sudoku", "Sudoku"], ["maze", "Maze"], ["wordsearch", "Word Search"], ["crossword", "Crossword"]];

export default function Games() {
  const [tab, setTab] = useState(null);
  const roots = useRef({});
  const cleanups = useRef({});

  // pick the tab from the URL hash
  useEffect(() => {
    const fromHash = () => { const h = location.hash.slice(1); setTab(TABS.some(([k]) => k === h) ? h : "sudoku"); };
    fromHash(); addEventListener("hashchange", fromHash);
    return () => removeEventListener("hashchange", fromHash);
  }, []);

  // start a game the first time its tab opens
  useEffect(() => {
    if (!tab) return;
    if (location.hash.slice(1) !== tab) history.replaceState(null, "", "#" + tab);
    if (!cleanups.current[tab]) cleanups.current[tab] = G[tab](roots.current[tab]) || (() => {});
  }, [tab]);

  useEffect(() => () => { Object.values(cleanups.current).forEach(f => f()); cleanups.current = {}; }, []);

  // keys typed with nothing focused go to the open game
  useEffect(() => {
    const onKey = e => {
      if (e.target !== document.body || !tab) return;
      if (/^(Arrow|[1-9]$|Backspace|Delete|[wasdnWASDN]$)/.test(e.key)) {
        const g = roots.current[tab];
        g.focus({ preventScroll: true });
        g.dispatchEvent(new KeyboardEvent("keydown", { key: e.key, bubbles: true, cancelable: true }));
        if (e.key.startsWith("Arrow")) e.preventDefault();
      }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [tab]);

  return (
    <>
      <div className="tabs" role="tablist">
        {TABS.map(([k, label]) => (
          <button key={k} className={`tab ${tab === k ? "on" : ""}`} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}>{label}</button>
        ))}
      </div>
      {TABS.map(([k]) => (
        <section key={k} className={`game ${tab === k ? "on" : ""}`} tabIndex={-1}
          ref={el => { roots.current[k] = el; }} suppressHydrationWarning />
      ))}
    </>
  );
}
