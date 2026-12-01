import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { PageHeader } from "@/components/quote/AppShell";
import { MotionButton, press } from "@/components/quote/motion";

export const Route = createFileRoute("/_app/settings")({
  head: () => ({ meta: [{ title: "Settings — QuoteAI" }, { name: "description", content: "Profile and company settings." }, { property: "og:title", content: "Settings — QuoteAI" }, { property: "og:description", content: "Profile and company settings." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Settings,
});

function Settings() {
  const fields = [["Full name", "John Doe"], ["Email", "john@kgtechno.com"], ["Company", "KG Technosystems"], ["GSTIN", "27ABCDE1234F1Z5"]];
  return (
    <>
      <PageHeader title="Settings" subtitle="Manage your profile and company details" />
      <form onSubmit={(e) => { e.preventDefault(); toast.success("Settings saved"); }} className="max-w-2xl rounded-lg border border-border bg-card p-6 shadow-card">
        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map(([l, v]) => (
            <label key={l} className="text-sm font-medium">{l}<input defaultValue={v} className="mt-1.5 w-full rounded-lg border border-border bg-surface px-3 py-2.5 outline-hidden focus:border-brand focus:ring-3 focus:ring-brand/20" /></label>
          ))}
        </div>
        <MotionButton variant="unstyled" size="unstyled" {...press} className="shimmer mt-6 rounded-lg bg-gradient-brand px-6 py-2.5 text-sm font-bold text-brand-foreground shadow-brand">Save changes</MotionButton>
      </form>
    </>
  );
}
