import { getPortalData } from "@/features/portal/server/portal-service";
import { humanizeStatus } from "@/features/portal/domain/format";

export default async function ProjectPage() {
  const { project } = await getPortalData("/portal/project");

  return <div className="portal-page portal-project-page">
    <header className="portal-page-head"><div><span className="portal-eyebrow">Production</span><h1>Project</h1></div></header>

    <section className="portal-project-overview">
      <article className="portal-project-current">
        <div className="portal-progress-ring" style={{ background: `conic-gradient(var(--portal-blue) ${project.progress}%, #e8edf5 0)` }}><span><strong>{project.progress}%</strong><small>complete</small></span></div>
        <div><span className="portal-eyebrow">Current stage</span><h2>{project.currentStage}</h2><p>{project.latestUpdate}</p></div>
      </article>
      <aside className="portal-project-quick"><div><span>Status</span><strong><i /> On track</strong></div><a href="/portal/booking">Booking →</a></aside>
    </section>

    <section className="portal-section">
      <div className="portal-section-row"><div><span className="portal-eyebrow">Workflow</span><h2 className="portal-section-title">Milestones</h2></div><span>{project.stages.filter((stage) => stage.status === "complete").length}/{project.stages.length} complete</span></div>
      <div className="portal-stage-grid">{project.stages.map((stage, index) => <article className={`portal-stage-card ${stage.status}`} key={stage.key}><div><span className="portal-stage-index">{String(index + 1).padStart(2, "0")}</span><span className="portal-stage-state">{humanizeStatus(stage.status)}</span></div><h3>{stage.title}</h3>{stage.completedAt ? <small>{stage.completedAt}</small> : null}</article>)}</div>
    </section>
  </div>;
}
