"use client";

export function PrintInvoiceButton() {
  return <button className="invoice-print-button" type="button" onClick={() => window.print()}>Print / save PDF</button>;
}
