import { ContractForm } from "@/features/portal/components/contract-form";
import { getPortalData } from "@/features/portal/server/portal-service";
import { formatDate } from "@/features/portal/domain/format";

export default async function ContractPage() {
  const data = await getPortalData("/portal/contract"); const contract = data.contract;
  return <div className="portal-page"><header className="portal-page-head"><div><span className="portal-eyebrow">{data.booking.reference}</span><h1>Agreement</h1></div></header><section className="portal-panel"><div className="portal-panel-head"><div><span className="portal-eyebrow">Terms</span><h2>{contract?.title || "Pending"}</h2></div><span className="portal-status">{contract?.status.replaceAll("_", " ") || "Not issued"}</span></div>{contract ? <><p className="portal-long-copy">{contract.terms}</p>{contract.status === "signed" ? <div className="portal-success-box"><strong>Signed by {contract.signerName}</strong><span>{contract.signedAt ? formatDate(contract.signedAt) : "Signature recorded"}</span></div> : <ContractForm bookingId={data.booking.id} defaultName={data.client.primaryName}/>}</> : <p>Not issued yet.</p>}</section></div>;
}
