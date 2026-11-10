"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";

type Row = Record<string, unknown>;
export type AdminData = { inquiries: Row[]; bookingRequests: Row[]; clients: Row[]; clientInvites: Row[]; bookings: Row[]; projects: Row[]; payments: Row[]; galleries: Row[]; galleryItems: Row[]; availability: Row[] };
export type AdminView = "dashboard" | "inquiries" | "bookings" | "access" | "projects" | "calendar" | "payments" | "delivery";

const text = (value: unknown) => typeof value === "string" ? value : "—";
const money = (value: unknown, currency: unknown) => new Intl.NumberFormat("en-AU", { style: "currency", currency: typeof currency === "string" ? currency : "AUD" }).format(Number(value) || 0);

const pageDetails: Record<AdminView, { eyebrow: string; title: string; copy: string }> = {
  dashboard: { eyebrow: "Studio operations", title: "Good day, Titan.", copy: "A live overview of leads, bookings, productions, payments, and private delivery." },
  inquiries: { eyebrow: "Sales pipeline", title: "Inquiries", copy: "Qualify new website inquiries and keep every lead moving." },
  bookings: { eyebrow: "Reservations", title: "Booking requests", copy: "Review requests and create complete client projects from approved dates." },
  access: { eyebrow: "Client accounts", title: "Portal access", copy: "Manage one-time invitations that connect clients to their private workspace." },
  projects: { eyebrow: "Production", title: "Project tracker", copy: "Move every celebration through planning, capture, editing, review, and delivery." },
  calendar: { eyebrow: "Scheduling", title: "Live availability", copy: "Control blocked dates and keep public booking availability accurate." },
  payments: { eyebrow: "Finance", title: "Payment schedules", copy: "Track instalments and attach secure checkout links for outstanding balances." },
  delivery: { eyebrow: "Private media", title: "Gallery delivery", copy: "Publish protected films and images to the correct client portal." },
};

export function AdminConsole({ initial, view = "dashboard" }: { initial: AdminData; view?: AdminView }) {
  const data = initial;
  const [message, setMessage] = useState("");
  const details = pageDetails[view];

  async function action(operation: string, payload: Row) {
    setMessage("Saving changes…");
    const response = await fetch("/api/admin/operations", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ operation, ...payload }) });
    const result = await response.json() as { error?: string };
    if (!response.ok) { setMessage(result.error || "Unable to save."); return; }
    setMessage("Saved. Refreshing the studio workspace…");
    window.location.reload();
  }

  async function submitAvailability(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await action("availability", Object.fromEntries(new FormData(event.currentTarget)));
  }

  return <div className="admin-workspace">
    <header className="admin-header"><div><span>{details.eyebrow}</span><h1>{details.title}</h1><p>{details.copy}</p></div><a href="/" target="_blank">View website ↗</a></header>
    {message ? <div className="admin-toast">{message}</div> : null}

    {view === "dashboard" ? <Dashboard data={data} /> : null}

    {view === "inquiries" ? <AdminSection title="Inquiry pipeline" copy="Update a lead as soon as the studio makes contact or confirms fit."><div className="admin-table"><div className="admin-table-head"><span>Reference / couple</span><span>Date</span><span>Coverage</span><span>Status</span><span>Action</span></div>{data.inquiries.map(row => <div className="admin-table-row" key={text(row.id)}><span><b>{text(row.reference)}</b><small>{text(row.names)} · {text(row.email)}</small></span><span>{text(row.date)}</span><span>{text(row.coverage)}</span><Status value={row.status} /><select defaultValue={text(row.status)} onChange={event => void action("inquiryStatus", { id: row.id, status: event.target.value })}><option value="new">New</option><option value="contacted">Contacted</option><option value="qualified">Qualified</option><option value="closed">Closed</option></select></div>)}</div></AdminSection> : null}

    {view === "bookings" ? <AdminSection title="Booking requests" copy="Approval creates the client, booking, project, contract, payment schedule, and portal records."><div className="admin-card-grid">{data.bookingRequests.map(row => <article className="admin-record" key={text(row.id)}><div><Status value={row.status} /><small>{text(row.reference)}</small></div><h3>{text(row.primaryName)} &amp; {text(row.partnerName)}</h3><p>{text(row.eventDate)} · {text(row.venue)}, {text(row.location)}</p><p>{text(row.packageName)} · {text(row.coverage)}</p>{row.status === "pending" ? <div className="admin-actions"><button onClick={() => void action("bookingDecision", { id: row.id, decision: "approve" })}>Approve & create project</button><button className="secondary" onClick={() => void action("bookingDecision", { id: row.id, decision: "decline" })}>Decline</button></div> : null}</article>)}{!data.bookingRequests.length ? <Empty text="No booking requests yet." /> : null}</div></AdminSection> : null}

    {view === "access" ? <AdminSection title="Client access" copy="Share each activation link privately. The client chooses a password and receives portal access."><div className="admin-card-grid">{data.clientInvites.map(row => <article className="admin-record" key={text(row.id)}><div><Status value={row.status} /><small>Portal invitation</small></div><h3>{text(row.email)}</h3><p>Client: {text(row.clientId)}</p>{row.status === "pending" ? <a className="admin-invite-link" href={`/activate?token=${encodeURIComponent(text(row.token))}`} target="_blank">Open activation link ↗</a> : null}</article>)}{!data.clientInvites.length ? <Empty text="Invitations appear after a booking is approved." /> : null}</div></AdminSection> : null}

    {view === "projects" ? <AdminSection title="Production tracker" copy="Save a new stage, progress percentage, and client-facing update together."><div className="admin-card-grid">{data.projects.map(row => <form className="admin-record" key={text(row.id)} onSubmit={event => { event.preventDefault(); const values = Object.fromEntries(new FormData(event.currentTarget)); void action("projectUpdate", { id: row.id, ...values }); }}><div><Status value={row.currentStage} /><small>{Number(row.progress) || 0}% complete</small></div><h3>{text(row.id)}</h3><label>Stage<select name="currentStage" defaultValue={text(row.currentStage)}><option>Planning</option><option>Wedding captured</option><option>Editing</option><option>Review</option><option>Delivered</option></select></label><label>Progress<input name="progress" type="number" min="0" max="100" defaultValue={Number(row.progress) || 0} /></label><label>Client update<textarea name="latestUpdate" defaultValue={text(row.latestUpdate)} /></label><button>Save & notify client</button></form>)}</div></AdminSection> : null}

    {view === "calendar" ? <AdminSection title="Live availability" copy="Block studio dates manually. Public booking requests reserve dates automatically."><form className="admin-inline-form" onSubmit={submitAvailability}><label>Date<input type="date" name="date" required /></label><label>Status<select name="status"><option value="blocked">Blocked</option><option value="available">Available / remove hold</option></select></label><label>Note<input name="note" placeholder="Travel, personal, second team…" /></label><button>Update calendar</button></form><div className="admin-chips">{data.availability.map(row => <span key={text(row.id)}><b>{text(row.date)}</b> {text(row.status)}</span>)}</div></AdminSection> : null}

    {view === "payments" ? <AdminSection title="Payment schedule" copy="Record payment state and attach checkout links from your chosen payment provider."><div className="admin-table admin-payment-table"><div className="admin-table-head"><span>Payment</span><span>Amount</span><span>Due</span><span>Status</span><span>Action</span></div>{data.payments.map(row => <div className="admin-table-row" key={text(row.id)}><span><b>{text(row.label)}</b><small>{text(row.bookingId)}</small></span><span>{money(row.amount, row.currency)}</span><span>{text(row.dueDate)}</span><Status value={row.status} /><form className="admin-payment-action" onSubmit={event => { event.preventDefault(); const values = Object.fromEntries(new FormData(event.currentTarget)); void action("paymentUpdate", { id: row.id, ...values }); }}><select name="status" defaultValue={text(row.status)}><option value="scheduled">Scheduled</option><option value="due">Due</option><option value="paid">Paid</option><option value="overdue">Overdue</option></select><input name="checkoutUrl" type="url" defaultValue={typeof row.checkoutUrl === "string" ? row.checkoutUrl : ""} placeholder="Checkout URL" /><button>Save</button></form></div>)}</div></AdminSection> : null}

    {view === "delivery" ? <AdminSection title="Private delivery" copy="Publish private gallery links or uploaded media to a specific client."><GalleryForm clients={data.clients} galleries={data.galleries} action={action} /><div className="admin-card-grid">{data.galleries.map(row => <article className="admin-record" key={text(row.id)}><div><Status value={row.status} /><small>{text(row.id)}</small></div><h3>{text(row.title)}</h3><p>{data.galleryItems.filter(item => item.galleryId === row.id).length} delivery items</p></article>)}</div></AdminSection> : null}
  </div>;
}

function Dashboard({ data }: { data: AdminData }) {
  const modules = [
    ["Inquiries", "/admin/inquiries", `${data.inquiries.filter(row => row.status === "new").length} new leads`],
    ["Bookings", "/admin/bookings", `${data.bookingRequests.filter(row => row.status === "pending").length} awaiting review`],
    ["Client access", "/admin/access", `${data.clientInvites.filter(row => row.status === "pending").length} pending invitations`],
    ["Projects", "/admin/projects", `${data.projects.length} active productions`],
    ["Calendar", "/admin/calendar", `${data.availability.length} managed dates`],
    ["Payments", "/admin/payments", `${data.payments.filter(row => row.status !== "paid").length} outstanding items`],
    ["Delivery", "/admin/delivery", `${data.galleries.length} private galleries`],
  ];
  return <>
    <section className="admin-metrics"><article><span>New inquiries</span><b>{data.inquiries.filter(row => row.status === "new").length}</b></article><article><span>Pending requests</span><b>{data.bookingRequests.filter(row => row.status === "pending").length}</b></article><article><span>Active projects</span><b>{data.projects.length}</b></article><article><span>Outstanding payments</span><b>{data.payments.filter(row => row.status !== "paid").length}</b></article></section>
    <AdminSection title="Workspace modules" copy="Open a focused workspace for each part of the studio operation."><div className="admin-module-grid">{modules.map(([label, href, detail], index) => <Link href={href} key={href}><span>0{index + 1}</span><h3>{label}</h3><p>{detail}</p><b>Open workspace →</b></Link>)}</div></AdminSection>
  </>;
}

function AdminSection({ title, copy, children }: { title: string; copy: string; children: React.ReactNode }) { return <section className="admin-section"><header><div><span>Manage</span><h2>{title}</h2></div><p>{copy}</p></header>{children}</section>; }
function Status({ value }: { value: unknown }) { return <span className={`admin-status ${text(value).toLowerCase().replaceAll(" ", "-")}`}>{text(value).replaceAll("_", " ")}</span>; }
function Empty({ text: textValue }: { text: string }) { return <div className="admin-empty">{textValue}</div>; }
function GalleryForm({ clients, galleries, action }: { clients: Row[]; galleries: Row[]; action: (operation: string, payload: Row) => Promise<void> }) { return <form className="admin-inline-form delivery" onSubmit={event => { event.preventDefault(); const values = Object.fromEntries(new FormData(event.currentTarget)); void action("galleryItem", values); }}><label>Client<select name="clientId" required><option value="">Select client</option>{clients.map(row => <option key={text(row.id)} value={text(row.id)}>{text(row.primaryName)} &amp; {text(row.partnerName)}</option>)}</select></label><label>Existing gallery<select name="galleryId"><option value="">Create new gallery</option>{galleries.map(row => <option key={text(row.id)} value={text(row.id)}>{text(row.title)}</option>)}</select></label><label>Item title<input name="title" required placeholder="Wedding highlight" /></label><label>Secure video or image URL<input name="playbackUrl" type="url" required /></label><button>Publish delivery</button></form>; }
