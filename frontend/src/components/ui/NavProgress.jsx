"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

// Shows a bar the instant an internal link is clicked, until the new path renders.
export default function NavProgress() {
  const pathname = usePathname();
  const [busy, setBusy] = useState(false);
  useEffect(() => setBusy(false), [pathname]);
  useEffect(() => {
    const onClick = (e) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest?.("a[href]");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin === location.origin && url.pathname !== location.pathname) setBusy(true);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  return busy ? <div className="nav-progress" aria-hidden="true" /> : null;
}
