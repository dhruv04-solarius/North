"use client";
import { useState, useEffect, useCallback } from "react";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import Header from "@/components/layout/Header";
import RecentlyViewed from "@/components/products/RecentlyViewed";
import Footer from "@/components/layout/Footer";
import ProductCard from "@/components/products/ProductCard";
import ProductCardSkeleton from "@/components/products/ProductCardSkeleton";
import { fetchProducts, fetchCategories } from "@/lib/api";
import clsx from "clsx";
import Select from "@/components/ui/Select";

const SORT_OPTIONS = [
  { value:"newest",     label:"Newest" },
  { value:"popular",    label:"Most Popular" },
  { value:"rating",     label:"Top Rated" },
  { value:"price_asc",  label:"Price: Low → High" },
  { value:"price_desc", label:"Price: High → Low" },
];
const SOFTWARE_OPTIONS = [
  { value:"",                label:"All Software" },
  { value:"premiere_pro",    label:"Premiere Pro" },
  { value:"after_effects",   label:"After Effects" },
  { value:"davinci_resolve", label:"DaVinci Resolve" },
  { value:"capcut",          label:"CapCut" },
  { value:"final_cut_pro",   label:"Final Cut Pro" },
];

function ExplorePageContent() {
  const searchParams = useSearchParams();
  const [q, setQ]               = useState(searchParams.get("q") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [software, setSoftware] = useState(searchParams.get("software") || "");
  const [sort, setSort]         = useState(searchParams.get("sort") || "newest");
  const [free, setFree]         = useState(searchParams.get("free") === "true");
  const [page, setPage]         = useState(1);
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => { fetchCategories().then(setCategories).catch(()=>{}); }, []);

  const loadProducts = useCallback(async (reset = true, nextPage = 1) => {
    if (reset) { setLoading(true); setPage(1); }
    else setLoadingMore(true);
    try {
      const currentPage = reset ? 1 : nextPage;
      const data = await fetchProducts({
        q: q||undefined, category: category||undefined,
        software: software||undefined, sort,
        free: free?"true":undefined, page: currentPage, limit:20,
      });
      if (reset) setProducts(data.products);
      else setProducts(prev => [...prev, ...data.products]);
      setPagination(data.pagination);
    } catch { if (reset) setProducts([]); }
    finally { setLoading(false); setLoadingMore(false); }
  }, [q, category, software, sort, free]);

  useEffect(() => { loadProducts(true); }, [q, category, software, sort, free]);

  function handleLoadMore() { const next = page + 1; setPage(next); loadProducts(false, next); }
  function clearFilters() { setQ(""); setCategory(""); setSoftware(""); setSort("newest"); setFree(false); }

  const hasFilters = q || category || software || free || sort !== "newest";

  const chip = (on) => clsx("shrink-0 h-10 px-4 rounded-full text-sm border",
    on ? "bg-north-text text-north-bg border-transparent font-medium" : "bg-north-surface-1 text-north-text border-north-border/10 hover:border-north-border/40");

  return (
    <div className="min-h-screen bg-north-bg">
      <Header />
      <section className="mx-auto max-w-[1440px] px-5 md:px-12 pt-6">
        <div className="rounded-[32px] bg-neutral-950 text-white px-6 py-14 md:px-14 md:py-20 bg-[radial-gradient(ellipse_at_top_right,rgb(79_70_229/0.55),transparent_60%)]">
          <h1 className="font-display text-4xl md:text-display-lg max-w-2xl">Find the piece your edit is missing</h1>
          <p className="mt-4 text-white/75">{pagination ? `${pagination.total.toLocaleString()} assets from creators worldwide` : "Presets, templates, LUTs, SFX, courses and more"}</p>
          <label className="mt-8 flex items-center gap-3 max-w-2xl h-14 px-5 rounded-full bg-white text-neutral-900">
            <Search className="w-5 h-5 shrink-0" />
            <input type="search" aria-label="Search assets" placeholder="Search presets, LUTs, transitions…" value={q}
              onChange={e => setQ(e.target.value)} className="flex-1 min-w-0 bg-transparent outline-none !text-neutral-900" />
          </label>
        </div>
      </section>

      <div className="md:sticky md:top-[76px] z-30 bg-north-bg border-b border-north-border/10">
        <div className="mx-auto max-w-[1440px] px-5 md:px-12 py-3">
          <nav aria-label="Categories" className="flex gap-2 overflow-x-auto scrollbar-none">
            <button onClick={() => setCategory("")} className={chip(!category)}>All</button>
            {categories.map(c => <button key={c.slug} onClick={() => setCategory(c.slug)} className={chip(category === c.slug)}>{c.name}</button>)}
          </nav>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Select label="Sort by" value={sort} options={SORT_OPTIONS} onChange={setSort} />
            <Select label="Software" value={software} options={SOFTWARE_OPTIONS} onChange={setSoftware} />
            <button aria-pressed={free} onClick={() => setFree(v => !v)} className={chip(free)}>Free only</button>
            {hasFilters && <button onClick={clearFilters} className="flex items-center gap-1 px-3 h-10 text-sm text-north-text underline underline-offset-4"><X className="w-4 h-4" />Clear filters</button>}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1440px] px-5 md:px-12 py-10">
          <main>
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {Array.from({length:9}).map((_,i) => <ProductCardSkeleton key={i}/>)}
              </div>
            ) : products.length === 0 ? (
              <div className="flex flex-col items-center text-center py-20">
                <div className="w-16 h-16 rounded-2xl bg-north-border/5 flex items-center justify-center mb-4">
                  <Search className="w-7 h-7 text-north-text-3"/>
                </div>
                <h3 className="font-display font-semibold text-north-text text-lg">No products found</h3>
                <p className="text-north-text-2 text-sm mt-1 max-w-xs">
                  {hasFilters ? "Try adjusting your filters." : "No products have been published yet."}
                </p>
                {hasFilters && <button onClick={clearFilters} className="mt-4 px-4 py-2 rounded-xl bg-accent/10 text-accent text-sm hover:bg-accent/20 transition-colors">Clear filters</button>}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {products.map(p => <ProductCard key={p.id} product={p}/>)}
                </div>
                {pagination && page < pagination.pages && (
                  <div className="flex justify-center mt-10">
                    <button onClick={handleLoadMore} disabled={loadingMore}
                      className="px-6 py-2.5 rounded-xl border border-north-border/10 text-sm text-north-text-2 hover:bg-north-border/5 transition-colors disabled:opacity-50">
                      {loadingMore ? "Loading…" : "Load more"}
                    </button>
                  </div>
                )}
              </>
            )}
          </main>
      </div>
      <RecentlyViewed />
      <Footer />
    </div>
  );
}

export default function ExplorePage() {
  return <Suspense fallback={<div className="min-h-screen bg-north-bg" />}><ExplorePageContent /></Suspense>;
}
