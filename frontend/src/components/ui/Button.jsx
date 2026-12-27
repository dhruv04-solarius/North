"use client";
import clsx from "clsx";

// Buttons use a tighter radius than cards/hero elements on purpose — mixing
// radii is what separates "considered" from "everything is a rounded pill."
const variants = {
  primary:   "bg-accent-gradient hover:bg-accent-gradient-hover text-white shadow-button hover:shadow-button-hover hover:-translate-y-px active:translate-y-0 active:shadow-button disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:shadow-button",
  secondary: "bg-north-border/[0.06] hover:bg-north-border/[0.1] text-north-text border border-north-border/[0.08] hover:border-north-border/[0.14] disabled:opacity-50",
  ghost:     "hover:bg-north-border/[0.06] text-north-text-2 hover:text-north-text disabled:opacity-50",
  danger:    "bg-red-500/10 hover:bg-red-500/20 text-red-700 dark:text-red-400 border border-red-500/20 disabled:opacity-50",
};
const sizes = { sm:"px-3 py-1.5 text-xs", md:"px-4 py-2 text-sm", lg:"px-5 py-2.5 text-sm", xl:"px-6 py-3 text-base" };

export default function Button({ children, variant="primary", size="md", className="", isLoading=false, ...props }) {
  return (
    <button
      className={clsx(
        "inline-flex items-center justify-center gap-2 font-medium rounded-full transition-all duration-200 cursor-pointer select-none",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 focus-visible:ring-offset-2 focus-visible:ring-offset-north-bg",
        variants[variant], sizes[size], className
      )}
      disabled={isLoading || props.disabled}
      {...props}
    >
      {isLoading ? (
        <><svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
        </svg><span>Loading…</span></>
      ) : children}
    </button>
  );
}
