"use client";

import { useState } from "react";
import type { QuestionnaireRecord } from "../domain/models";

const fields = [
  ["story", "Story", "How you met and what matters most."],
  ["timeline", "Timeline", "Key locations, times, and events."],
  ["people", "People", "Family, wedding party, and coordinators."],
  ["creativeDirection", "Creative direction", "Music, traditions, and meaningful details."],
] as const;

export function QuestionnaireForm({ questionnaire }: { questionnaire: QuestionnaireRecord }) {
  const [answers, setAnswers] = useState(questionnaire.answers);
  const [status, setStatus] = useState(questionnaire.status);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const completed = fields.filter(([key]) => answers[key].trim().length > 0).length;

  async function save(event: { preventDefault(): void }, submit = false) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    try {
      const response = await fetch("/api/portal/questionnaire", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers, submit }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Unable to save the questionnaire.");
      setStatus(body.status);
      setMessage(submit ? "Questionnaire submitted to the studio." : "Your answers were saved.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to save the questionnaire.");
    } finally {
      setPending(false);
    }
  }

  return <form className="portal-questionnaire" onSubmit={(event) => save(event)}>
    <section className="portal-panel"><div className="portal-panel-head"><div><span className="portal-eyebrow">Progress</span><h2>{status === "submitted" ? "Submitted" : completed ? "In progress" : "Not started"}</h2></div><span className="portal-status">{completed} of {fields.length}</span></div><div className="portal-progress-track"><span style={{width:`${completed / fields.length * 100}%`}} /></div></section>
    <section className="portal-section">{fields.map(([key,title,copy],index) => <article className="portal-question-card" key={key}><label htmlFor={`question-${key}`}><span className="portal-eyebrow">0{index+1}</span><strong>{title}</strong><small>{copy}</small></label><textarea id={`question-${key}`} value={answers[key]} onChange={(event) => setAnswers((current) => ({...current,[key]:event.target.value}))} rows={4} disabled={status === "submitted"} /></article>)}</section>
    <div className="portal-form-actions"><button className="portal-secondary-action" type="submit" disabled={pending || status === "submitted"}>{pending ? "Saving…" : "Save progress"}</button><button className="portal-primary-action" type="button" disabled={pending || completed < fields.length || status === "submitted"} onClick={(event) => save(event, true)}>Submit to studio →</button><p role="status">{message}</p></div>
  </form>;
}
