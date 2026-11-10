import { formatCurrency, formatDate, humanizeStatus } from "@/features/portal/domain/format";
import { getPortalData } from "@/features/portal/server/portal-service";

export default async function PaymentsPage() {
  const { payments } = await getPortalData("/portal/payments");
  const currency = payments[0]?.currency || "AUD";
  const total = payments.reduce((sum, payment) => sum + payment.amount, 0);
  const paid = payments.filter((payment) => payment.status === "paid").reduce((sum, payment) => sum + payment.amount, 0);
  return <div className="portal-page"><header className="portal-page-head"><div><span className="portal-eyebrow">Finance</span><h1>Payments</h1></div></header><section className="portal-payment-summary"><article className="portal-stat"><span>Total</span><strong>{formatCurrency(total,currency)}</strong></article><article className="portal-stat"><span>Paid</span><strong>{formatCurrency(paid,currency)}</strong></article><article className="portal-stat"><span>Remaining</span><strong>{formatCurrency(total-paid,currency)}</strong></article></section><section className="portal-section"><h2 className="portal-section-title">Schedule</h2>{payments.map((row) => <div className="portal-payment-row" key={row.id}><div><strong>{row.label}</strong><small>{row.paidAt ? `Paid ${formatDate(row.paidAt)}` : `Due ${formatDate(row.dueDate)}`}</small></div><strong>{formatCurrency(row.amount,row.currency)}</strong><div><span className="portal-status">{humanizeStatus(row.status)}</span>{row.checkoutUrl && row.status !== "paid" ? <a className="portal-payment-link" href={row.checkoutUrl} target="_blank" rel="noreferrer">Pay →</a> : null}</div></div>)}</section></div>;
}
