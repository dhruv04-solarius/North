"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Download, ExternalLink } from "lucide-react";
import { fetchDownloads } from "@/lib/api";

export default function DownloadsPage() {
  const [downloads, setDownloads] = useState([]);
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    fetchDownloads()
      .then(d => { setDownloads(d.downloads||[]); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-2xl font-semibold text-north-text">Downloads</h1>
        <p className="mt-1 text-sm text-north-text-2">All assets you've purchased and can download.</p>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({length:4}).map((_,i) => (
            <div key={i} className="h-20 rounded-2xl bg-north-border/[0.04] animate-pulse"/>
          ))}
        </div>
      ) : downloads.length === 0 ? (
        <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-12 flex flex-col items-center text-center">
          <div className="w-14 h-14 rounded-2xl bg-north-border/5 flex items-center justify-center mb-4">
            <Download className="w-7 h-7 text-north-text-3"/>
          </div>
          <h3 className="font-display font-semibold text-north-text">No downloads yet</h3>
          <p className="text-sm text-north-text-2 mt-1 max-w-xs">Purchase assets from the marketplace to access them here.</p>
          <Link href="/explore" className="mt-5 px-5 py-2.5 rounded-xl bg-accent-gradient hover:bg-accent-gradient-hover text-white shadow-button hover:shadow-button-hover text-sm font-medium transition-colors">
            Browse Assets
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {downloads.map(item => (
            <div key={item.id} className="flex items-center gap-4 bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-4 hover:border-north-border/[0.12] transition-colors">
              {item.thumbnail_url
                ? <img src={item.thumbnail_url} alt={item.title} className="w-16 h-11 rounded-xl object-cover flex-shrink-0"/>
                : <div className="w-16 h-11 rounded-xl bg-north-border/5 flex-shrink-0"/>}

              <div className="flex-1 min-w-0">
                <Link href={`/products/${item.slug}`} className="text-sm font-semibold text-north-text hover:text-accent transition-colors truncate block">
                  {item.title}
                </Link>
                <p className="text-xs text-north-text-2 mt-0.5">
                  by {item.seller_name}
                  {item.version && <span className="ml-2 text-north-text-3">v{item.version}</span>}
                </p>
                <p className="text-xs text-north-text-3 mt-0.5">
                  Purchased {new Date(item.purchased_at).toLocaleDateString("en-IN",{year:"numeric",month:"short",day:"numeric"})}
                </p>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                <span className="text-xs font-medium text-north-text-2">
                  {Number(item.price_paid) === 0 ? "Free" : `₹${Number(item.price_paid).toLocaleString()}`}
                </span>
                {item.file_url ? (
                  <a href={item.file_url} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-accent-gradient hover:bg-accent-gradient-hover text-white shadow-button hover:shadow-button-hover text-xs font-medium transition-colors">
                    <Download className="w-3.5 h-3.5"/> Download
                  </a>
                ) : (
                  <span className="px-3 py-1.5 rounded-xl bg-north-border/5 text-north-text-3 text-xs">No file</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
