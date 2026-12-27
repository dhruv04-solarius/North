/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: ["./src/app/**/*.{js,jsx}", "./src/components/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        navy: "#0F172A", ink: "#111827",
        // Indigo kept as the brand hue, but with a fuller scale so gradients
        // and hover states have real tonal steps instead of one flat fill.
        accent: {
          DEFAULT: "#6366F1",
          50:  "#EEF0FF",
          100: "#E1E4FF",
          400: "#818CF8",
          500: "#6366F1",
          600: "#4F46E5",
          700: "#4338CA",
          foreground: "#FFFFFF",
        },
        success: "#22C55E",
        // v2 semantic tokens (Phase 20) — theme-reactive via CSS variables
        // set in globals.css (:root / .dark), unlike every color above this
        // which is a fixed value. Used by the rebuilt nav/footer/button/
        // card/home; other pages keep using the fixed tokens above.
        "north-bg":        "rgb(var(--north-bg) / <alpha-value>)",
        "north-surface-1": "rgb(var(--north-surface-1) / <alpha-value>)",
        "north-surface-2": "rgb(var(--north-surface-2) / <alpha-value>)",
        "north-text":      "rgb(var(--north-text) / <alpha-value>)",
        "north-text-2":    "rgb(var(--north-text-2) / <alpha-value>)",
        "north-text-3":    "rgb(var(--north-text-3) / <alpha-value>)",
        "north-border":    "rgb(var(--north-border) / <alpha-value>)",
        "north-accent":       "rgb(var(--north-accent) / <alpha-value>)",
        "north-accent-dark":  "rgb(var(--north-accent-dark) / <alpha-value>)",
        "north-accent-soft":  "rgb(var(--north-accent-soft) / <alpha-value>)",
        "north-success": "rgb(var(--north-success) / <alpha-value>)",
        "north-warning": "rgb(var(--north-warning) / <alpha-value>)",
        "north-error":   "rgb(var(--north-error) / <alpha-value>)",
        // A second, deliberately rare accent — used only for the handful of
        // moments that should feel genuinely special (Featured listings,
        // #1 on the leaderboard), never for everyday UI. Restraint is what
        // keeps it reading as premium instead of just "another color."
        premium: { DEFAULT: "#C6A664", 400: "#D4BC85", 600: "#A88A4C" },
        // Dark surfaces moved off a navy tint toward a true cool near-black
        // (Linear/Vercel-style) — navy reads as "default AI dark mode",
        // near-black with a whisper of blue reads as designed.
        surface: {
          DEFAULT: "#F8FAFC", card: "#FFFFFF",
          dark: "#08090D",
          "dark-card": "#111218",
          "dark-elevated": "#17181F",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)","system-ui","sans-serif"],
        display: ["var(--font-display)","Georgia","serif"],
      },
      fontSize: {
        // A real display scale with tighter tracking at large sizes —
        // headlines default to text-5xl-ish sizing everywhere otherwise.
        "display-sm": ["1.75rem", { lineHeight: "1.2", letterSpacing: "-0.015em" }],
        "display-md": ["2.5rem",  { lineHeight: "1.12", letterSpacing: "-0.02em" }],
        "display-lg": ["3.5rem",  { lineHeight: "1.08", letterSpacing: "-0.025em" }],
        "display-xl": ["4.5rem",  { lineHeight: "1.04", letterSpacing: "-0.03em" }],
        "display-2xl": ["5.5rem", { lineHeight: "1.0", letterSpacing: "-0.045em" }],
      },
      // Deliberately mixed radius scale, not "everything is rounded-2xl":
      // sharper on dense/utility surfaces, softer on marketing surfaces.
      borderRadius: { lg: "0.625rem", xl: "0.875rem", "2xl": "1.125rem", "3xl": "1.5rem" },
      boxShadow: {
        card: "0 1px 2px 0 rgba(2,4,10,0.3), 0 1px 3px 0 rgba(2,4,10,0.2)",
        "card-hover": "0 16px 32px -8px rgba(2,4,10,0.45), 0 4px 12px -4px rgba(2,4,10,0.3)",
        glass: "0 8px 32px 0 rgba(2,4,10,0.35)",
        "button": "0 1px 2px 0 rgba(2,4,10,0.4), inset 0 1px 0 0 rgba(255,255,255,0.08)",
        "button-hover": "0 6px 20px -4px rgba(99,102,241,0.45), inset 0 1px 0 0 rgba(255,255,255,0.12)",
      },
      backgroundImage: {
        "accent-gradient": "linear-gradient(180deg, #4F46E5, #4338CA)",
        "accent-gradient-hover": "linear-gradient(180deg, #5B52EA, #4A40D4)",
      },
      backdropBlur: { glass: "16px" },
      keyframes: {
        fadeIn: { "0%": { opacity:"0", transform:"translateY(8px)" }, "100%": { opacity:"1", transform:"translateY(0)" } },
      },
      animation: { fadeIn: "fadeIn 0.5s cubic-bezier(0.4,0,0.2,1) both" },
    },
  },
  plugins: [],
};
