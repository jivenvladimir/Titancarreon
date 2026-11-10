import { PortalShell } from "@/features/portal/components/portal-shell";
import { requireClient } from "@/features/auth/server/session";
import "@/features/portal/styles/portal.css";

export const dynamic = "force-dynamic";

export default async function PortalLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const access = await requireClient("/portal");
  const clientName = access.client.firstName || access.user.name || access.user.email || "Client";
  const coupleName = [access.client.primaryName, access.client.partnerName].filter(Boolean).join(" & ");
  return <PortalShell clientName={clientName} coupleName={coupleName}>{children}</PortalShell>;
}
