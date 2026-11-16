"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import type { PaymentProofRecord, PaymentRecord } from "../domain/models";

function ProofPreview({ proof }: { proof: PaymentProofRecord }) {
  const url = `/api/portal/payment-proofs/${encodeURIComponent(proof.id)}`;
  if (proof.contentType.startsWith("image/")) return <a className="portal-proof-preview" href={url} target="_blank" aria-label={`Open ${proof.fileName}`}><img src={url} alt={`Uploaded payment proof: ${proof.fileName}`} /><span>Open full image ↗</span></a>;
  return <a className="portal-proof-document" href={url} target="_blank">View uploaded PDF ↗</a>;
}

export function PaymentProofUpload({ payment, proof }: { payment: PaymentRecord; proof: PaymentProofRecord | null }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  if (payment.status === "paid" || proof?.status === "approved") return <div className="portal-proof-state approved"><div><strong>Payment confirmed</strong>{proof ? <small>{proof.fileName}</small> : null}</div>{proof ? <ProofPreview proof={proof} /> : null}</div>;
  if (proof?.status === "submitted") return <div className="portal-proof-state submitted"><div><strong>Proof under review</strong><small>{proof.fileName}</small></div><ProofPreview proof={proof} /></div>;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget, file = (form.elements.namedItem("proof") as HTMLInputElement).files?.[0], note = String(new FormData(form).get("note") || "");
    if (!file) { setMessage("Choose a proof-of-payment file."); return; }
    setPending(true); setMessage("Preparing secure upload…");
    try {
      const prepared = await fetch("/api/portal/payment-proofs/uploads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ paymentId: payment.id, fileName: file.name, contentType: file.type, size: file.size }) });
      const upload = await prepared.json() as { uploadUrl?: string; storagePath?: string; error?: string };
      if (!prepared.ok || !upload.uploadUrl || !upload.storagePath) throw new Error(upload.error || "Unable to prepare upload.");
      setMessage("Uploading payment proof…");
      const uploaded = await fetch(upload.uploadUrl, { method: "PUT", headers: { "Content-Type": file.type }, body: file });
      if (!uploaded.ok) throw new Error("The file upload failed. Please try again.");
      setMessage("Submitting for studio review…");
      const submitted = await fetch("/api/portal/payment-proofs", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ paymentId: payment.id, storagePath: upload.storagePath, fileName: file.name, contentType: file.type, size: file.size, note }) });
      const result = await submitted.json() as { error?: string };
      if (!submitted.ok) throw new Error(result.error || "Unable to submit payment proof.");
      setMessage("Proof submitted successfully.");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to upload payment proof.");
    } finally { setPending(false); }
  }

  return <details className="portal-proof-upload" open={proof?.status === "rejected"}><summary>{proof?.status === "rejected" ? "Upload replacement proof" : "Upload payment proof"}</summary>{proof?.status === "rejected" ? <><p className="portal-proof-rejected">The previous proof was not accepted{proof.rejectionReason ? `: ${proof.rejectionReason}` : "."}</p><ProofPreview proof={proof} /></> : null}<form onSubmit={submit}><label>Receipt or transfer confirmation<input name="proof" type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif,application/pdf" required /></label><label>Transfer note <small>Optional</small><input name="note" maxLength={500} placeholder="Transfer date or account name" /></label><button disabled={pending}>{pending ? "Uploading…" : "Submit proof"}</button><p role="status">{message}</p></form></details>;
}
