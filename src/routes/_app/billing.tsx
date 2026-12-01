import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/quote/AppShell";
import { PlanCards } from "@/components/quote/PlanCards";

export const Route = createFileRoute("/_app/billing")({
  head: () => ({ meta: [{ title: "Billing — QuoteAI" }, { name: "description", content: "Manage your QuoteAI plan." }, { property: "og:title", content: "Billing — QuoteAI" }, { property: "og:description", content: "Manage your QuoteAI plan." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: () => (<><PageHeader title="Billing" subtitle="Your plan, usage and upgrades" /><PlanCards /></>),
});
