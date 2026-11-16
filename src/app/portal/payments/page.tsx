import { formatCurrency, formatDate, humanizeStatus } from "@/features/portal/domain/format";
import { getPortalData } from "@/features/portal/server/portal-service";
import { PaymentProofUpload } from "@/features/portal/components/payment-proof-upload";
import "@/features/portal/styles/payments.css";

export default async function PaymentsPage() {
  const { booking, payments, paymentMethods, paymentProofs } = await getPortalData("/portal/payments");
  const currency = payments[0]?.currency || "AUD";
  const total = payments.reduce((sum, payment) => sum + payment.amount, 0);
  const paid = payments.filter((payment) => payment.status === "paid").reduce((sum, payment) => sum + payment.amount, 0);

  return <div className="portal-page">
    <header className="portal-page-head"><div><span className="portal-eyebrow">Finance</span><h1>Payments</h1></div></header>
    <section className="portal-payment-summary"><article className="portal-stat"><span>Total</span><strong>{formatCurrency(total, currency)}</strong></article><article className="portal-stat"><span>Paid</span><strong>{formatCurrency(paid, currency)}</strong></article><article className="portal-stat"><span>Remaining</span><strong>{formatCurrency(total - paid, currency)}</strong></article></section>
    <section className="portal-transfer-panel">
      <div><span className="portal-eyebrow">Payment options</span><h2>Pay the studio directly</h2><p>Choose any available method and use the reference shown beside your instalment. The studio will update the status after confirming receipt.</p></div>
      {paymentMethods.length ? <div className="portal-method-list">{paymentMethods.map((method) => <article className="portal-method-card" key={method.id}><div><span>{method.type.replaceAll("_", " ")}</span><h3>{method.name}</h3></div>{method.details.length ? <dl>{method.details.map((detail, index) => <div key={`${detail.label}-${index}`}><dt>{detail.label}</dt><dd>{detail.value}</dd></div>)}</dl> : null}{method.instructions ? <p>{method.instructions}</p> : null}</article>)}</div> : <div className="portal-transfer-pending"><strong>Payment options are being confirmed.</strong><p>Please contact the studio before making a payment.</p></div>}
    </section>
    <section className="portal-section"><h2 className="portal-section-title">Schedule</h2>{payments.map((row, index) => {
      const reference = row.transferReference || `${booking.reference}-${String(index + 1).padStart(2, "0")}`;
      const proof = paymentProofs.find(item => item.paymentId === row.id) || null;
      return <div className="portal-payment-row with-proof" key={row.id}><div><strong>{row.label}</strong><small>{row.paidAt ? `Paid ${formatDate(row.paidAt)}` : `Due ${formatDate(row.dueDate)}`}</small><small className="portal-transfer-reference">Reference: {reference}</small></div><strong>{formatCurrency(row.amount, row.currency)}</strong><div><span className="portal-status">{humanizeStatus(row.status)}</span><a className="portal-payment-link" href={`/portal/invoices/${row.id}`}>View invoice →</a></div><PaymentProofUpload payment={row} proof={proof} /></div>;
    })}</section>
  </div>;
}
