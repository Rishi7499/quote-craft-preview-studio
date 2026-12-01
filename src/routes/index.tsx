import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Eye, EyeOff, Lock, Mail, Rocket, ShieldCheck, User, Zap } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Logo } from "@/components/quote/Logo";
import { ThemeToggle } from "@/components/quote/ThemeToggle";
import { MotionButton, press } from "@/components/quote/motion";
import { MiniDashboard } from "@/components/quote/MiniDashboard";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "QuoteAI — Turn Messy Data into Professional Quotations" },
    { name: "description", content: "Upload your Excel/CSV and template, and let AI clean the data and produce a PDF quotation." },
    { property: "og:title", content: "QuoteAI — Turn Messy Data into Professional Quotations" },
    { property: "og:description", content: "AI error fixing, your template, instant PDF output." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Auth,
});

const features = [
  { icon: Zap, label: "AI Error Fixing" },
  { icon: ShieldCheck, label: "Your Template, Your Style" },
  { icon: Rocket, label: "Instant PDF Output" },
];

function Waves() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <motion.svg viewBox="0 0 1400 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" animate={{ x: [0, -12, 0], y: [0, 8, 0] }} transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}>
        <defs><linearGradient id="orange-ribbon" x1="0" y1="0" x2="1" y2="1"><stop stopColor="var(--peach)" /><stop offset="1" stopColor="var(--brand)" /></linearGradient></defs>
        <path d="M780 -130 C680 35 720 135 850 230 S1140 325 1490 110 L1490 -130Z" fill="var(--ribbon)" />
        <path d="M870 -100 C685 90 790 185 970 250 S1240 260 1480 85 L1480 -100Z" fill="var(--peach)" />
        <path d="M990 -100 C785 100 890 225 1080 240 S1350 165 1480 55 L1480 -100Z" fill="url(#orange-ribbon)" />
        <path d="M1160 -100 C935 110 1070 225 1480 15 L1480 -100Z" fill="var(--ink)" />
        <path d="M-120 610 C160 610 195 775 510 810 S1090 1040 1460 725 L1460 1000 L-120 1000Z" fill="var(--ribbon)" />
        <path d="M-120 675 C180 620 220 825 555 855 S1150 1030 1460 740 L1460 1000 L-120 1000Z" fill="var(--peach)" />
        <path d="M-120 730 C155 675 250 855 540 880 S1150 1010 1460 790 L1460 1000 L-120 1000Z" fill="url(#orange-ribbon)" />
        <path d="M-120 810 C80 760 265 970 650 1000 L-120 1000Z" fill="var(--ink)" />
      </motion.svg>
    </div>
  );
}

function GoogleIcon() {
  return <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>;
}
function MsIcon() {
  return <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24"><path fill="#F25022" d="M1 1h10v10H1z"/><path fill="#7FBA00" d="M13 1h10v10H13z"/><path fill="#00A4EF" d="M1 13h10v10H1z"/><path fill="#FFB900" d="M13 13h10v10H13z"/></svg>;
}

function Field({ icon: Icon, children }: { icon: typeof Mail; children: React.ReactNode }) {
  return (
    <label className="flex items-center gap-3 rounded-xl border border-border bg-background/70 px-4 py-3 transition-shadow focus-within:border-brand focus-within:shadow-brand focus-within:ring-3 focus-within:ring-brand/20">
      <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />{children}
    </label>
  );
}

function Auth() {
  const [mode, setMode] = useState<"Login" | "Sign Up">("Login");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const submit = (e: FormEvent) => {
    e.preventDefault(); setLoading(true);
    setTimeout(() => { toast.success(mode === "Login" ? "Welcome back!" : "Account created"); navigate({ to: "/dashboard" }); }, 900);
  };
  const words = ["Turn", "Messy", "Data", "into", "Professional"];
  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      <Waves />
      <div className="pointer-events-none absolute inset-0 bg-ambient" aria-hidden="true" />
      <div className="absolute right-5 top-5 z-20"><ThemeToggle /></div>
      <div className="auth-layout relative z-10 mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:px-8 xl:gap-20">
        <div>
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}><Logo size="lg" /><p className="ml-14 text-sm font-medium text-muted-foreground">Upload → Clean → Generate</p></motion.div>
          <h1 className="mt-9 text-4xl font-extrabold leading-tight sm:text-5xl">
            {words.map((w, i) => <motion.span key={w} className="mr-3 inline-block" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.08, type: "spring", stiffness: 200, damping: 20 }}>{w}</motion.span>)}
            <motion.span className="inline-block text-brand" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, type: "spring" }}>Quotations</motion.span>
          </h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }} className="mt-5 max-w-md text-muted-foreground">Upload your Excel/CSV and custom template, let AI do the rest.</motion.p>
          <div className="mt-7 flex flex-wrap items-center gap-6 xl:gap-8">
            <ul className="space-y-2">
              {features.map((f, i) => (
                <motion.li key={f.label} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.9 + i * 0.12 }} whileHover={{ x: 4 }} className="flex items-center gap-2.5 py-1 text-sm font-semibold">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-soft text-brand"><f.icon className="h-4 w-4" /></span>{f.label}
                </motion.li>
              ))}
            </ul>
            <MiniDashboard />
          </div>
        </div>

        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, type: "spring", stiffness: 120 }} className="auth-card mx-auto w-full max-w-md rounded-3xl border border-brand/15 bg-card/90 p-7 shadow-auth backdrop-blur-xl sm:p-8">
          <div className="grid grid-cols-2 border-b border-border">
            {(["Login", "Sign Up"] as const).map((m) => (
              <MotionButton variant="unstyled" size="unstyled" key={m} onClick={() => setMode(m)} className={`relative pb-3 font-semibold ${mode === m ? "text-foreground" : "text-muted-foreground"}`}>
                {m}{mode === m && <motion.span layoutId="auth-tab" className="absolute inset-x-6 -bottom-px h-0.5 rounded bg-brand" transition={{ type: "spring", stiffness: 500, damping: 35 }} />}
              </MotionButton>
            ))}
          </div>
          <AnimatePresence mode="wait">
            <motion.form key={mode} onSubmit={submit} initial={{ opacity: 0, x: mode === "Login" ? -20 : 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: mode === "Login" ? 20 : -20 }} transition={{ duration: 0.12 }} className="mt-6 flex flex-col gap-4">
              <div className="text-center"><h2 className="text-2xl font-extrabold">{mode === "Login" ? "Welcome Back 👋" : "Create your account"}</h2><p className="mt-1 text-sm text-muted-foreground">{mode === "Login" ? "Sign in to continue to QuoteAI" : "Start generating quotations in minutes"}</p></div>
              {mode === "Sign Up" && <Field icon={User}><input required placeholder="Full Name" aria-label="Full Name" className="min-w-0 flex-1 bg-transparent text-sm outline-hidden" /></Field>}
              <Field icon={Mail}><input required type="email" placeholder="Email Address" aria-label="Email Address" className="min-w-0 flex-1 bg-transparent text-sm outline-hidden" /></Field>
              <Field icon={Lock}>
                <input required minLength={6} type={show ? "text" : "password"} placeholder="Password" aria-label="Password" className="min-w-0 flex-1 bg-transparent text-sm outline-hidden" />
                <MotionButton variant="unstyled" size="unstyled" type="button" aria-label="Show password" onClick={() => setShow((s) => !s)}>{show ? <EyeOff className="h-4 w-4 text-muted-foreground" /> : <Eye className="h-4 w-4 text-muted-foreground" />}</MotionButton>
              </Field>
              {mode === "Login" && (
                <div className="flex items-center justify-between text-sm">
                  <label className="flex items-center gap-2"><input type="checkbox" defaultChecked className="accent-brand" />Remember me</label>
                  <MotionButton variant="unstyled" size="unstyled" type="button" onClick={() => toast("Password reset link sent (demo)")} className="font-medium text-brand hover:underline">Forgot password?</MotionButton>
                </div>
              )}
              <MotionButton variant="unstyled" size="unstyled" {...press} disabled={loading} className="shimmer flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-brand py-3.5 font-bold text-brand-foreground shadow-brand">
                {loading ? "Please wait..." : mode === "Login" ? "Sign In" : "Create Account"} <ArrowRight className="h-4 w-4" />
              </MotionButton>
              <p className="text-center text-sm text-muted-foreground">or continue with</p>
              <div className="grid grid-cols-2 gap-3">
                <MotionButton variant="unstyled" size="unstyled" {...press} type="button" onClick={() => toast("Google sign-in will be connected soon")} className="flex items-center justify-center gap-2.5 rounded-xl border border-border bg-background px-3 py-2.5 text-sm font-medium text-foreground"><GoogleIcon />Google</MotionButton>
                <MotionButton variant="unstyled" size="unstyled" {...press} type="button" onClick={() => toast("Microsoft sign-in will be connected soon")} className="flex items-center justify-center gap-2.5 rounded-xl border border-border bg-background px-3 py-2.5 text-sm font-medium"><MsIcon />Microsoft</MotionButton>
              </div>
              <p className="text-center text-sm text-muted-foreground">
                {mode === "Login" ? "Don't have an account? " : "Already have an account? "}
                <MotionButton variant="unstyled" size="unstyled" type="button" onClick={() => setMode(mode === "Login" ? "Sign Up" : "Login")} className="font-semibold text-brand">{mode === "Login" ? "Sign up" : "Log in"}</MotionButton>
              </p>
            </motion.form>
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
