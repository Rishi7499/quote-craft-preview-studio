import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Crown, CreditCard, History, LayoutDashboard, LayoutTemplate, LifeBuoy, LogOut, Menu, Search, Settings, User, X } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { MotionButton, press } from "./motion";

const nav = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/templates", label: "Templates", icon: LayoutTemplate },
  { to: "/history", label: "History", icon: History },
  { to: "/billing", label: "Billing", icon: CreditCard },
  { to: "/settings", label: "Settings", icon: Settings },
] as const;

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const path = useRouterState({ select: (r) => r.location.pathname });
  const navigate = useNavigate();
  return (
    <div className="flex h-full flex-col bg-ink p-3 text-ink-foreground">
      <div className="px-2 py-3"><Logo dark /></div>
      <nav className="mt-5 flex flex-col gap-1">
        {nav.map((n) => {
          const active = path === n.to;
          return (
            <Link key={n.to} to={n.to} preload="intent" onClick={onNavigate} className={`relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${active ? "text-brand-foreground" : "text-ink-muted hover:text-ink-foreground"}`}>
              {active && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-lg bg-gradient-brand shadow-brand" transition={{ type: "spring", stiffness: 420, damping: 32 }} />}
              <n.icon className="relative h-4 w-4" />
              <span className="relative">{n.label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto">
        <div className="relative overflow-hidden rounded-lg border border-ink-foreground/10 bg-ink-foreground/5 p-4 text-center">
          <motion.div animate={{ y: [0, -3, 0], rotate: [0, -6, 6, 0] }} transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }} className="mx-auto w-fit">
            <Crown className="h-7 w-7 text-brand" fill="currentColor" />
          </motion.div>
          <p className="mt-2 text-sm font-bold">Pro Plan</p>
          <p className="text-xs text-ink-muted">Unlimited Quotations</p>
          <MotionButton variant="unstyled" size="unstyled" {...press} onClick={() => navigate({ to: "/billing" })} className="shimmer mt-3 w-full rounded-lg bg-gradient-brand py-2 text-xs font-semibold text-brand-foreground">Upgrade Plan</MotionButton>
        </div>
        <MotionButton variant="unstyled" size="unstyled" onClick={() => toast("Support chat opening soon")} className="mt-4 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-ink-muted hover:text-ink-foreground"><LifeBuoy className="h-4 w-4" />Support</MotionButton>
        <MotionButton variant="unstyled" size="unstyled" onClick={() => navigate({ to: "/" })} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-ink-muted hover:text-ink-foreground"><LogOut className="h-4 w-4" />Logout</MotionButton>
      </div>
    </div>
  );
}

function ProfileMenu() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  return (
    <div className="relative">
      <MotionButton variant="unstyled" size="unstyled" onClick={() => setOpen((o) => !o)} className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2 hover:bg-muted">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ink text-xs font-bold text-ink-foreground">JD</span>
        <span className="hidden text-sm font-semibold sm:inline">John Doe</span>
        <motion.span animate={{ rotate: open ? 180 : 0 }}><ChevronDown className="h-4 w-4" /></motion.span>
      </MotionButton>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: -6, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: 0.96 }} className="absolute right-0 z-50 mt-2 w-48 rounded-lg border border-border bg-popover p-1.5 shadow-card">
            <MotionButton variant="unstyled" size="unstyled" onClick={() => { setOpen(false); navigate({ to: "/settings" }); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-muted"><User className="h-4 w-4" />Profile</MotionButton>
            <MotionButton variant="unstyled" size="unstyled" onClick={() => { setOpen(false); navigate({ to: "/billing" }); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-muted"><CreditCard className="h-4 w-4" />Billing</MotionButton>
            <MotionButton variant="unstyled" size="unstyled" onClick={() => navigate({ to: "/" })} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-destructive hover:bg-muted"><LogOut className="h-4 w-4" />Logout</MotionButton>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [mobile, setMobile] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const path = useRouterState({ select: (r) => r.location.pathname });
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); searchRef.current?.focus(); } };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);
  return (
    <div className="flex min-h-screen w-full bg-surface">
      <aside className="sticky top-0 hidden h-screen w-52 shrink-0 lg:block"><Sidebar /></aside>
      <AnimatePresence>
        {mobile && (
          <>
            <motion.div className="fixed inset-0 z-40 bg-ink/60 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMobile(false)} />
            <motion.aside className="fixed inset-y-0 left-0 z-50 w-64 lg:hidden" initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={{ type: "spring", stiffness: 320, damping: 32 }}>
              <MotionButton variant="unstyled" size="unstyled" aria-label="Close menu" onClick={() => setMobile(false)} className="absolute right-3 top-5 z-10 text-ink-foreground"><X className="h-5 w-5" /></MotionButton>
              <Sidebar onNavigate={() => setMobile(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-border bg-background/95 px-4 py-2.5 backdrop-blur-md sm:px-5">
          <MotionButton variant="unstyled" size="unstyled" aria-label="Open menu" className="lg:hidden" onClick={() => setMobile(true)}><Menu className="h-5 w-5" /></MotionButton>
          <label className="flex min-w-0 max-w-sm flex-1 items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-sm focus-within:border-brand focus-within:ring-3 focus-within:ring-brand/20">
            <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
            <input ref={searchRef} placeholder="Search anything..." className="min-w-0 flex-1 bg-transparent outline-hidden placeholder:text-muted-foreground" />
            <kbd className="hidden rounded-md border border-border bg-background px-1.5 text-[10px] text-muted-foreground sm:inline">âŒ˜ + K</kbd>
          </label>
          <div className="ml-auto flex shrink-0 items-center gap-3"><ThemeToggle /><ProfileMenu /></div>
        </header>
        <motion.main key={path} initial={{ opacity: 0.85, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.12 }} className="flex-1 p-4 sm:p-5 lg:p-6">
            {children}
          </motion.main>
      </div>
    </div>
  );
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle: string; action?: ReactNode }) {
  return (
    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-extrabold">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
      </div>
      {action}
    </div>
  );
}

