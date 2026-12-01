import { MotionButton } from "./motion";
import { AnimatePresence, motion } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => { setDark(document.documentElement.classList.contains("dark")); }, []);
  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("quoteai-theme", next ? "dark" : "light");
  };
  return (
    <MotionButton variant="unstyled" size="unstyled"
      onClick={toggle}
      whileTap={{ scale: 0.92 }}
      aria-label="Toggle dark mode"
      className="relative flex h-9 w-16 items-center rounded-full border border-border bg-card px-1"
    >
      <motion.span
        layout
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
        className={`flex h-7 w-7 items-center justify-center rounded-full bg-gradient-brand text-brand-foreground shadow-brand ${dark ? "ml-auto" : ""}`}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={dark ? "m" : "s"} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}>
            {dark ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </motion.span>
        </AnimatePresence>
      </motion.span>
    </MotionButton>
  );
}
