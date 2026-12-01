import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Eye, EyeOff, Lock, Mail, Rocket, ShieldCheck, User, Zap } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Logo } from "@/components/quote/Logo";
import { ThemeToggle } from "@/components/quote/ThemeToggle";
import { press } from "@/components/quote/motion";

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
      <motion.div className="absolute -right-40 -top-40 h-[520px] w-[720px] rounded-[45%] bg-gradient-brand opacity-90" animate={{ rotate: [0, 8, 0], x: [0, -20, 0] }} transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }} />
      <motion.div className="absolute -right-24 -top-56 h-[480px] w-[640px] rounded-[42%] bg-ink" animate={{ rotate: [0, -6, 0], y: [0, 16, 0] }} transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }} />
      <motion.div className="absolute -bottom-48 -left-40 h-[420px] w-[820px] rounded-[45%] bg-gradient-brand opacity-90" animate={{ rotate: [0, -5, 0], x: [0, 24, 0] }} transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }} />
      <motion.div className="absolute -bottom-60 -left-20 h-[400px] w-[700px] rounded-[42%] bg-ink" animate={{ rotate: [0, 6, 0], y: [0, -12, 0] }} transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }} />
    </div>
  );
}

function Laptop() {
  return (
    <motion.div animate={{ y: [0, -14, 0] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }} style={{ transformPerspective: 1000, rotateY: -16, rotateX: 6 }} className="w-72 sm:w-80">
      <div className="rounded-t-xl border-4 border-b-0 border-ink bg-ink p-1.5">
        <div className="flex aspect-[16/10] gap-1.5 overflow-hidden rounded-md bg-white p-1.5">
          <div className="w-1/5 rounded bg-ink p-1">{[0, 1, 2, 3].map((i) => <div key={i} className={`mt-1 h-1.5 rounded ${i === 0 ? "bg-brand" : "bg-ink-muted/40"}`} />)}</div>
          <div className="flex flex-1 gap-1.5">
            <div className="flex-1 space-y-1.5 rounded bg-neutral-100 p-1.5"><div className="h-8 rounded border border-dashed border-brand/60" /><div className="h-2 rounded bg-brand" /><div className="h-5 rounded bg-white" /></div>
            <div className="flex-1 rounded bg-neutral-100 p-1.5"><div className="h-full rounded bg-white p-1">{[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="mt-1 h-0.5 rounded bg-neutral-300" />)}</div></div>
          </div>
        </div>
      </div>
      <div className="mx-auto h-3 w-[112%] -translate-x-[5%] rounded-b-2xl bg-gradient-to-b from-neutral-300 to-neutral-400" />
    </motion.div>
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
    <div className="relative min-h-screen overflow-hidden bg-surface">
      <Waves />
      <div className="absolute right-5 top-5 z-20"><ThemeToggle /></div>
      <div className="relative z-10 mx-auto grid min-h-screen max-w-7xl items-center gap-10 px-5 py-16 lg:grid-cols-2 lg:px-10">
        <div>
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}><Logo size="lg" /><p className="ml-14 text-sm font-medium text-muted-foreground">Upload → Clean → Generate</p></motion.div>
          <h1 className="mt-10 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            {words.map((w, i) => <motion.span key={w} className="mr-3 inline-block" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.08, type: "spring", stiffness: 200, damping: 20 }}>{w}</motion.span>)}
            <motion.span className="inline-block bg-gradient-brand bg-clip-text text-transparent" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, type: "spring" }}>Quotations</motion.span>
          </h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }} className="mt-5 max-w-md text-muted-foreground">Upload your Excel/CSV and custom template, let AI do the rest.</motion.p>
          <div className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-center">
            <ul className="space-y-3">
              {features.map((f, i) => (
                <motion.li key={f.label} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.9 + i * 0.12 }} whileHover={{ x: 4 }} className="flex items-center gap-3 rounded-full bg-card/80 py-1.5 pl-1.5 pr-4 text-sm font-medium shadow-card backdrop-blur-md">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-soft text-brand"><f.icon className="h-4 w-4" /></span>{f.label}
                </motion.li>
              ))}
            </ul>
            <Laptop />
          </div>
        </div>

        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, type: "spring", stiffness: 120 }} className="mx-auto w-full max-w-md rounded-3xl border border-border/60 bg-card/75 p-7 shadow-card backdrop-blur-md sm:p-9">
          <div className="grid grid-cols-2 border-b border-border">
            {(["Login", "Sign Up"] as const).map((m) => (
              <button key={m} onClick={() => setMode(m)} className={`relative pb-3 font-semibold ${mode === m ? "text-foreground" : "text-muted-foreground"}`}>
                {m}{mode === m && <motion.span layoutId="auth-tab" className="absolute inset-x-6 -bottom-px h-0.5 rounded bg-brand" transition={{ type: "spring", stiffness: 500, damping: 35 }} />}
              </button>
            ))}
          </div>
          <AnimatePresence mode="wait">
            <motion.form key={mode} onSubmit={submit} initial={{ opacity: 0, x: mode === "Login" ? -20 : 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: mode === "Login" ? 20 : -20 }} transition={{ duration: 0.22 }} className="mt-7 space-y-4">
              <div className="text-center"><h2 className="text-2xl font-extrabold">{mode === "Login" ? "Welcome Back 👋" : "Create your account"}</h2><p className="mt-1 text-sm text-muted-foreground">{mode === "Login" ? "Sign in to continue to QuoteAI" : "Start generating quotations in minutes"}</p></div>
              {mode === "Sign Up" && <Field icon={User}><input required placeholder="Full Name" aria-label="Full Name" className="min-w-0 flex-1 bg-transparent text-sm outline-hidden" /></Field>}
              <Field icon={Mail}><input required type="email" placeholder="Email Address" aria-label="Email Address" className="min-w-0 flex-1 bg-transparent text-sm outline-hidden" /></Field>
              <Field icon={Lock}>
                <input required minLength={6} type={show ? "text" : "password"} placeholder="Password" aria-label="Password" className="min-w-0 flex-1 bg-transparent text-sm outline-hidden" />
                <button type="button" aria-label="Show password" onClick={() => setShow((s) => !s)}>{show ? <EyeOff className="h-4 w-4 text-muted-foreground" /> : <Eye className="h-4 w-4 text-muted-foreground" />}</button>
              </Field>
              {mode === "Login" && (
                <div className="flex items-center justify-between text-sm">
                  <label className="flex items-center gap-2"><input type="checkbox" defaultChecked className="accent-brand" />Remember me</label>
                  <button type="button" onClick={() => toast("Password reset link sent (demo)")} className="font-medium text-brand hover:underline">Forgot password?</button>
                </div>
              )}
              <motion.button {...press} disabled={loading} className="shimmer flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-brand py-3.5 font-bold text-brand-foreground shadow-brand">
                {loading ? "Please wait..." : mode === "Login" ? "Sign In" : "Create Account"} <ArrowRight className="h-4 w-4" />
              </motion.button>
              <p className="text-center text-sm text-muted-foreground">or continue with</p>
              <div className="grid grid-cols-2 gap-3">
                <motion.button {...press} type="button" onClick={() => toast("Google sign-in will be connected soon")} className="flex items-center justify-center gap-2.5 rounded-xl border border-[#747775] bg-[#FFFFFF] px-3 py-2.5 text-sm font-medium text-[#1F1F1F]"><GoogleIcon />Google</motion.button>
                <motion.button {...press} type="button" onClick={() => toast("Microsoft sign-in will be connected soon")} className="flex items-center justify-center gap-2.5 rounded-xl border border-border bg-background px-3 py-2.5 text-sm font-medium"><MsIcon />Microsoft</motion.button>
              </div>
              <p className="text-center text-sm text-muted-foreground">
                {mode === "Login" ? "Don't have an account? " : "Already have an account? "}
                <button type="button" onClick={() => setMode(mode === "Login" ? "Sign Up" : "Login")} className="font-semibold text-brand">{mode === "Login" ? "Sign up" : "Log in"}</button>
              </p>
            </motion.form>
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
