import { createFileRoute, Outlet } from "@tanstack/react-router";
import { AppShell } from "@/components/quote/AppShell";

export const Route = createFileRoute("/_app")({
  component: () => (
    <AppShell>
      <Outlet />
    </AppShell>
  ),
});
