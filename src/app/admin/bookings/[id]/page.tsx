import { notFound } from "next/navigation";
import { AdminRecordDetail } from "@/features/admin/components/admin-record-detail";
import { BookingRequestEditor } from "@/features/admin/components/booking-request-editor";
import { getAdminData } from "@/features/admin/server/admin-service";

export default async function BookingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params, data = await getAdminData(), record = data.bookingRequests.find((item) => item.id === id);
  if (!record) notFound();
  const project = data.projects.find((item) => item.bookingId === record.bookingId), client = data.clients.find((item) => item.id === record.clientId);
  const email = String(record.email || ""), phone = String(record.phone || "");
  return <AdminRecordDetail eyebrow={String(record.reference || "Booking request")} title={`${String(record.primaryName || "Client")}${record.partnerName ? ` & ${String(record.partnerName)}` : ""}`} status={String(record.status || "pending")} backHref="/admin/bookings" backLabel="Bookings" details={[{ label: "Event date", value: String(record.eventDate || "—") }, { label: "Venue", value: String(record.venue || "—") }, { label: "Location", value: String(record.location || "—") }, { label: "Collection", value: String(record.packageName || "—") }, { label: "Coverage", value: String(record.coverage || "—") }, { label: "Package amount", value: record.packageAmount ? new Intl.NumberFormat("en-AU", { style: "currency", currency: String(record.currency || "AUD") }).format(Number(record.packageAmount)) : "—" }, { label: "Email", value: email ? <a href={`mailto:${email}`}>{email}</a> : "—" }, { label: "Mobile number", value: phone ? <a href={`tel:${phone}`}>{phone}</a> : "—" }, { label: "Notes", value: String(record.message || "No additional notes") }]} related={[...(client ? [{ label: "Client", value: `${String(client.primaryName)} & ${String(client.partnerName || "")}` }] : []), ...(project ? [{ label: "Project", value: String(project.currentStage || project.id), href: `/admin/projects/${project.id}` }] : [])]}>{record.status === "needs_details" ? <BookingRequestEditor request={record} /> : null}</AdminRecordDetail>;
}
