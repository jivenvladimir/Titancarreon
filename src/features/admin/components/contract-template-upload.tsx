"use client";

import { FormEvent, useState } from "react";
import { persistAdminToast, showAdminToast } from "./admin-toast";

type ContractTemplate = Record<string, unknown>;

export function ContractTemplateUpload({ bookingId, contract }: { bookingId: string; contract: ContractTemplate }) {
  const [status, setStatus] = useState("");
  const [uploading, setUploading] = useState(false);
  const signed = contract.status === "signed";
  const existingFile = typeof contract.templateFileName === "string" ? contract.templateFileName : "";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const file = (form.elements.namedItem("contractFile") as HTMLInputElement).files?.[0];
    if (!file) return setStatus("Choose a PDF contract first.");
    const contentType = file.type || (file.name.toLowerCase().endsWith(".pdf") ? "application/pdf" : "");
    if (contentType !== "application/pdf") return setStatus("Only PDF contract files are supported.");

    setUploading(true);
    setStatus("Preparing secure contract upload…");
    showAdminToast("Preparing secure contract upload…", "info");
    try {
      const prepared = await fetch("/api/admin/contracts/template", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ bookingId, fileName: file.name, contentType, size: file.size }) });
      const upload = await prepared.json() as { uploadUrl?: string; storagePath?: string; error?: string };
      if (!prepared.ok || !upload.uploadUrl || !upload.storagePath) throw new Error(upload.error || "Unable to prepare the contract upload.");

      setStatus("Uploading private contract…");
      const uploaded = await fetch(upload.uploadUrl, { method: "PUT", headers: { "Content-Type": contentType }, body: file });
      if (!uploaded.ok) throw new Error("Upload failed. Confirm Firebase Storage CORS and try again.");

      setStatus("Connecting the contract to the client portal…");
      const saved = await fetch("/api/admin/contracts/template", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ bookingId, storagePath: upload.storagePath, fileName: file.name, contentType, size: file.size }) });
      const result = await saved.json() as { error?: string };
      if (!saved.ok) throw new Error(result.error || "Unable to save the contract template.");

      persistAdminToast("Contract uploaded and available in the client portal.");
      window.location.reload();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to upload the contract.";
      setStatus(message);
      showAdminToast(message, "error");
    } finally {
      setUploading(false);
    }
  }

  return <div className="admin-contract-template"><div className="admin-contract-template-head"><div><span>Client document</span><h3>{existingFile || "No PDF contract uploaded"}</h3><p>{signed ? "This signed contract is locked." : "Upload the final client-specific PDF before requesting a signature."}</p></div>{existingFile ? <a href={`/api/contracts/${encodeURIComponent(bookingId)}/document`} target="_blank" rel="noreferrer">Preview PDF ↗</a> : null}</div>{!signed ? <form onSubmit={submit}><label>Contract PDF<input name="contractFile" type="file" accept="application/pdf,.pdf" required /></label><button type="submit" disabled={uploading}>{uploading ? "Uploading…" : existingFile ? "Replace contract PDF" : "Upload contract PDF"}</button></form> : null}{status ? <p className="admin-form-status" role="status">{status}</p> : null}</div>;
}
