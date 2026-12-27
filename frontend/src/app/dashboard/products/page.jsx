"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Plus, Edit, Trash2, Eye, Download, Package, BookOpen } from "lucide-react";
import { fetchSellerProducts, deleteProduct } from "@/lib/api";
import clsx from "clsx";

const STATUS_TABS = [
  { value: "",          label: "All" },
  { value: "published", label: "Published" },
  { value: "draft",     label: "Drafts" },
  { value: "archived",  label: "Archived" },
];

export default function ManageProductsPage() {
  const searchParams = useSearchParams();
  const [status, setStatus]     = useState(searchParams.get("status") || "");
  const [products, setProducts] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    setLoading(true);
    fetchSellerProducts({ status: status || undefined })
      .then(d => { setProducts(d.products || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [status]);

  async function handleDelete(id, title) {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;
    setDeleting(id);
    try {
      await deleteProduct(id);
      setProducts(prev => prev.filter(p => p.id !== id));
    } catch (err) {
      alert(err.message || "Failed to delete product.");
    } finally { setDeleting(null); }
  }

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-north-text">My Products</h1>
          <p className="mt-1 text-sm text-north-text-2">{products.length} product{products.length !== 1 ? "s" : ""}</p>
        </div>
        <Link href="/dashboard/products/new"
          className="px-4 py-2 rounded-xl bg-accent-gradient hover:bg-accent-gradient-hover text-white shadow-button hover:shadow-button-hover text-sm font-medium transition-colors flex items-center gap-2">
          <Plus className="w-4 h-4" /> New Product
        </Link>
      </div>

      {/* Status tabs */}
      <div className="flex gap-1 mb-6 bg-north-border/[0.03] border border-north-border/[0.06] rounded-xl p-1 w-fit">
        {STATUS_TABS.map(tab => (
          <button key={tab.value} onClick={() => setStatus(tab.value)}
            className={clsx(
              "px-4 py-1.5 rounded-lg text-sm font-medium transition-colors",
              status === tab.value
                ? "bg-accent text-white"
                : "text-north-text-2 hover:text-north-text"
            )}>
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-20 rounded-2xl bg-north-border/[0.04] animate-pulse" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-12 flex flex-col items-center text-center">
          <div className="w-14 h-14 rounded-2xl bg-north-border/5 flex items-center justify-center mb-4">
            <Package className="w-7 h-7 text-north-text-3" />
          </div>
          <h3 className="font-display font-semibold text-north-text">No products yet</h3>
          <p className="text-sm text-north-text-2 mt-1 max-w-xs">Upload your first product and start earning.</p>
          <Link href="/dashboard/products/new"
            className="mt-5 px-5 py-2.5 rounded-xl bg-accent-gradient hover:bg-accent-gradient-hover text-white shadow-button hover:shadow-button-hover text-sm font-medium transition-colors">
            Upload Product
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {products.map(product => (
            <div key={product.id}
              className="flex items-center gap-4 bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-4 hover:border-north-border/[0.12] transition-colors">
              {/* Thumbnail */}
              {product.thumbnail_url
                ? <img src={product.thumbnail_url} alt={product.title} className="w-16 h-11 rounded-xl object-cover flex-shrink-0" />
                : <div className="w-16 h-11 rounded-xl bg-north-border/5 flex-shrink-0 flex items-center justify-center">
                    <Package className="w-5 h-5 text-north-text-3" />
                  </div>}

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-sm font-semibold text-north-text truncate">{product.title}</h3>
                  <StatusPill status={product.status} />
                </div>
                <div className="flex items-center gap-3 mt-1 text-xs text-north-text-3">
                  <span>{typeLabel(product.product_type)}</span>
                  <span className="flex items-center gap-1"><Eye className="w-3 h-3" />{product.view_count || 0}</span>
                  <span className="flex items-center gap-1"><Download className="w-3 h-3" />{product.download_count || 0}</span>
                  <span className="text-success font-medium">₹{Number(product.revenue || 0).toLocaleString()}</span>
                </div>
              </div>

              {/* Price */}
              <div className="text-right flex-shrink-0 hidden sm:block">
                <p className="text-sm font-semibold text-north-text">
                  {Number(product.price) === 0 ? "Free" : `₹${Number(product.price).toLocaleString()}`}
                </p>
                <p className="text-xs text-north-text-3">{product.sales_count || 0} sales</p>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 flex-shrink-0">
                <Link href={`/products/${product.slug}`}
                  className="p-2 rounded-xl text-north-text-2 hover:text-north-text hover:bg-north-border/[0.07] transition-colors"
                  title="View live">
                  <Eye className="w-4 h-4" />
                </Link>
                {product.product_type === "course" && (
                  <Link href={`/dashboard/products/${product.id}/curriculum`}
                    className="p-2 rounded-xl text-north-text-2 hover:text-accent hover:bg-accent/10 transition-colors"
                    title="Edit curriculum">
                    <BookOpen className="w-4 h-4" />
                  </Link>
                )}
                <Link href={`/dashboard/products/${product.id}/edit`}
                  className="p-2 rounded-xl text-north-text-2 hover:text-north-text hover:bg-north-border/[0.07] transition-colors"
                  title="Edit">
                  <Edit className="w-4 h-4" />
                </Link>
                <button
                  onClick={() => handleDelete(product.id, product.title)}
                  disabled={deleting === product.id}
                  className="p-2 rounded-xl text-north-text-2 hover:text-red-400 hover:bg-red-500/10 transition-colors disabled:opacity-50"
                  title="Delete">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function StatusPill({ status }) {
  const map = {
    published: "bg-success/15 text-success",
    draft:     "bg-yellow-500/15 text-yellow-700 dark:text-yellow-400",
    archived:  "bg-slate-500/15 text-north-text-2",
  };
  return (
    <span className={clsx("px-2 py-0.5 rounded-full text-[10px] font-semibold capitalize", map[status] || map.draft)}>
      {status}
    </span>
  );
}

const TYPE_LABELS = { preset:"Preset", lut:"LUT", template:"Template", transition:"Transition", sfx:"SFX", vfx:"VFX", motion_graphic:"Motion Graphic", font:"Font", overlay:"Overlay", project_file:"Project File", thumbnail_pack:"Thumbnail Pack", plugin:"Plugin", stock_video:"Stock Video", bundle:"Bundle", course:"Course", other:"Asset" };
function typeLabel(t) { return TYPE_LABELS[t] || t; }
