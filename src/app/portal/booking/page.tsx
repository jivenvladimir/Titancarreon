import { getPortalData } from "@/features/portal/server/portal-service";
import { formatDate, humanizeStatus } from "@/features/portal/domain/format";

export default async function BookingPage() {
  const { booking } = await getPortalData("/portal/booking");
  const details = [["Reference",booking.reference],["Status",humanizeStatus(booking.status)],["Date",formatDate(booking.eventDate)],["Venue",booking.venue],["Location",booking.location],["Collection",booking.packageName],["Coverage",booking.coverage],["Team",booking.team]];
  return <div className="portal-page"><header className="portal-page-head"><div><span className="portal-eyebrow">Booking</span><h1>Booking details</h1></div></header><section className="portal-panel"><div className="portal-detail-list">{details.map(([label,value]) => <div className="portal-detail" key={label}><span>{label}</span><strong>{value}</strong></div>)}</div>{booking.contractUrl ? <a className="portal-primary-action" href={booking.contractUrl} target="_blank" rel="noreferrer">Signed contract →</a> : null}</section><section className="portal-section"><span className="portal-eyebrow">Included</span><h2 className="portal-section-title">Deliverables</h2><div className="portal-actions">{booking.deliverables.map((item,index) => <div className="portal-action" key={item}><strong>{String(index+1).padStart(2,"0")} · {item}</strong></div>)}</div></section></div>;
}
