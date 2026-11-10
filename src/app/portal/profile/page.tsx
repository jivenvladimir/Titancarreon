import { ProfileForm } from "@/features/portal/components/profile-form";
import { getPortalData } from "@/features/portal/server/portal-service";

export default async function ProfilePage() {
  const { client } = await getPortalData("/portal/profile");
  return <div className="portal-page"><header className="portal-page-head"><div><span className="portal-eyebrow">Profile</span><h1>Contact details</h1></div></header><ProfileForm client={client} /></div>;
}
