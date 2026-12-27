import { Search } from "lucide-react";

export default function PageHero({ title, text, search, onSearch, placeholder, action }) {
  return (
    <section className="mx-auto max-w-[1440px] px-5 md:px-12 pt-6">
      <div className="rounded-[32px] bg-neutral-950 text-white px-6 py-12 md:px-14 md:py-16 bg-[radial-gradient(ellipse_at_top_right,rgb(79_70_229/0.55),transparent_60%)]">
        <h1 className="font-display text-4xl md:text-display-lg max-w-3xl">{title}</h1>
        <p className="mt-4 max-w-xl text-white/75">{text}</p>
        {(onSearch || action) && (
          <div className="mt-8 flex flex-wrap items-center gap-3">
            {onSearch && (
              <label className="flex-1 min-w-[220px] max-w-xl flex items-center gap-3 h-12 px-5 rounded-full bg-white text-neutral-900">
                <Search className="w-4 h-4" />
                <input type="search" aria-label={placeholder} placeholder={placeholder} value={search} onChange={e => onSearch(e.target.value)}
                  className="flex-1 min-w-0 bg-transparent outline-none text-sm !text-neutral-900" />
              </label>
            )}
            {action}
          </div>
        )}
      </div>
    </section>
  );
}
