"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import clsx from "clsx";
import { fetchProducts } from "@/lib/api";

const PAGES = [["Explore","/explore"],["Courses","/courses"],["Community","/community"],["Hire","/hire"],["Leaderboard","/leaderboard"],["Dashboard","/dashboard"],["Cart","/cart"]];

export default function CommandPalette() {
  const router = useRouter();
  const dialog = useRef(null);
  const [q, setQ] = useState("");
  const [found, setFound] = useState([]);
  const [status, setStatus] = useState("");
  const [active, setActive] = useState(0);

  useEffect(() => {
    const open = () => { if (!dialog.current.open) { setQ(""); dialog.current.showModal(); } };
    const onKey = (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); open(); } };
    window.addEventListener("keydown", onKey);
    window.addEventListener("north:search", open);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("north:search", open); };
  }, []);

  useEffect(() => {
    setActive(0); setFound([]);
    if (!q.trim()) { setStatus(""); return; }
    let stale = false;
    setStatus("Searching…");
    const t = setTimeout(() => {
      fetchProducts({ q: q.trim(), limit: 6 })
        .then(d => { if (!stale) { setFound(d.products); setStatus(d.products.length ? "" : "No assets match. Try another word."); } })
        .catch(() => { if (!stale) setStatus("Search failed. Check that the backend is running."); });
    }, 250);
    return () => { stale = true; clearTimeout(t); };
  }, [q]);

  const items = [
    ...found.map(p => [p.title, `/products/${p.slug}`]),
    ...PAGES.filter(([l]) => l.toLowerCase().includes(q.trim().toLowerCase())),
    ...(q.trim() ? [[`See all results for “${q.trim()}”`, `/explore?q=${encodeURIComponent(q.trim())}`]] : []),
  ];
  function go(href) {
    dialog.current.close();
    // Explore reads its filters on load, so a full load is needed when already there
    if (href.startsWith("/explore?") && location.pathname === "/explore") location.assign(href);
    else router.push(href);
  }
  function onKeyDown(e) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setActive(i => (i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % (items.length || 1));
    } else if (e.key === "Enter" && items[active]) { e.preventDefault(); go(items[active][1]); }
  }

  return (
    <dialog ref={dialog} aria-label="Search North" onClick={e => e.target === dialog.current && dialog.current.close()}
      className="dark w-[min(92vw,620px)] mt-[12vh] p-0 rounded-3xl bg-north-surface-1 text-north-text border border-north-border/10 shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm">
      <div className="flex items-center gap-3 px-5 h-16 border-b border-north-border/10">
        <Search className="w-5 h-5" />
        <input autoFocus value={q} onChange={e => setQ(e.target.value)} onKeyDown={onKeyDown}
          aria-label="Search assets and pages" placeholder="Search assets or jump to a page" className="flex-1 bg-transparent outline-none" />
      </div>
      <ul className="p-2 max-h-[50vh] overflow-y-auto">
        {status && <li role="status" className="px-3 py-2 text-sm text-north-text-2">{status}</li>}
        {items.map(([label, href], i) => (
          <li key={href}>
            <button type="button" onClick={() => go(href)} onMouseEnter={() => setActive(i)}
              className={clsx("w-full text-left px-3 py-3 rounded-xl text-sm", i === active && "bg-north-surface-2")}>{label}</button>
          </li>
        ))}
      </ul>
    </dialog>
  );
}
