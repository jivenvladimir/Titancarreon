import { notFound } from "next/navigation";
import { AdminRecordDetail } from "@/features/admin/components/admin-record-detail";
import { getAdminData } from "@/features/admin/server/admin-service";

export default async function GalleryDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params, data = await getAdminData(), gallery = data.galleries.find((item) => item.id === id);
  if (!gallery) notFound();
  const client = data.clients.find((item) => item.id === gallery.clientId), project = data.projects.find((item) => item.id === gallery.projectId), items = data.galleryItems.filter((item) => item.galleryId === id).sort((a, b) => Number(a.sortOrder || 0) - Number(b.sortOrder || 0));
  return <AdminRecordDetail eyebrow="Private delivery" title={String(gallery.title || "Client gallery")} status={String(gallery.status || "draft")} backHref="/admin/delivery" backLabel="Delivery" details={[{ label: "Client", value: client ? `${String(client.primaryName)} & ${String(client.partnerName || "")}` : "—" }, { label: "Items", value: String(items.length) }, { label: "Downloads", value: gallery.downloadEnabled ? "Enabled" : "Disabled" }, { label: "Expiry", value: String(gallery.expiresAt || "No expiry") }]} related={project ? [{ label: "Project", value: String(project.currentStage || project.id), href: `/admin/projects/${project.id}` }] : []}><section className="admin-gallery-detail"><header><span>Delivered media</span><h2>Gallery items</h2></header>{items.length ? <div>{items.map((item, index) => <article key={String(item.id)}><b>{String(index + 1).padStart(2, "0")}</b><div><strong>{String(item.title || "Untitled item")}</strong><span>{String(item.type || "media")} · {item.storagePath ? "Private upload" : "External media"}</span></div></article>)}</div> : <p>No media has been uploaded to this gallery.</p>}</section></AdminRecordDetail>;
}
