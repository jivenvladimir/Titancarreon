import { getPortalData } from "@/features/portal/server/portal-service";
import { daysUntil, formatCurrency, formatDate, humanizeStatus } from "@/features/portal/domain/format";

export default async function PortalOverviewPage() {
  const { client, booking, payments, questionnaire, project, contract, gallery } = await getPortalData("/portal");
  const total = payments.reduce((sum, payment) => sum + payment.amount, 0);
  const nextPayment = payments.find((payment) => payment.status !== "paid");
  const questionnaireComplete = questionnaire.status === "submitted";
  const contractComplete = contract?.status === "signed";
  const reservationComplete = payments[0]?.status === "paid";
  const delivered = project.currentStage === "Delivered";
  const guide = [
    { title: "Portal activated", detail: "Your secure account is ready.", href: "/portal/profile", complete: true },
    { title: "Sign your agreement", detail: contractComplete ? "Agreement signed." : "Review and sign the studio agreement.", href: "/portal/contract", complete: contractComplete },
    { title: "Complete questionnaire", detail: questionnaireComplete ? "Planning details submitted." : "Share the people, timing, and details that matter.", href: "/portal/questionnaire", complete: questionnaireComplete },
    { title: "Reservation payment", detail: reservationComplete ? "Reservation payment received." : "Use your reference to complete the first transfer.", href: "/portal/payments", complete: reservationComplete },
    { title: "Follow production", detail: delivered ? "Your project has been delivered." : `Current stage: ${project.currentStage}.`, href: gallery?.status === "published" ? "/portal/gallery" : "/portal/project", complete: delivered },
  ];
  const guideComplete = guide.filter(step => step.complete).length;
  const actions = [
    ...(!questionnaireComplete ? [{ title: "Wedding questionnaire", detail: questionnaire.status === "in_progress" ? "Continue" : "12 min", href: "/portal/questionnaire", status: "Required" }] : []),
    ...(nextPayment ? [{ title: "Next payment", detail: `Due ${formatDate(nextPayment.dueDate)}`, href: "/portal/payments", status: humanizeStatus(nextPayment.status) }] : []),
  ];
  return (
    <div className="portal-page">
      <header className="portal-page-head"><div><span className="portal-eyebrow">Overview</span><h1>Hi, {client.firstName}.</h1></div></header>
      <section className="portal-summary-grid">
        <article className="portal-panel dark"><div className="portal-panel-head"><div><span className="portal-eyebrow">Project</span><h2>{project.currentStage}</h2></div><span className="portal-status">On track</span></div><p className="portal-muted">{project.latestUpdate}</p><div className="portal-progress-track"><span style={{ width: `${project.progress}%` }} /></div><div className="portal-progress-meta"><span>{project.progress}% complete</span><a href="/portal/project">Timeline →</a></div></article>
        <article className="portal-panel"><span className="portal-eyebrow">Event</span><p className="portal-date">{formatDate(booking.eventDate)}</p><p className="portal-muted">{booking.venue}<br />{booking.location}</p><span className="portal-status">{humanizeStatus(booking.status)}</span></article>
      </section>
      <section className="portal-stat-grid">
        <article className="portal-stat"><span>Collection</span><strong>{booking.packageName}</strong></article>
        <article className="portal-stat"><span>Next payment</span><strong>{nextPayment ? formatCurrency(nextPayment.amount, nextPayment.currency) : "Paid in full"}<br />{nextPayment ? <small>{formatDate(nextPayment.dueDate)}</small> : null}</strong></article>
        <article className="portal-stat"><span>Days remaining</span><strong>{daysUntil(booking.eventDate)}</strong><small>{formatCurrency(total, payments[0]?.currency || "AUD")} total</small></article>
      </section>
      <section className="portal-section portal-guide"><div className="portal-guide-head"><div><span className="portal-eyebrow">Your journey</span><h2 className="portal-section-title">Next steps</h2></div><strong>{guideComplete} of {guide.length} complete</strong></div><div className="portal-guide-progress"><span style={{ width: `${guideComplete / guide.length * 100}%` }} /></div><ol>{guide.map((step, index) => { const current = !step.complete && guide.slice(0, index).every(item => item.complete); return <li className={step.complete ? "complete" : current ? "current" : "upcoming"} key={step.title}><span>{step.complete ? "✓" : index + 1}</span><div><strong>{step.title}</strong><small>{step.detail}</small></div><a href={step.href}>{step.complete ? "View" : current ? "Do this next →" : "Preview"}</a></li>; })}</ol></section>
      <section className="portal-section"><span className="portal-eyebrow">Next</span><h2 className="portal-section-title">{actions.length ? "To do" : "All done"}</h2><div className="portal-actions">{actions.map((action) => <a className="portal-action" href={action.href} key={action.title}><div><strong>{action.title}</strong><small>{action.detail}</small></div><span>{action.status} →</span></a>)}</div></section>
    </div>
  );
}
