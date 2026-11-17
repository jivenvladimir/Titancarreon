"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { persistAdminToast, showAdminToast } from "./admin-toast";

type Row = Record<string, unknown>;
const text = (value: unknown) => typeof value === "string" ? value : "";

function uploadWithProgress(url: string, file: File, contentType: string, onProgress: (progress: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open("PUT", url);
    request.setRequestHeader("Content-Type", contentType);
    request.upload.addEventListener("progress", (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 90));
    });
    request.addEventListener("load", () => request.status >= 200 && request.status < 300 ? resolve() : reject(new Error("Upload failed. Confirm Firebase Storage CORS and try again.")));
    request.addEventListener("error", () => reject(new Error("The upload connection was interrupted.")));
    request.addEventListener("abort", () => reject(new Error("The upload was cancelled.")));
    request.send(file);
  });
}

export function GalleryUploadDialog({ galleries, clients, defaultGalleryId = "", triggerLabel = "Upload media" }: { galleries: Row[]; clients: Row[]; defaultGalleryId?: string; triggerLabel?: string }) {
  const [open, setOpen] = useState(false);
  const [galleryId, setGalleryId] = useState(defaultGalleryId);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [externalUrl, setExternalUrl] = useState("");
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("");
  const [uploading, setUploading] = useState(false);
  const selectedGallery = galleries.find((gallery) => gallery.id === galleryId);
  const selectedClient = clients.find((client) => client.id === selectedGallery?.clientId);

  useEffect(() => {
    if (!file) { setPreviewUrl(""); return; }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const previewType = useMemo(() => file?.type.startsWith("video/") ? "video" : file?.type.startsWith("image/") ? "photo" : "", [file]);

  function close() {
    if (uploading) return;
    setOpen(false);
    setProgress(0);
    setStatus("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    if (!selectedGallery || !selectedClient) return setStatus("Select a client delivery record.");
    if (!file && !externalUrl) return setStatus("Choose a file or enter an external media URL.");

    setUploading(true);
    setProgress(2);
    setStatus("Preparing secure upload…");
    showAdminToast("Preparing secure upload…", "info");
    try {
      let storagePath = "";
      let type = previewType || "video";
      if (file) {
        const signed = await fetch("/api/admin/uploads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fileName: file.name, contentType: file.type, size: file.size }) });
        const upload = await signed.json() as { uploadUrl?: string; storagePath?: string; type?: string; error?: string };
        if (!signed.ok || !upload.uploadUrl || !upload.storagePath) throw new Error(upload.error || "Unable to prepare upload.");
        storagePath = upload.storagePath;
        type = upload.type || type;
        setStatus("Uploading private media…");
        await uploadWithProgress(upload.uploadUrl, file, file.type, setProgress);
      }

      setProgress(95);
      setStatus("Publishing to the client portal…");
      const saved = await fetch("/api/admin/operations", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ operation: "galleryItem", galleryId, clientId: selectedGallery.clientId, title: values.title, playbackUrl: externalUrl, storagePath, type, fileName: file?.name || "", contentType: file?.type || "", size: file?.size || 0 }) });
      const result = await saved.json() as { error?: string };
      if (!saved.ok) throw new Error(result.error || "Unable to publish this delivery item.");

      setProgress(100);
      setStatus("Upload complete. The client gallery is now updated.");
      persistAdminToast("Media uploaded and published to the client portal.");
      setTimeout(() => window.location.reload(), 650);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to upload this media.";
      setStatus(message);
      showAdminToast(message, "error");
      setUploading(false);
    }
  }

  return <><button className="admin-upload-trigger" type="button" onClick={() => setOpen(true)} disabled={!galleries.length}>{galleries.length ? triggerLabel : "No delivery records"}</button>{open ? <div className="admin-upload-dialog-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}><section className="admin-upload-dialog" role="dialog" aria-modal="true" aria-labelledby="admin-upload-title"><header><div><span>Private delivery</span><h2 id="admin-upload-title">Upload media</h2></div><button type="button" onClick={close} aria-label="Close upload dialog">×</button></header><form onSubmit={submit}><div className="admin-upload-dialog-grid"><div className="admin-upload-fields"><label>Delivery record<select name="galleryId" value={galleryId} onChange={(event) => setGalleryId(event.target.value)} required><option value="">Select client delivery</option>{galleries.map((gallery) => <option value={text(gallery.id)} key={text(gallery.id)}>{text(gallery.title)}</option>)}</select></label><div className="admin-form-readonly"><span>Client</span><strong>{selectedClient ? `${text(selectedClient.primaryName)}${selectedClient.partnerName ? ` & ${text(selectedClient.partnerName)}` : ""}` : "Select a delivery record"}</strong></div><label>Item title<input name="title" required placeholder="Wedding highlight" /></label><label>Photo or video<input name="file" type="file" accept="image/*,video/*" onChange={(event) => { setFile(event.target.files?.[0] || null); if (event.target.files?.[0]) setExternalUrl(""); }} /></label><label>Or external media URL<input name="playbackUrl" type="url" value={externalUrl} onChange={(event) => { setExternalUrl(event.target.value); if (event.target.value) setFile(null); }} placeholder="https://…" /></label></div><div className="admin-upload-preview"><span>Preview</span>{previewUrl && previewType === "video" ? <video src={previewUrl} controls playsInline preload="metadata" /> : null}{previewUrl && previewType === "photo" ? <img src={previewUrl} alt="Selected upload preview" /> : null}{!previewUrl && externalUrl ? <video src={externalUrl} controls playsInline preload="metadata" /> : null}{!previewUrl && !externalUrl ? <div><strong>No media selected</strong><small>Your image or video preview will appear here.</small></div> : null}{file ? <small>{file.name} · {(file.size / 1024 / 1024).toFixed(1)} MB</small> : null}</div></div><div className="admin-upload-progress" aria-label={`Upload ${progress}% complete`}><div><span style={{ width: `${progress}%` }} /></div><small>{progress}%</small></div><footer><p role="status">{status}</p><button type="button" className="secondary" onClick={close} disabled={uploading}>Cancel</button><button type="submit" disabled={uploading}>{uploading ? "Uploading…" : "Upload & publish"}</button></footer></form></section></div> : null}</>;
}
