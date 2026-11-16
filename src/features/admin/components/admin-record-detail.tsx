import Link from "next/link";

type Detail = { label: string; value: React.ReactNode };
type Related = { label: string; value: string; href?: string };

export function AdminRecordDetail({ eyebrow, title, status, backHref, backLabel, details, related = [], children }: { eyebrow: string; title: string; status?: string; backHref: string; backLabel: string; details: Detail[]; related?: Related[]; children?: React.ReactNode }) {
  return <div className="admin-record-page"><nav className="admin-breadcrumb"><Link href="/admin">Admin</Link><span>/</span><Link href={backHref}>{backLabel}</Link><span>/</span><b>Details</b></nav><header className="admin-detail-header"><div><span>{eyebrow}</span><h1>{title}</h1></div>{status ? <span className={`admin-status ${status.toLowerCase().replaceAll(" ", "-")}`}>{status.replaceAll("_", " ")}</span> : null}</header><section className="admin-detail-card"><div className="admin-detail-grid">{details.map((detail) => <div key={detail.label}><span>{detail.label}</span><strong>{detail.value || "—"}</strong></div>)}</div></section>{related.length ? <section className="admin-related-section"><header><span>Connected records</span><h2>Related workspace</h2></header><div>{related.map((item) => item.href ? <Link href={item.href} key={`${item.label}-${item.value}`}><span>{item.label}</span><strong>{item.value}</strong><b>Open →</b></Link> : <article key={`${item.label}-${item.value}`}><span>{item.label}</span><strong>{item.value}</strong></article>)}</div></section> : null}{children}</div>;
}
