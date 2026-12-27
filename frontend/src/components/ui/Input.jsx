"use client";
import clsx from "clsx";

export default function Input({ label, id, error, hint, className="", ...props }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && <label htmlFor={id} className="text-sm font-medium text-north-text-2">{label}</label>}
      <input
        id={id}
        className={clsx(
          "w-full rounded-xl px-4 py-2.5 text-sm bg-north-border/5 border border-north-border/10",
          "text-north-text placeholder:text-north-text-3 transition-colors duration-150",
          "focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent",
          error && "border-red-500/70 focus:border-red-500 focus:ring-red-500",
          className
        )}
        {...props}
      />
      {error && <p className="text-xs text-red-700 dark:text-red-400">{error}</p>}
      {hint && !error && <p className="text-xs text-north-text-3">{hint}</p>}
    </div>
  );
}
