import { notFound } from "next/navigation";
import { AdminRecordDetail } from "@/features/admin/components/admin-record-detail";
import { getAdminData } from "@/features/admin/server/admin-service";

export default async function AccessDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params, data = await getAdminData(), invite = data.clientInvites.find((item) => item.id === id);
  if (!invite) notFound();
  const client = data.clients.find((item) => item.id === invite.clientId), project = data.projects.find((item) => item.clientId === invite.clientId);
  return <AdminRecordDetail eyebrow="Client access" title={String(invite.email || "Portal invitation")} status={String(invite.status || "pending")} backHref="/admin/access" backLabel="Client access" details={[{ label: "Delivery", value: String(invite.deliveryStatus || "Not sent") }, { label: "Client", value: client ? `${String(client.primaryName)} & ${String(client.partnerName || "")}` : String(invite.clientId || "—") }, { label: "Mobile number", value: String(client?.phone || "—") }, { label: "Portal account", value: client?.userId ? "Activated" : "Awaiting activation" }, { label: "Notification preference", value: String(client?.notificationPreference || "—") }]} related={project ? [{ label: "Project", value: String(project.currentStage || project.id), href: `/admin/projects/${project.id}` }] : []} />;
}
