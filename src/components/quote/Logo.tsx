export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <path d="M8 4h17l7 7v25H8z" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
      <path d="M14 16h12M14 22h8M14 28h6" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <path d="M31 24l1.6 3.6L36 29l-3.4 1.4L31 34l-1.6-3.6L26 29l3.4-1.4z" fill="var(--brand)" />
    </svg>
  );
}
export function Logo({ dark = false, size = "md" }: { dark?: boolean; size?: "md" | "lg" }) {
  return (
    <div className={`flex items-center gap-2 ${dark ? "text-ink-foreground" : "text-foreground"}`}>
      <LogoMark className={size === "lg" ? "h-12 w-12" : "h-8 w-8"} />
      <span className={`font-extrabold tracking-tight ${size === "lg" ? "text-3xl" : "text-lg"}`}>
        Quote<span className="text-brand">AI</span>
      </span>
    </div>
  );
}
