"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const sections = [
  { key: "start", label: "Getting started", title: "Welcome to your private portal", intro: "Everything for your booking, planning, payments, progress, and final delivery lives here.", steps: [
    ["Review your booking", "Check the event date, venue, collection, and coverage saved by the studio.", "/portal/booking"],
    ["Sign the agreement", "Read the studio terms and submit your electronic signature.", "/portal/contract"],
    ["Complete planning", "Share your story, timeline, important people, and creative direction.", "/portal/questionnaire"],
    ["Follow payments", "View instalments, transfer references, payment options, and invoices.", "/portal/payments"],
    ["Track and receive", "Follow production updates and open your private gallery when it is published.", "/portal/project"],
  ] },
  { key: "workflow", label: "Your journey", title: "How your project moves forward", intro: "This map shows what you complete, what the studio handles, and what the system updates automatically.", steps: [] },
  { key: "planning", label: "Planning", title: "Complete your onboarding tasks", intro: "Your contract and questionnaire give the studio what it needs to prepare your celebration.", steps: [
    ["Contract", "Open the agreement, confirm the details, enter your full name, and sign.", "/portal/contract"],
    ["Questionnaire", "You can save progress before submitting your final answers.", "/portal/questionnaire"],
    ["Profile", "Keep your email, phone number, names, and notification preference current.", "/portal/profile"],
  ] },
  { key: "payments", label: "Payments", title: "Pay by transfer and submit proof", intro: "The studio confirms every manual payment after reviewing the transfer.", steps: [
    ["Choose a payment option", "Use one of the bank, PayID, PayPal, cash, or other options supplied by the studio."],
    ["Use the correct reference", "Copy the reference shown beside the instalment so the studio can identify it."],
    ["Upload payment proof", "Attach a receipt, screenshot, or PDF after completing the transfer.", "/portal/payments"],
    ["Wait for confirmation", "The studio will approve the proof or explain why a replacement is needed."],
  ] },
  { key: "delivery", label: "Updates & gallery", title: "Follow production and receive your work", intro: "Studio updates and final media remain protected inside your portal.", steps: [
    ["Project timeline", "See whether your project is in planning, captured, editing, review, or delivered.", "/portal/project"],
    ["Updates", "Read payment confirmations, production notes, and gallery notifications.", "/portal/notifications"],
    ["Private gallery", "Watch or download available photos and films after the studio publishes them.", "/portal/gallery"],
  ] },
] as const;

const journey = [
  { title: "Portal onboarding", steps: [["you", "Activate account"], ["you", "Sign contract"], ["you", "Complete questionnaire"], ["system", "Tasks update"], ["studio", "Studio reviews details"]] },
  { title: "Payments", steps: [["you", "Transfer payment"], ["you", "Upload proof"], ["studio", "Studio reviews proof"], ["system", "Status updates"], ["you", "Receive confirmation"]] },
  { title: "Production", steps: [["studio", "Studio captures event"], ["studio", "Editing begins"], ["system", "Progress updates"], ["you", "Receive studio updates"], ["studio", "Final gallery is published"], ["you", "View delivery"]] },
] as const;

export function PortalGuide() {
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
    <button className="portal-guide-trigger" type="button" onClick={() => setOpen(true)}><span>?</span><b>Help &amp; guide</b></button>
    {open ? <div className="portal-help-guide-overlay" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setOpen(false); }}><section className="portal-help-guide-dialog" role="dialog" aria-modal="true" aria-labelledby="portal-help-guide-title"><header><div><span>Client manual</span><h2 id="portal-help-guide-title">Portal guide</h2></div><button type="button" onClick={() => setOpen(false)} aria-label="Close portal guide">×</button></header><div className="portal-help-guide-layout"><nav aria-label="Guide sections">{sections.map(item => <button className={active === item.key ? "active" : ""} type="button" onClick={() => setActive(item.key)} key={item.key}>{item.label}</button>)}</nav><article><span>How it works</span><h3>{section.title}</h3><p>{section.intro}</p>{active === "workflow" ? <><div className="portal-journey-legend"><span className="you">Your action</span><span className="studio">Studio action</span><span className="system">Automatic</span></div><div className="portal-journey-map">{journey.map(workflow => <section key={workflow.title}><h4>{workflow.title}</h4><div>{workflow.steps.map(([actor, label], index) => <div className={`portal-journey-step ${actor}`} key={label}><span>{actor === "you" ? "You" : actor}</span><strong>{label}</strong>{index < workflow.steps.length - 1 ? <i>→</i> : null}</div>)}</div></section>)}</div></> : <ol>{section.steps.map(([title, detail, href], index) => <li key={title}><i>{index + 1}</i><div><strong>{title}</strong><p>{detail}</p>{href ? <Link href={href} onClick={() => setOpen(false)}>Open page →</Link> : null}</div></li>)}</ol>}</article></div><footer><small>Need personal help? Email hello@titancarreonfilms.com.</small><button type="button" onClick={() => setOpen(false)}>Done</button></footer></section></div> : null}
  </>;
}
