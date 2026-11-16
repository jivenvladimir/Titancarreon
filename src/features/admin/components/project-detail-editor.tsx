"use client";

import { FormEvent, useState } from "react";
import { projectProgressForStage } from "@/shared/domain/project-workflow";
import { persistAdminToast, showAdminToast } from "./admin-toast";

export function ProjectDetailEditor({ project }: { project: Record<string, unknown> }) {
  const [message, setMessage] = useState("");
  const [stage, setStage] = useState(String(project.currentStage || "Planning"));
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setMessage("Saving project update…"); showAdminToast("Saving project update…", "info");
    try {
      const response = await fetch("/api/admin/operations", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ operation: "projectUpdate", id: project.id, ...Object.fromEntries(new FormData(event.currentTarget)) }) });
      const result = await response.json() as { error?: string };
      if (!response.ok) { const error = result.error || "Unable to save the update."; setMessage(error); showAdminToast(error, "error"); return; }
      setMessage("Saved and sent to the client portal."); persistAdminToast("Project updated and the client was notified."); window.location.reload();
    } catch { const error = "The studio could not be reached. Please try again."; setMessage(error); showAdminToast(error, "error"); }
  }
  return <section className="admin-detail-editor"><header><span>Client-facing update</span><h2>Update production status</h2></header><form onSubmit={submit}><label>Stage<select name="currentStage" value={stage} onChange={event => setStage(event.target.value)}><option>Planning</option><option>Wedding captured</option><option>Editing</option><option>Review</option><option>Delivered</option></select></label><div className="admin-auto-progress"><span>Automatic progress</span><strong>{projectProgressForStage(stage)}%</strong><small>Calculated from the selected stage</small></div><label className="wide">Latest update<textarea name="latestUpdate" defaultValue={String(project.latestUpdate || "")} required /></label><button>Save & notify client</button><p role="status">{message}</p></form></section>;
}
