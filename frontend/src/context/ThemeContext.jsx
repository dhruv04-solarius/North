"use client";
import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { flushSync } from "react-dom";

const ThemeContext = createContext(null);
const KEY = "north-theme";

function paint(mode) {
  const dark = mode === "dark" || (mode !== "light" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  const root = document.documentElement;
  root.classList.toggle("dark", dark);
  root.dataset.mode = mode;
  return dark ? "dark" : "light";
}

export function ThemeProvider({ children }) {
  // null until read from the DOM, so a default never overwrites the saved choice.
  const [mode, setModeState] = useState(null);
  const [resolvedTheme, setResolved] = useState(null);

  useEffect(() => { setModeState(document.documentElement.dataset.mode || "system"); }, []);

  useEffect(() => {
    if (!mode) return;
    setResolved(paint(mode));
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onSystem = () => setResolved(paint(mode));
    const onStorage = (e) => { if (e.key === KEY) setModeState(e.newValue || "system"); };
    mq.addEventListener("change", onSystem);
    window.addEventListener("storage", onStorage); // keeps other tabs in step
    return () => { mq.removeEventListener("change", onSystem); window.removeEventListener("storage", onStorage); };
  }, [mode]);

  // Pass the click event to reveal the new theme as a circle from that point.
  const setMode = useCallback((next, event) => {
    try { localStorage.setItem(KEY, next); } catch {}
    const apply = () => flushSync(() => { setModeState(next); setResolved(paint(next)); });
    if (!document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return apply();
    const x = event?.clientX || window.innerWidth - 80, y = event?.clientY || 40;
    const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    document.startViewTransition(apply).ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 500, easing: "cubic-bezier(0.4,0,0.2,1)", pseudoElement: "::view-transition-new(root)" }
      );
    }).catch(() => {});
  }, []);

  return <ThemeContext.Provider value={{ mode, resolvedTheme, setMode }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
}
