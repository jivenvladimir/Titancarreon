"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const sections = [
  {
    key: "start",
    label: "Getting started",
    title: "From request to delivery",
    intro: "Follow this studio workflow for every new client.",
    steps: [
      ["Review the booking", "Confirm the event date, collection, and client details before approval.", "/admin/bookings"],
      ["Approve and invite", "Approval creates the client, project, payment schedule, contract, questionnaire, delivery record, and portal invitation.", "/admin/bookings"],
      ["Track production", "Open the project to see the next required step and post client-facing updates.", "/admin/projects"],
      ["Confirm payments", "Review transfer proofs or update an instalment after funds arrive.", "/admin/payments"],
      ["Publish the delivery", "Attach final photos and films to the automatically created delivery record.", "/admin/delivery"],
    ],
  },
  {
    key: "workflows",
    label: "Workflow map",
    title: "How records move through the system",
    intro: "Each workflow shows the handoff between the studio, the automated system, and the client.",
    steps: [],
  },
  {
    key: "bookings",
    label: "Bookings & access",
    title: "Turn a request into a client workspace",
    intro: "The booking module is the starting point for confirmed work.",
    steps: [
      ["Complete missing details", "Requests marked Needs details must have a valid date, venue, location, email, and collection."],
      ["Approve the request", "Use Approve & create project only after confirming availability."],
      ["Check invitation delivery", "The portal invitation is sent automatically. Failed emails appear under Client access.", "/admin/access"],
      ["Resend when necessary", "Open the client access record to resend an activation email."],
    ],
  },
  {
    key: "projects",
    label: "Projects",
    title: "Keep every production moving",
    intro: "Each project displays its current stage and the next client or studio action.",
    steps: [
      ["Open the project", "Click a project card to upload the client PDF contract, then manage the questionnaire, payments, gallery, and activity together.", "/admin/projects"],
      ["Update the stage", "Progress is calculated automatically from Planning, Captured, Editing, Review, and Delivered."],
      ["Write a client update", "Saving a production update also creates a portal notification for the client."],
    ],
  },
  {
    key: "payments",
    label: "Payments",
    title: "Manage manual transfers safely",
    intro: "Clients cannot mark their own instalments as paid.",
    steps: [
      ["Configure payment options", "Add bank transfer, PayID, PayPal, cash, or another manual method."],
      ["Review submitted proof", "Use the Proof submitted tab to securely preview a receipt or transfer confirmation.", "/admin/payments"],
      ["Approve or reject", "Approval marks the instalment paid. Rejection requires a reason and asks the client for a replacement."],
    ],
  },
  {
    key: "delivery",
    label: "Calendar & delivery",
    title: "Protect dates and release final work",
    intro: "Booking dates and private deliveries stay connected to their records.",
    steps: [
      ["Manage availability", "Block unavailable dates in the calendar. Confirmed and reserved dates are protected.", "/admin/calendar"],
      ["Select a delivery record", "Every approved booking creates a draft delivery automatically.", "/admin/delivery"],
      ["Upload and publish", "The first successful media upload publishes the gallery and notifies the client."],
    ],
  },
] as const;

const workflows = [
  { title: "Booking and portal access", steps: [["client", "Client submits booking"], ["admin", "Studio reviews details"], ["admin", "Admin approves request"], ["system", "System creates all records"], ["system", "Invitation email is sent"], ["client", "Client activates portal"]] },
  { title: "Client onboarding", steps: [["client", "Client signs contract"], ["client", "Client completes questionnaire"], ["client", "Client pays reservation"], ["admin", "Admin confirms payment"], ["system", "Project checklist updates"]] },
  { title: "Manual payment", steps: [["client", "Client transfers funds"], ["client", "Client uploads proof"], ["system", "Proof appears for review"], ["admin", "Admin approves or rejects"], ["system", "Client is notified"]] },
  { title: "Production and delivery", steps: [["admin", "Admin changes project stage"], ["system", "Progress updates automatically"], ["system", "Client receives update"], ["admin", "Admin uploads final media"], ["system", "Gallery publishes"], ["client", "Client views delivery"]] },
] as const;

export function AdminGuide() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<(typeof sections)[number]["key"]>("start");
  const section = sections.find(item => item.key === active) || sections[0];

  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  return <>
    <button className="admin-guide-trigger" type="button" onClick={() => setOpen(true)}><span>?</span><b>Help &amp; guide</b></button>
    {open ? <div className="admin-guide-overlay" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setOpen(false); }}><section className="admin-guide-dialog" role="dialog" aria-modal="true" aria-labelledby="admin-guide-title"><header><div><span>Studio manual</span><h2 id="admin-guide-title">Admin guide</h2></div><button type="button" onClick={() => setOpen(false)} aria-label="Close admin guide">×</button></header><div className="admin-guide-layout"><nav aria-label="Guide sections">{sections.map(item => <button className={active === item.key ? "active" : ""} type="button" onClick={() => setActive(item.key)} key={item.key}>{item.label}</button>)}</nav><article><span>How it works</span><h3>{section.title}</h3><p>{section.intro}</p>{active === "workflows" ? <><div className="admin-workflow-legend"><span className="admin">Admin action</span><span className="system">Automatic</span><span className="client">Client action</span></div><div className="admin-workflow-map">{workflows.map(workflow => <section key={workflow.title}><h4>{workflow.title}</h4><div>{workflow.steps.map(([actor, label], index) => <div className={`admin-workflow-step ${actor}`} key={label}><span>{actor}</span><strong>{label}</strong>{index < workflow.steps.length - 1 ? <i>→</i> : null}</div>)}</div></section>)}</div></> : <ol>{section.steps.map(([title, detail, href], index) => <li key={title}><i>{index + 1}</i><div><strong>{title}</strong><p>{detail}</p>{href ? <Link href={href} onClick={() => setOpen(false)}>Open module →</Link> : null}</div></li>)}</ol>}</article></div><footer><small>Tip: red navigation badges indicate records that need attention.</small><button type="button" onClick={() => setOpen(false)}>Done</button></footer></section></div> : null}
  </>;
}
