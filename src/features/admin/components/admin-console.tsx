"use client";

import { FormEvent, useCallback, useState } from "react";
import Link from "next/link";
import { projectProgressForStage } from "@/shared/domain/project-workflow";
import { useAdminLiveData } from "./use-admin-live-data";
import { persistAdminToast, showAdminToast } from "./admin-toast";

type Row = Record<string, unknown>;
export type AdminData = { inquiries: Row[]; bookingRequests: Row[]; clients: Row[]; clientInvites: Row[]; bookings: Row[]; projects: Row[]; payments: Row[]; paymentMethods: Row[]; paymentProofs: Row[]; questionnaires: Row[]; contracts: Row[]; notifications: Row[]; emailDeliveries: Row[]; galleries: Row[]; galleryItems: Row[]; availability: Row[] };
export type AdminView = "dashboard" | "inquiries" | "bookings" | "access" | "projects" | "calendar" | "payments" | "delivery";

const text = (value: unknown) => typeof value === "string" ? value : "—";
const money = (value: unknown, currency: unknown) => new Intl.NumberFormat("en-AU", { style: "currency", currency: typeof currency === "string" ? currency : "AUD" }).format(Number(value) || 0);
const displayDate = (value: unknown) => typeof value === "string" && value ? new Intl.DateTimeFormat("en-AU", { day: "numeric", month: "short", year: "numeric" }).format(new Date(`${value.slice(0, 10)}T00:00:00`)) : "—";

const pageDetails: Record<AdminView, { eyebrow: string; title: string; copy: string }> = {
  dashboard: { eyebrow: "Studio operations", title: "Good day, Titan.", copy: "A live overview of leads, bookings, productions, payments, and private delivery." },
  inquiries: { eyebrow: "Sales pipeline", title: "Inquiries", copy: "Qualify new website inquiries and keep every lead moving." },
  bookings: { eyebrow: "Reservations", title: "Booking requests", copy: "Review requests and create complete client projects from approved dates." },
  access: { eyebrow: "Client accounts", title: "Portal access", copy: "Manage one-time invitations that connect clients to their private workspace." },
  projects: { eyebrow: "Production", title: "Project tracker", copy: "Move every celebration through planning, capture, editing, review, and delivery." },
  calendar: { eyebrow: "Scheduling", title: "Live availability", copy: "Control blocked dates and keep public booking availability accurate." },
  payments: { eyebrow: "Finance", title: "Payment schedules", copy: "Track bank-transfer instalments and confirm funds received by the studio." },
  delivery: { eyebrow: "Private media", title: "Gallery delivery", copy: "Publish protected films and images to the correct client portal." },
};

export function AdminConsole({ initial, view = "dashboard" }: { initial: AdminData; view?: AdminView }) {
  const [data, setData] = useState(initial);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const details = pageDetails[view];
  const updateLiveData = useCallback((name: keyof AdminData, rows: Row[]) => setData(current => ({ ...current, [name]: rows })), []);
  const liveStatus = useAdminLiveData(view, updateLiveData);

  const matches = (row: Row, statusKey: string, fields: unknown[]) => {
    const matchesQuery = !query || fields.some(field => text(field).toLowerCase().includes(query.toLowerCase()));
    const matchesStatus = statusFilter === "all" || text(row[statusKey]).toLowerCase() === statusFilter;
    return matchesQuery && matchesStatus;
  };
  const filteredInquiries = data.inquiries.filter(row => matches(row, "status", [row.reference, row.names, row.email, row.coverage, row.collection]));
  const filteredBookings = data.bookingRequests.filter(row => matches(row, "status", [row.reference, row.primaryName, row.partnerName, row.email, row.phone, row.venue, row.location, row.packageName]));
  const filteredInvites = data.clientInvites.filter(row => matches(row, "status", [row.email, row.clientId, row.deliveryStatus]));
  const filteredProjects = data.projects.filter(row => matches(row, "currentStage", [projectClientName(row, data.clients), row.latestUpdate, row.currentStage]));
  const filteredPayments = data.payments.filter(row => {
    const proof = data.paymentProofs.find(item => item.paymentId === row.id);
    const matchesQuery = !query || [row.label, row.transferReference, row.bookingId, proof?.fileName, paymentClientName(row, data.clients), paymentClientEmail(row, data.clients)].some(field => text(field).toLowerCase().includes(query.toLowerCase()));
    const matchesStatus = statusFilter === "all" || (statusFilter === "proof_submitted" ? proof?.status === "submitted" : text(row.status).toLowerCase() === statusFilter);
    return matchesQuery && matchesStatus;
  });
  const filteredGalleries = data.galleries.filter(row => matches(row, "status", [row.title, projectClientName(row, data.clients), row.status]));

  async function action(operation: string, payload: Row, refresh = liveStatus !== "live") {
    showAdminToast("Saving changes…", "info");
    try {
      const response = await fetch("/api/admin/operations", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ operation, ...payload }) });
      const result = await response.json() as { error?: string };
      if (!response.ok) { showAdminToast(result.error || "Unable to save.", "error"); return false; }
      if (refresh) { persistAdminToast("Changes saved successfully."); window.location.reload(); }
      else showAdminToast("Changes saved successfully.", "success");
      return true;
    } catch {
      showAdminToast("The studio could not be reached. Please try again.", "error");
      return false;
    }
  }

  return <div className="admin-workspace">
    <header className="admin-header"><div><span>{details.eyebrow}</span><h1>{details.title}</h1><p>{details.copy}</p></div><div className="admin-header-actions"><span className={`admin-live-status ${liveStatus}`}><i />{liveStatus === "live" ? "Live updates" : liveStatus === "connecting" ? "Connecting" : "Refresh fallback"}</span><a href="/" target="_blank">View website ↗</a></div></header>
    {view === "dashboard" ? <Dashboard data={data} /> : null}

    {view === "inquiries" ? <AdminSection title="Inquiry pipeline" copy="Update a lead as soon as the studio makes contact or confirms fit."><ModuleSummary items={[["New leads", data.inquiries.filter(row => row.status === "new").length], ["Contacted", data.inquiries.filter(row => row.status === "contacted").length], ["Qualified", data.inquiries.filter(row => row.status === "qualified").length], ["Total inquiries", data.inquiries.length]]} /><ModuleToolbar query={query} onQuery={setQuery} status={statusFilter} onStatus={setStatusFilter} count={filteredInquiries.length} placeholder="Search name, email, coverage or collection" options={[["new", "New"], ["contacted", "Contacted"], ["qualified", "Qualified"], ["closed", "Closed"]]} /><div className="admin-table admin-inquiry-table"><div className="admin-table-head"><span>Reference / couple</span><span>Date</span><span>Coverage</span><span>Collection</span><span>Status</span><span>Action</span></div>{filteredInquiries.map(row => <div className="admin-table-row" key={text(row.id)}><span><b>{text(row.reference)}</b><small>{text(row.names)} · {text(row.email)}</small></span><span>{displayDate(row.date)}</span><span>{text(row.coverage)}</span><span><b>{text(row.collection) === "" || text(row.collection) === "—" ? "Custom / not selected" : text(row.collection)}</b></span><Status value={row.status} /><select aria-label={`Update ${text(row.reference)} status`} defaultValue={text(row.status)} onChange={event => void action("inquiryStatus", { id: row.id, status: event.target.value })}><option value="new">New</option><option value="contacted">Contacted</option><option value="qualified">Qualified</option><option value="closed">Closed</option></select></div>)}{!filteredInquiries.length ? <Empty text="No inquiries match these filters." /> : null}</div></AdminSection> : null}

    {view === "bookings" ? <AdminSection title="Booking requests" copy="Each request shows the next action required before it can move forward."><ModuleSummary items={[["Needs details", data.bookingRequests.filter(row => row.status === "needs_details").length], ["Awaiting review", data.bookingRequests.filter(row => row.status === "pending").length], ["Approved", data.bookingRequests.filter(row => row.status === "approved").length], ["Requests", data.bookingRequests.length]]} /><ModuleToolbar query={query} onQuery={setQuery} status={statusFilter} onStatus={setStatusFilter} count={filteredBookings.length} placeholder="Search client, mobile, venue or package" options={[["needs_details", "Needs details"], ["pending", "Awaiting review"], ["approved", "Approved"], ["declined", "Declined"]]} /><div className="admin-card-grid">{filteredBookings.map(row => { const next = bookingNextStep(row, data); return <article className="admin-record has-detail-link" key={text(row.id)}><Link className="admin-record-card-link" href={`/admin/bookings/${encodeURIComponent(text(row.id))}`} aria-label={`Open booking ${text(row.reference)}`}><span>Open details</span></Link><div><Status value={row.status} /><small>{text(row.reference)}</small></div><h3>{text(row.primaryName)}{row.partnerName ? ` & ${text(row.partnerName)}` : ""}</h3><p>{text(row.email)} · {text(row.phone)}</p><p>{displayDate(row.eventDate)} · {text(row.location)}</p><p>{text(row.packageName)} · {text(row.coverage)}{row.packageAmount ? ` · ${money(row.packageAmount, row.currency)}` : ""}</p><div className="admin-record-next"><span>Next step</span><b>{next.label}</b><small>{next.detail}</small></div>{row.status === "pending" ? <div className="admin-actions"><button onClick={() => void action("bookingDecision", { id: row.id, decision: "approve" })}>Approve & create project</button><button className="secondary" onClick={() => void action("bookingDecision", { id: row.id, decision: "decline" })}>Decline</button></div> : null}</article>})}{!filteredBookings.length ? <Empty text="No booking requests match these filters." /> : null}</div></AdminSection> : null}

    {view === "access" ? <AdminSection title="Client access" copy="Invitations are sent automatically when bookings are approved. Use resend only when delivery fails or a client needs a new email."><ModuleSummary items={[["Pending activation", data.clientInvites.filter(row => row.status === "pending").length], ["Activated", data.clientInvites.filter(row => row.status === "accepted").length], ["Failed emails", data.clientInvites.filter(row => row.deliveryStatus === "failed").length], ["Client accounts", data.clients.length]]} /><ModuleToolbar query={query} onQuery={setQuery} status={statusFilter} onStatus={setStatusFilter} count={filteredInvites.length} placeholder="Search client email or ID" options={[["pending", "Pending"], ["accepted", "Activated"], ["expired", "Expired"]]} /><div className="admin-card-grid">{filteredInvites.map(row => <article className="admin-record has-detail-link" key={text(row.id)}><Link className="admin-record-card-link" href={`/admin/access/${encodeURIComponent(text(row.id))}`} aria-label={`Open access record for ${text(row.email)}`}><span>Open details</span></Link><div><Status value={row.status} /><small>Email: {text(row.deliveryStatus)}</small></div><h3>{text(row.email)}</h3><p>Client: {text(row.clientId)}</p>{row.status === "pending" ? <div className="admin-actions"><button onClick={() => void action("resendInvite", { id: row.id })}>Resend invitation</button><a className="admin-invite-link" href={`/activate?token=${encodeURIComponent(text(row.token))}`} target="_blank">Open activation link ↗</a></div> : null}</article>)}{!filteredInvites.length ? <Empty text="No client invitations match these filters." /> : null}</div></AdminSection> : null}

    {view === "projects" ? <AdminSection title="Production tracker" copy="Each project highlights the next client or studio action required."><ModuleSummary items={[["Planning", data.projects.filter(row => row.currentStage === "Planning").length], ["Editing", data.projects.filter(row => row.currentStage === "Editing").length], ["Client review", data.projects.filter(row => row.currentStage === "Review").length], ["Delivered", data.projects.filter(row => row.currentStage === "Delivered").length]]} /><ModuleToolbar query={query} onQuery={setQuery} status={statusFilter} onStatus={setStatusFilter} count={filteredProjects.length} placeholder="Search client or project update" options={[["planning", "Planning"], ["wedding captured", "Captured"], ["editing", "Editing"], ["review", "Review"], ["delivered", "Delivered"]]} /><div className="admin-card-grid">{filteredProjects.map(row => { const next = projectNextStep(row, data), progress = projectProgressForStage(row.currentStage); return <article className="admin-record has-detail-link" key={text(row.id)}><Link className="admin-record-card-link" href={`/admin/projects/${encodeURIComponent(text(row.id))}`} aria-label={`Open project ${text(row.id)}`}><span>Open details</span></Link><div><Status value={row.currentStage} /><small>{progress}% complete</small></div><h3>{projectClientName(row, data.clients)}</h3><p>{text(row.latestUpdate)}</p><div className="admin-progress"><span style={{ width: `${progress}%` }} /></div><div className="admin-record-next"><span>Next step</span><b>{next.label}</b><small>{next.detail}</small></div></article>})}{!filteredProjects.length ? <Empty text="No projects match these filters." /> : null}</div></AdminSection> : null}

    {view === "calendar" ? <AdminSection title="Studio calendar" copy="See confirmed events, pending requests, and blocked dates in one monthly view."><AdminCalendar bookings={data.bookings} requests={data.bookingRequests} availability={data.availability} onSave={(payload) => action("availability", payload, false)} /></AdminSection> : null}

    {view === "payments" ? <AdminSection title="Payment options & schedule" copy="Add multiple payment methods for clients, review uploaded transfer proofs, and confirm received instalments."><ModuleSummary items={[["Outstanding", data.payments.filter(row => row.status !== "paid").length], ["Overdue", data.payments.filter(row => row.status === "overdue").length], ["Received", money(data.payments.filter(row => row.status === "paid").reduce((total, row) => total + (Number(row.amount) || 0), 0), "AUD")], ["Proofs to review", data.paymentProofs.filter(row => row.status === "submitted").length]]} /><details className="admin-create-panel"><summary><span><b>Add payment method</b><small>Configure bank transfer, PayID, cash, or another manual option.</small></span><strong>＋</strong></summary><PaymentMethodForm action={action} /></details><h2 className="admin-subsection-title">Payment methods</h2><div className="admin-payment-method-grid">{data.paymentMethods.map(row => <article className="admin-record admin-payment-method" key={text(row.id)}><div><Status value={row.active ? "active" : "hidden"} /><small>{text(row.type).replaceAll("_", " ")}</small></div><h3>{text(row.name)}</h3>{paymentDetails(row).map((detail, index) => <p key={`${detail.label}-${index}`}><b>{detail.label}</b>{detail.value}</p>)}{row.instructions ? <p>{text(row.instructions)}</p> : null}<button className={row.active ? "secondary" : ""} onClick={() => void action("paymentMethodStatus", { id: row.id, active: !row.active })}>{row.active ? "Hide from clients" : "Show to clients"}</button></article>)}{!data.paymentMethods.length ? <Empty text="No payment options yet. Add the first option above." /> : null}</div><div className="admin-subsection-heading"><div><span>Client finance</span><h2>Instalments</h2></div><ModuleToolbar query={query} onQuery={setQuery} status={statusFilter} onStatus={setStatusFilter} count={filteredPayments.length} placeholder="Search client, payment, proof, or reference" options={[["proof_submitted", "Proof submitted"], ["scheduled", "Scheduled"], ["due", "Awaiting transfer"], ["paid", "Paid"], ["overdue", "Overdue"]]} compact /></div><div className="admin-table admin-payment-table"><div className="admin-table-head"><span>Payment</span><span>Client</span><span>Amount</span><span>Due</span><span>Status</span><span>Action</span></div>{filteredPayments.map(row => { const proof = data.paymentProofs.find(item => item.paymentId === row.id); return <div className="admin-table-row" key={text(row.id)}><span><b>{text(row.label)}</b><small>Reference: {text(row.transferReference || row.bookingId)}</small>{proof ? <small>Proof: {text(proof.fileName)}</small> : null}</span><span className="admin-payment-client"><b>{paymentClientName(row, data.clients)}</b><small>{paymentClientEmail(row, data.clients)}</small></span><span>{money(row.amount, row.currency)}</span><span>{displayDate(row.dueDate)}</span><Status value={proof?.status === "submitted" ? "proof submitted" : row.status} /><PaymentReviewAction payment={row} proof={proof} action={action} /></div>})}{!filteredPayments.length ? <Empty text="No instalments match these filters." /> : null}</div></AdminSection> : null}

    {view === "delivery" ? <AdminSection title="Private delivery" copy="Upload media, then open a gallery card to review its client, project, and delivered items."><ModuleSummary items={[["Galleries", data.galleries.length], ["Published", data.galleries.filter(row => row.status === "published").length], ["Drafts", data.galleries.filter(row => row.status === "draft").length], ["Media items", data.galleryItems.length]]} /><details className="admin-create-panel"><summary><span><b>Upload media</b><small>Add a private photo, film, or external media URL.</small></span><strong>＋</strong></summary><GalleryForm clients={data.clients} galleries={data.galleries} action={action} /></details><ModuleToolbar query={query} onQuery={setQuery} status={statusFilter} onStatus={setStatusFilter} count={filteredGalleries.length} placeholder="Search gallery or client" options={[["draft", "Draft"], ["published", "Published"], ["archived", "Archived"]]} /><div className="admin-card-grid">{filteredGalleries.map(row => <article className="admin-record has-detail-link" key={text(row.id)}><Link className="admin-record-card-link" href={`/admin/delivery/${encodeURIComponent(text(row.id))}`} aria-label={`Open gallery ${text(row.title)}`}><span>Open details</span></Link><div><Status value={row.status} /><small>{text(row.id)}</small></div><h3>{text(row.title)}</h3><p>{projectClientName(row, data.clients)}</p><p>{data.galleryItems.filter(item => item.galleryId === row.id).length} delivery items</p></article>)}{!filteredGalleries.length ? <Empty text="No galleries match these filters." /> : null}</div></AdminSection> : null}
  </div>;
}

function ModuleSummary({ items }: { items: Array<[string, string | number]> }) {
  return <div className="admin-module-summary">{items.map(([label, value]) => <article key={label}><span>{label}</span><strong>{value}</strong></article>)}</div>;
}

function ModuleToolbar({ query, onQuery, status, onStatus, count, placeholder, options, compact = false }: { query: string; onQuery: (value: string) => void; status: string; onStatus: (value: string) => void; count: number; placeholder: string; options: Array<[string, string]>; compact?: boolean }) {
  if (compact) return <div className="admin-payment-filter"><div className="admin-status-tabs" role="group" aria-label="Filter payments by status"><button className={status === "all" ? "active" : ""} type="button" aria-pressed={status === "all"} onClick={() => onStatus("all")}>All</button>{options.map(([value, label]) => <button className={status === value ? "active" : ""} type="button" aria-pressed={status === value} onClick={() => onStatus(value)} key={value}>{label}</button>)}</div><div className="admin-module-toolbar compact"><label><span className="admin-search-icon" aria-hidden="true">⌕</span><input type="search" value={query} onChange={event => onQuery(event.target.value)} placeholder={placeholder} aria-label={placeholder} /></label><small>{count} result{count === 1 ? "" : "s"}</small></div></div>;
  return <div className="admin-module-toolbar"><label><span className="admin-search-icon" aria-hidden="true">⌕</span><input type="search" value={query} onChange={event => onQuery(event.target.value)} placeholder={placeholder} aria-label={placeholder} /></label><select value={status} onChange={event => onStatus(event.target.value)} aria-label="Filter by status"><option value="all">All statuses</option>{options.map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select><small>{count} result{count === 1 ? "" : "s"}</small></div>;
}

function AdminCalendar({ bookings, requests, availability, onSave }: { bookings: Row[]; requests: Row[]; availability: Row[]; onSave: (payload: Row) => Promise<boolean> }) {
  const now = new Date();
  const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const [cursor, setCursor] = useState(() => new Date(now.getFullYear(), now.getMonth(), 1));
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [managedAvailability, setManagedAvailability] = useState(availability);
  const [saving, setSaving] = useState(false);
  const year = cursor.getFullYear(), month = cursor.getMonth();
  const leadingDays = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: Array<number | null> = [...Array.from({ length: leadingDays }, () => null), ...Array.from({ length: daysInMonth }, (_, index) => index + 1)];
  while (cells.length % 7) cells.push(null);
  const keyForDay = (day: number) => `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  const monthLabel = new Intl.DateTimeFormat("en-AU", { month: "long", year: "numeric" }).format(cursor);
  const selectedAvailability = managedAvailability.find(row => text(row.date).slice(0, 10) === selectedDate);
  const selectedBookings = bookings.filter(row => text(row.eventDate).slice(0, 10) === selectedDate);
  const selectedRequests = requests.filter(row => text(row.eventDate).slice(0, 10) === selectedDate && row.status === "pending");
  const selectedDateLocked = selectedBookings.length > 0 || selectedRequests.length > 0 || ["booked", "reserved"].includes(text(selectedAvailability?.status));
  const moveMonth = (amount: number) => setCursor(new Date(year, month + amount, 1));
  const resetToday = () => { setCursor(new Date(now.getFullYear(), now.getMonth(), 1)); setSelectedDate(todayKey); };
  async function saveDate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const payload = Object.fromEntries(new FormData(event.currentTarget));
    setSaving(true);
    const saved = await onSave(payload);
    setSaving(false);
    if (!saved) return;
    const status = text(payload.status), note = text(payload.note);
    setManagedAvailability(current => status === "available" ? current.filter(row => text(row.date).slice(0, 10) !== selectedDate) : [...current.filter(row => text(row.date).slice(0, 10) !== selectedDate), { id: `local-${selectedDate}`, date: selectedDate, status: "blocked", note }]);
  }

  return <div className="admin-calendar-layout"><section className="admin-calendar"><header><div><button type="button" onClick={() => moveMonth(-1)} aria-label="Previous month">←</button><button type="button" onClick={resetToday}>Today</button><button type="button" onClick={() => moveMonth(1)} aria-label="Next month">→</button></div><h3>{monthLabel}</h3><div className="admin-calendar-legend"><span className="confirmed">Confirmed</span><span className="pending">Pending</span><span className="blocked">Blocked</span></div></header><div className="admin-calendar-weekdays">{["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(day => <span key={day}>{day}</span>)}</div><div className="admin-calendar-grid">{cells.map((day, index) => {
    if (!day) return <span className="admin-calendar-blank" key={`blank-${index}`} />;
    const date = keyForDay(day), dayBookings = bookings.filter(row => text(row.eventDate).slice(0, 10) === date), dayRequests = requests.filter(row => text(row.eventDate).slice(0, 10) === date && row.status === "pending"), block = managedAvailability.find(row => text(row.date).slice(0, 10) === date && row.status === "blocked");
    const blockLabel = typeof block?.note === "string" && block.note.trim() ? block.note : "Blocked";
    return <button type="button" className={`${date === selectedDate ? "selected " : ""}${date === todayKey ? "today" : ""}`} onClick={() => setSelectedDate(date)} key={date}><time>{day}</time><span className="admin-calendar-events">{dayBookings.slice(0, 2).map(item => <i className="confirmed" key={`booking-${text(item.id)}`}>{text(item.reference)}</i>)}{dayRequests.slice(0, 1).map(item => <i className="pending" key={`request-${text(item.id)}`}>{text(item.primaryName)}</i>)}{block ? <i className="blocked">{blockLabel}</i> : null}{dayBookings.length + dayRequests.length + (block ? 1 : 0) > 3 ? <small>+ more</small> : null}</span></button>;
  })}</div></section><aside className="admin-calendar-side"><div><span>Selected date</span><h3>{displayDate(selectedDate)}</h3><p>{selectedBookings.length ? `${selectedBookings.length} confirmed event${selectedBookings.length === 1 ? "" : "s"}` : selectedRequests.length ? `${selectedRequests.length} request awaiting review` : selectedAvailability?.status === "blocked" ? "Studio unavailable" : "No event scheduled"}</p></div>{selectedBookings.map(item => <article key={text(item.id)}><Status value="confirmed" /><strong>{text(item.reference)}</strong><small>{text(item.venue)} · {text(item.location)}</small></article>)}{selectedRequests.map(item => <article key={text(item.id)}><Status value="pending" /><strong>{text(item.primaryName)} &amp; {text(item.partnerName)}</strong><small>{text(item.venue)} · booking request</small></article>)}{selectedDateLocked ? <div className="admin-calendar-locked"><b>Date protected</b><p>This date is connected to a confirmed event or active booking request. Manage it from the booking record.</p></div> : <form key={selectedDate} onSubmit={saveDate}><input type="hidden" name="date" value={selectedDate} /><label>Availability<select name="status" defaultValue={selectedAvailability?.status === "blocked" ? "blocked" : "available"}><option value="blocked">Block this date</option><option value="available">Mark available</option></select></label><label>Internal note<input name="note" defaultValue={typeof selectedAvailability?.note === "string" ? selectedAvailability.note : ""} placeholder="Travel, personal, second team…" /></label><button disabled={saving}>{saving ? "Saving…" : selectedAvailability?.status === "blocked" ? "Update date" : "Save availability"}</button></form>}</aside></div>;
}

function Dashboard({ data }: { data: AdminData }) {
  const openRequests = data.bookingRequests.filter(row => row.status === "pending" || row.status === "needs_details");
  const quickActions = [
    ["Review bookings", "/admin/bookings", String(openRequests.length), "BK"],
    ["Update projects", "/admin/projects", String(data.projects.length), "PR"],
    ["Upload delivery", "/admin/delivery", String(data.galleries.length), "UP"],
    ["Manage payments", "/admin/payments", String(data.payments.filter(row => row.status !== "paid").length), "PY"],
    ["Block a date", "/admin/calendar", String(data.availability.length), "CA"],
    ["Client access", "/admin/access", String(data.clientInvites.filter(row => row.status === "pending").length), "CL"],
  ];
  const pipeline = [
    ["Request", openRequests.length],
    ["Planning", data.projects.filter(row => row.currentStage === "Planning").length],
    ["Captured", data.projects.filter(row => row.currentStage === "Wedding captured").length],
    ["Editing", data.projects.filter(row => row.currentStage === "Editing").length],
    ["Review", data.projects.filter(row => row.currentStage === "Review").length],
    ["Delivered", data.projects.filter(row => row.currentStage === "Delivered").length],
  ];
  const attention = [
    { label: "Booking requests", detail: `${openRequests.length} need attention`, href: "/admin/bookings", urgent: openRequests.length > 0 },
    { label: "Overdue payments", detail: `${data.payments.filter(row => row.status === "overdue").length} require follow-up`, href: "/admin/payments", urgent: data.payments.some(row => row.status === "overdue") },
    { label: "Portal invitations", detail: `${data.clientInvites.filter(row => row.status === "pending").length} pending activation`, href: "/admin/access", urgent: false },
    { label: "Email delivery", detail: `${data.emailDeliveries.filter(row => row.status === "failed").length} failed messages`, href: "/admin/access", urgent: data.emailDeliveries.some(row => row.status === "failed") },
  ];
  const upcoming = [...data.bookings].filter(row => typeof row.eventDate === "string" && row.eventDate >= new Date().toISOString().slice(0, 10)).sort((a, b) => text(a.eventDate).localeCompare(text(b.eventDate))).slice(0, 4);
  const recent = [...data.notifications].sort((a, b) => text(b.createdAt).localeCompare(text(a.createdAt))).slice(0, 5);
  return <>
    <section className="admin-quick-access" aria-labelledby="admin-quick-access-title"><header><div><span>Shortcuts</span><h2 id="admin-quick-access-title">Quick access</h2></div><p>Jump directly to your most-used studio actions.</p></header><div>{quickActions.map(([label, href, count, icon]) => <Link href={href} key={href}><b>{icon}</b><span>{label}</span><small>{count}</small></Link>)}</div></section>
    <section className="admin-metrics"><article><span>Open requests</span><b>{openRequests.length}</b></article><article><span>Ready for review</span><b>{data.bookingRequests.filter(row => row.status === "pending").length}</b></article><article><span>Active projects</span><b>{data.projects.length}</b></article><article><span>Outstanding payments</span><b>{data.payments.filter(row => row.status !== "paid").length}</b></article></section>
    <section className="admin-dashboard-grid"><article className="admin-dashboard-panel attention"><header><div><span>Today</span><h2>Needs attention</h2></div><small>{attention.filter(item => item.urgent).length} priority</small></header><div>{attention.map(item => <Link href={item.href} key={item.label} className={item.urgent ? "urgent" : ""}><i /><span><b>{item.label}</b><small>{item.detail}</small></span><strong>→</strong></Link>)}</div></article><article className="admin-dashboard-panel upcoming"><header><div><span>Schedule</span><h2>Upcoming events</h2></div><Link href="/admin/calendar">Calendar →</Link></header><div>{upcoming.length ? upcoming.map(item => <article key={text(item.id)}><time>{displayDate(item.eventDate)}</time><div><b>{text(item.reference)}</b><small>{text(item.venue)} · {text(item.location)}</small></div></article>) : <p>No upcoming confirmed events.</p>}</div></article></section>
    <section className="admin-pipeline"><header><div><span>Workflow</span><h2>Production pipeline</h2></div><Link href="/admin/projects">View all projects →</Link></header><div>{pipeline.map(([stage, count], index) => <Link href={stage === "Request" ? "/admin/bookings" : "/admin/projects"} key={String(stage)}><span>{String(index + 1).padStart(2, "0")}</span><b>{count}</b><strong>{stage}</strong></Link>)}</div></section>
    <section className="admin-dashboard-panel activity"><header><div><span>Latest</span><h2>Client activity</h2></div><Link href="/admin/access">Client access →</Link></header><div>{recent.length ? recent.map(item => <article key={text(item.id)}><i className={item.read ? "read" : ""} /><div><b>{text(item.title)}</b><small>{text(item.message)}</small></div><time>{displayDate(item.createdAt)}</time></article>) : <p>No client activity yet.</p>}</div></section>
  </>;
}

function AdminSection({ title, copy, children }: { title: string; copy: string; children: React.ReactNode }) { return <section className="admin-section"><header><div><span>Manage</span><h2>{title}</h2></div><p>{copy}</p></header>{children}</section>; }
function Status({ value }: { value: unknown }) { return <span className={`admin-status ${text(value).toLowerCase().replaceAll(" ", "-")}`}>{text(value).replaceAll("_", " ")}</span>; }
function Empty({ text: textValue }: { text: string }) { return <div className="admin-empty">{textValue}</div>; }
function projectClientName(row: Row, clients: Row[]) { const client = clients.find((item) => item.id === row.clientId); return client ? `${text(client.primaryName)}${client.partnerName ? ` & ${text(client.partnerName)}` : ""}` : "Client project"; }
function paymentClientName(row: Row, clients: Row[]) { const client = clients.find(item => item.id === row.clientId); return client ? `${text(client.primaryName)}${client.partnerName ? ` & ${text(client.partnerName)}` : ""}` : "Unknown client"; }
function paymentClientEmail(row: Row, clients: Row[]) { const client = clients.find(item => item.id === row.clientId); return client ? text(client.email) : "—"; }
function bookingNextStep(row: Row, data: AdminData) {
  if (row.status === "needs_details") return { label: "Complete booking details", detail: "Add the missing date, venue, or collection before review." };
  if (row.status === "pending") return { label: "Review and approve", detail: "Confirm availability and create the client workspace." };
  if (row.status === "declined") return { label: "No action required", detail: "This request was declined." };
  const invite = data.clientInvites.find(item => item.clientId === row.clientId);
  if (invite?.status === "pending") return { label: "Client activation", detail: invite.deliveryStatus === "failed" ? "Invitation delivery failed—resend it from Client access." : "Waiting for the client to activate their portal." };
  const contract = data.contracts.find(item => item.bookingId === row.bookingId);
  if (contract?.status === "awaiting_signature") return { label: "Contract signature", detail: "The client needs to sign their agreement." };
  const questionnaire = data.questionnaires.find(item => item.bookingId === row.bookingId);
  if (questionnaire && questionnaire.status !== "submitted") return { label: "Planning questionnaire", detail: "Waiting for the client’s planning details." };
  const payment = data.payments.find(item => item.bookingId === row.bookingId && item.status !== "paid");
  if (payment) return { label: "Payment follow-up", detail: `${text(payment.label)} is ${text(payment.status).replaceAll("_", " ")}.` };
  return { label: "Onboarding complete", detail: "Continue managing this celebration from Projects." };
}
function projectNextStep(row: Row, data: AdminData) {
  const contract = data.contracts.find(item => item.bookingId === row.bookingId);
  if (contract?.status === "awaiting_signature") return { label: "Contract signature", detail: "Waiting for the client’s signature." };
  const questionnaire = data.questionnaires.find(item => item.bookingId === row.bookingId);
  if (questionnaire && questionnaire.status !== "submitted") return { label: "Questionnaire", detail: "Client planning details are still required." };
  const payment = data.payments.find(item => item.bookingId === row.bookingId && item.status !== "paid");
  if (payment) return { label: "Confirm payment", detail: `${text(payment.label)} is ${text(payment.status).replaceAll("_", " ")}.` };
  const gallery = data.galleries.find(item => item.projectId === row.id && item.status === "published");
  if (row.currentStage === "Delivered" && !gallery) return { label: "Publish delivery", detail: "Create the client’s private gallery." };
  if (row.currentStage === "Delivered" && gallery) return { label: "Project complete", detail: "The final gallery is available to the client." };
  return { label: `Advance from ${text(row.currentStage)}`, detail: "Post the next production update when work progresses." };
}
function paymentDetails(row: Row) { return Array.isArray(row.details) ? row.details.filter((detail): detail is { label: string; value: string } => Boolean(detail && typeof detail === "object" && "label" in detail && "value" in detail && typeof detail.label === "string" && typeof detail.value === "string")) : []; }
function PaymentMethodForm({ action }: { action: (operation: string, payload: Row) => Promise<boolean> }) {
  const [methodType, setMethodType] = useState("bank_transfer");
  const fields: Record<string, Array<{ label: string; placeholder: string }>> = {
    bank_transfer: [{ label: "Account name", placeholder: "Titan Carreon Productions" }, { label: "BSB", placeholder: "000-000" }, { label: "Account number", placeholder: "00000000" }],
    payid: [{ label: "PayID email or phone", placeholder: "payments@titancarreonfilms.com" }, { label: "Account name", placeholder: "Titan Carreon Productions" }],
    paypal: [{ label: "PayPal email", placeholder: "payments@titancarreonfilms.com" }],
  };
  const displayPlaceholders: Record<string, string> = { bank_transfer: "Business bank account", payid: "Studio PayID", paypal: "PayPal", cash: "Cash payment", other: "Other payment option" };
  return <form className="admin-method-form" onSubmit={event => { event.preventDefault(); void action("paymentMethodCreate", Object.fromEntries(new FormData(event.currentTarget))); }}>
    <div className="admin-method-form-head"><div><span>Client payment options</span><h3>Add a payment method</h3></div><p>Examples include bank transfer, PayID, PayPal, cash, or another manual arrangement.</p></div>
    <div className="admin-method-fields"><label>Payment option name<input name="name" required placeholder={displayPlaceholders[methodType]} /></label><label>Payment method<select name="type" value={methodType} onChange={event => setMethodType(event.target.value)}><option value="bank_transfer">Bank transfer</option><option value="payid">PayID</option><option value="paypal">PayPal</option><option value="cash">Cash</option><option value="other">Other</option></select></label></div>
    {fields[methodType]?.length ? <div className="admin-method-detail-grid">{fields[methodType].map((field, index) => <label key={field.label}>{field.label}<input type="hidden" name={`detail${index + 1}Label`} value={field.label} /><input name={`detail${index + 1}Value`} placeholder={field.placeholder} required /></label>)}</div> : null}
    {methodType === "other" ? <div className="admin-method-detail-grid"><label>Detail name<input name="detail1Label" placeholder="e.g. Payment account" required /></label><label>Detail to show clients<input name="detail1Value" placeholder="Enter the payment detail" required /></label></div> : null}
    <label>{methodType === "cash" ? "Cash payment instructions" : "Instructions for the client"}<textarea name="instructions" required={methodType === "cash"} placeholder={methodType === "cash" ? "Explain when and where the cash payment should be made." : "Use the payment reference shown on your instalment."} /></label><button>Add payment method</button>
  </form>;
}
function PaymentReviewAction({ payment, proof, action }: { payment: Row; proof?: Row; action: (operation: string, payload: Row) => Promise<boolean> }) {
  if (proof?.status === "submitted") return <div className="admin-proof-review"><a href={`/api/admin/payment-proofs/${encodeURIComponent(text(proof.id))}`} target="_blank">View proof ↗</a><button type="button" onClick={() => void action("paymentProofDecision", { proofId: proof.id, decision: "approve" })}>Approve & mark paid</button><details><summary>Reject</summary><form onSubmit={event => { event.preventDefault(); void action("paymentProofDecision", { proofId: proof.id, decision: "reject", ...Object.fromEntries(new FormData(event.currentTarget)) }); }}><input name="rejectionReason" required maxLength={500} placeholder="Reason for rejection" /><button>Send back</button></form></details></div>;
  if (proof) return <div className="admin-proof-result"><a href={`/api/admin/payment-proofs/${encodeURIComponent(text(proof.id))}`} target="_blank">View proof ↗</a><Status value={proof.status} /><small>{proof.status === "rejected" ? "Waiting for replacement" : "Review completed"}</small></div>;
  return <div className="admin-payment-action"><form onSubmit={event => { event.preventDefault(); const values = Object.fromEntries(new FormData(event.currentTarget)); void action("paymentUpdate", { id: payment.id, ...values }); }}><select name="status" defaultValue={text(payment.status)}><option value="scheduled">Scheduled</option><option value="due">Awaiting transfer</option><option value="paid">Paid / received</option><option value="overdue">Overdue</option></select><button>Save status</button></form></div>;
}
function GalleryForm({ clients, galleries, action }: { clients: Row[]; galleries: Row[]; action: (operation: string, payload: Row) => Promise<boolean> }) {
  const [uploadStatus, setUploadStatus] = useState("");
  const [galleryId, setGalleryId] = useState("");
  const selectedGallery = galleries.find(row => row.id === galleryId);
  const selectedClient = clients.find(row => row.id === selectedGallery?.clientId);
  const uploadError = (message: string) => { setUploadStatus(message); showAdminToast(message, "error"); };
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget, values = Object.fromEntries(new FormData(form)), file = (form.elements.namedItem("file") as HTMLInputElement).files?.[0];
    let storagePath = "", type = file?.type.startsWith("image/") ? "photo" : "video";
    if (file) {
      setUploadStatus("Preparing secure upload…");
      const signed = await fetch("/api/admin/uploads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fileName: file.name, contentType: file.type, size: file.size }) });
      const upload = await signed.json() as { uploadUrl?: string; storagePath?: string; type?: string; error?: string };
      if (!signed.ok || !upload.uploadUrl || !upload.storagePath) return uploadError(upload.error || "Unable to prepare upload.");
      setUploadStatus("Uploading private media…");
      const uploaded = await fetch(upload.uploadUrl, { method: "PUT", headers: { "Content-Type": file.type }, body: file });
      if (!uploaded.ok) return uploadError("Upload failed. Confirm Firebase Storage CORS and try again.");
      storagePath = upload.storagePath; type = upload.type || type;
    }
    if (!storagePath && !values.playbackUrl) return uploadError("Choose a file or enter an external media URL.");
    setUploadStatus("Publishing to the client portal…");
    await action("galleryItem", { ...values, storagePath, type });
  }
  if (!galleries.length) return <Empty text="No delivery records are available. Approve a booking to create one automatically." />;
  return <form className="admin-inline-form delivery" onSubmit={submit}><label>Delivery record<select name="galleryId" value={galleryId} onChange={event => setGalleryId(event.target.value)} required><option value="">Select delivery record</option>{galleries.map(row => <option key={text(row.id)} value={text(row.id)}>{text(row.title)}</option>)}</select></label><input type="hidden" name="clientId" value={typeof selectedGallery?.clientId === "string" ? selectedGallery.clientId : ""} /><div className="admin-form-readonly"><span>Client</span><strong>{selectedClient ? `${text(selectedClient.primaryName)}${selectedClient.partnerName ? ` & ${text(selectedClient.partnerName)}` : ""}` : "Select a delivery record"}</strong></div><label>Item title<input name="title" required placeholder="Wedding highlight" /></label><label>Private image or video<input name="file" type="file" accept="image/*,video/*" /></label><label>Or external media URL<input name="playbackUrl" type="url" /></label><button>Upload &amp; publish</button>{uploadStatus ? <p className="admin-form-status">{uploadStatus}</p> : null}</form>;
}
