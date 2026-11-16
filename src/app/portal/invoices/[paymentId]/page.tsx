import { notFound } from "next/navigation";
import { formatCurrency, formatDate, humanizeStatus } from "@/features/portal/domain/format";
import { PrintInvoiceButton } from "@/features/portal/components/print-invoice-button";
import { getPortalData } from "@/features/portal/server/portal-service";
import "@/features/portal/styles/invoice.css";

export default async function InvoicePage({ params }: { params: Promise<{ paymentId: string }> }) {
  const { paymentId } = await params, data = await getPortalData(`/portal/invoices/${paymentId}`), payment = data.payments.find((item) => item.id === paymentId);
  if (!payment) notFound();
  const invoiceNumber = payment.invoiceNumber || payment.transferReference || `INV-${data.booking.reference}-${payment.id.slice(-6).toUpperCase()}`;
  return <div className="portal-page invoice-page"><header className="portal-page-head invoice-toolbar"><div><span className="portal-eyebrow">Client invoice</span><h1>{invoiceNumber}</h1></div><PrintInvoiceButton /></header><article className="invoice-sheet"><header><div><strong>Titan Carreon Productions</strong><span>Photography & cinematography</span></div><div><span>Invoice</span><b>{invoiceNumber}</b></div></header><section className="invoice-meta"><div><span>Bill to</span><strong>{data.client.primaryName}{data.client.partnerName ? ` & ${data.client.partnerName}` : ""}</strong><small>{data.client.email}</small></div><div><span>Booking</span><strong>{data.booking.reference}</strong><small>{data.booking.eventDate} · {data.booking.venue}</small></div><div><span>Due date</span><strong>{formatDate(payment.dueDate)}</strong><small>Status: {humanizeStatus(payment.status)}</small></div></section><section className="invoice-lines"><div><span>Description</span><span>Amount</span></div><div><strong>{payment.label}</strong><strong>{formatCurrency(payment.amount, payment.currency)}</strong></div></section><section className="invoice-total"><span>Total due</span><strong>{formatCurrency(payment.amount, payment.currency)}</strong></section><footer><div><span>Payment reference</span><strong>{payment.transferReference || data.booking.reference}</strong></div><p>Use this reference with one of the active payment methods in your client portal. This invoice is marked paid only after the studio confirms cleared funds.</p></footer></article></div>;
}
