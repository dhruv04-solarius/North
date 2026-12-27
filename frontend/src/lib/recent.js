const KEY = "north-recent";

export function getRecent() {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
}

export function addRecent(p) {
  if (!p?.slug) return;
  const keep = ["id","slug","title","price","compare_price","thumbnail_url","product_type","download_count","average_rating","seller_name","seller_verified","is_featured"];
  const item = Object.fromEntries(keep.map(k => [k, p[k]]));
  try { localStorage.setItem(KEY, JSON.stringify([item, ...getRecent().filter(x => x.slug !== p.slug)].slice(0, 4))); } catch {}
}
