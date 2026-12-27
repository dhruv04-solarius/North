"use client";
import Link from "next/link";
import { motion } from "framer-motion";

export default function NorthProductCard({ product, badge }) {
  const { slug, title, price, thumbnail_url, seller_name } = product;
  const isFree = Number(price) === 0;
  return (
    <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.25, ease: [0.16,1,0.3,1] }}>
      <Link href={`/products/${slug}`} className="group block">
        <div className="relative aspect-[16/10] rounded-[20px] overflow-hidden bg-north-surface-2">
          {thumbnail_url && (
            <img src={thumbnail_url} alt={title}
              className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]" />
          )}
          {badge && (
            <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-north-surface-1/90 backdrop-blur-sm text-[10px] font-semibold uppercase tracking-wide text-north-text">{badge}</span>
          )}
        </div>
        <div className="pt-3 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-sm font-medium text-north-text truncate">{title}</h3>
            <p className="text-xs text-north-text-3 mt-0.5">by {seller_name}</p>
          </div>
          <span className={isFree ? "text-xs font-semibold uppercase tracking-wide text-north-success flex-shrink-0" : "text-sm font-semibold text-north-text flex-shrink-0"}>
            {isFree ? "Free" : `₹${Number(price).toLocaleString()}`}
          </span>
        </div>
      </Link>
    </motion.div>
  );
}
