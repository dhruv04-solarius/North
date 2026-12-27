"use client";
import { Sun, Moon, Monitor } from "lucide-react";
import { motion } from "framer-motion";
import { useId } from "react";
import { useTheme } from "@/context/ThemeContext";
import clsx from "clsx";

const OPTIONS = [["light", Sun, "Light"], ["dark", Moon, "Dark"], ["system", Monitor, "System"]];

export default function ThemeToggle({ className = "" }) {
  const { mode, setMode } = useTheme();
  const id = useId();
  return (
    <div role="group" aria-label="Theme" className={clsx("flex p-1 rounded-full bg-north-surface-2 border border-north-border/10", className)}>
      {OPTIONS.map(([value, Icon, label]) => (
        <button key={value} type="button" title={`${label} theme`} aria-label={`${label} theme`}
          aria-pressed={mode === value} onClick={(e) => setMode(value, e)}
          className={clsx("relative w-8 h-7 rounded-full flex items-center justify-center", mode === value ? "text-north-text" : "text-north-text-3 hover:text-north-text")}>
          {mode === value && <motion.span layoutId={id} className="absolute inset-0 rounded-full bg-north-surface-1 border border-north-border/10 shadow-sm" transition={{ type: "spring", stiffness: 500, damping: 35 }} />}
          <Icon className="relative w-3.5 h-3.5" strokeWidth={1.8} />
        </button>
      ))}
    </div>
  );
}
