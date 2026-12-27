"use client";
import Link from "next/link";
import { Download, Star, ShieldCheck } from "lucide-react";
import clsx from "clsx";

export default function ProductCard({ product }) {
  const { slug, title, price, compare_price, thumbnail_url, product_type, software,
          download_count, average_rating, review_count, seller_name, seller_verified, is_featured } = product;
  const isFree = Number(price) === 0;
  const hasDiscount = compare_price && Number(compare_price) > Number(price);
  const discountPct = hasDiscount ? Math.round((1 - Number(price)/Number(compare_price))*100) : null;

  const badge = "px-2.5 py-1 text-[11px] font-semibold rounded-full";
  return (
    <Link href={`/products/${slug}`}
      className="group relative block aspect-[4/5] rounded-3xl overflow-hidden bg-neutral-900 transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_30px_60px_-20px_rgb(0_0_0/0.5)]">
      {thumbnail_url && <img src={thumbnail_url} alt="" loading="lazy"
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110" />}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
      <div className="absolute top-4 left-4 flex gap-1.5">
        {is_featured && <span className={clsx(badge, "bg-premium text-black")}>Featured</span>}
        {discountPct && <span className={clsx(badge, "bg-white text-black")}>-{discountPct}%</span>}
      </div>
      <span className="absolute top-4 right-4 px-3 py-1.5 rounded-full bg-white text-black text-sm font-semibold">
        {isFree ? "Free" : `₹${Number(price).toLocaleString()}`}
      </span>
      <div className="absolute inset-x-0 bottom-0 p-5 text-white">
        <p className="text-xs text-white/70 mb-1">{typeLabel(product_type)}</p>
        <h3 className="font-display text-xl leading-tight line-clamp-2">{title}</h3>
        <p className="mt-2 flex items-center gap-1 text-xs text-white/80">
          by {seller_name}{seller_verified && <ShieldCheck className="w-3.5 h-3.5" />}
          <span className="ml-auto flex items-center gap-3">
            {Number(average_rating) > 0 && <span className="flex items-center gap-1"><Star className="w-3 h-3 fill-current" />{Number(average_rating).toFixed(1)}</span>}
            <span className="flex items-center gap-1"><Download className="w-3 h-3" />{fmtN(download_count)}</span>
          </span>
        </p>
      </div>
    </Link>
  );
}

const TYPE_LABELS = { preset:"Preset",lut:"LUT",template:"Template",transition:"Transition",sfx:"SFX",vfx:"VFX",motion_graphic:"Motion Graphic",font:"Font",overlay:"Overlay",project_file:"Project File",thumbnail_pack:"Thumbnail Pack",plugin:"Plugin",stock_video:"Stock Video",bundle:"Bundle",course:"Course",other:"Asset" };
function typeLabel(t) { return TYPE_LABELS[t] || t; }
function fmtN(n) { return n >= 1000 ? `${(n/1000).toFixed(1)}k` : String(n||0); }
