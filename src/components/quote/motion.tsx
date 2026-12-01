import { animate, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

export const MotionButton = motion.create(Button);

export function Tilt({ children, className = "" }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rx = useSpring(useTransform(y, [-0.5, 0.5], [6, -6]), { stiffness: 200, damping: 20 });
  const ry = useSpring(useTransform(x, [-0.5, 0.5], [-6, 6]), { stiffness: 200, damping: 20 });
  return (
    <motion.div
      className={className}
      style={reduce ? {} : { rotateX: rx, rotateY: ry, transformPerspective: 900 }}
      whileHover={reduce ? {} : { y: -3 }}
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - r.left) / r.width - 0.5);
        y.set((e.clientY - r.top) / r.height - 0.5);
      }}
      onMouseLeave={() => { x.set(0); y.set(0); }}
    >
      {children}
    </motion.div>
  );
}

export function Counter({ value, format = (n: number) => String(Math.round(n)) }: { value: number; format?: (n: number) => string }) {
  const reduce = useReducedMotion();
  const [display, setDisplay] = useState(0);
  const prev = useRef(0);
  useEffect(() => {
    const c = animate(prev.current, value, { duration: reduce ? 0 : 0.6, ease: "easeOut", onUpdate: (v) => setDisplay(v) });
    prev.current = value;
    return () => c.stop();
  }, [value, reduce]);
  return <>{format(Math.round(display))}</>;
}

export const press = { whileHover: { y: -2, scale: 1.015 }, whileTap: { y: 0, scale: 0.98 }, transition: { type: "spring" as const, stiffness: 500, damping: 30 } };
export const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } };
export const rise = { hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 260, damping: 24 } } };
