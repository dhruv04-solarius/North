"use client";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Check } from "lucide-react";
import clsx from "clsx";

export default function Select({ label, value, options, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const out = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    document.addEventListener("pointerdown", out);
    return () => document.removeEventListener("pointerdown", out);
  }, []);
  function onKey(e) {
    if (e.key === "Escape") { setOpen(false); ref.current.querySelector("button").focus(); }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    if (!open) return setOpen(true);
    const items = [...ref.current.querySelectorAll("[role=option]")];
    const i = items.indexOf(document.activeElement);
    items[(i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length]?.focus();
  }
  return (
    <div ref={ref} onKeyDown={onKey} className="relative">
      <button type="button" aria-haspopup="listbox" aria-expanded={open} aria-label={label} onClick={() => setOpen(!open)}
        className="h-11 flex items-center gap-2 px-4 rounded-full bg-north-surface-1 border border-north-border/10 text-sm text-north-text whitespace-nowrap">
        {options.find(o => o.value === value)?.label}
        <ChevronDown className={clsx("w-4 h-4 transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div role="listbox" aria-label={label} className="dark page-enter absolute left-0 mt-2 z-40 min-w-[220px] p-1.5 rounded-2xl bg-north-surface-1 border border-north-border/10 shadow-[var(--north-shadow-lg)]">
          {options.map(o => (
            <button key={o.value} type="button" role="option" aria-selected={o.value === value}
              onClick={() => { onChange(o.value); setOpen(false); }}
              className="w-full flex items-center justify-between gap-4 px-3 py-2.5 rounded-xl text-sm text-left text-north-text hover:bg-north-surface-2">
              {o.label}{o.value === value && <Check className="w-4 h-4 text-north-accent" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
