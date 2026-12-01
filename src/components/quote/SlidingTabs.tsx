import { motion } from "framer-motion";

export function SlidingTabs<T extends string>({ tabs, value, onChange, id, className = "" }: { tabs: readonly T[]; value: T; onChange: (t: T) => void; id: string; className?: string }) {
  return (
    <div className={`flex gap-1 border-b border-border ${className}`} role="tablist">
      {tabs.map((t) => (
        <button key={t} role="tab" aria-selected={value === t} onClick={() => onChange(t)}
          className={`relative px-3 pb-2.5 pt-1 text-sm font-semibold transition-colors ${value === t ? "text-brand" : "text-muted-foreground hover:text-foreground"}`}>
          {t}
          {value === t && <motion.span layoutId={`tab-${id}`} className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-brand" transition={{ type: "spring", stiffness: 500, damping: 35 }} />}
        </button>
      ))}
    </div>
  );
}
