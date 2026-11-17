import { ActivationForm } from "@/features/auth/components/activation-form";
import { BrandLogo } from "@/features/marketing/components/brand-logo";
import { getFirebaseAdminDb } from "@/shared/firebase/admin";

async function invitationEmail(token: string) {
  if (!token) return null;
  try {
    const db = await getFirebaseAdminDb();
    const snapshot = await db.collection("clientInvites").where("token", "==", token).where("status", "==", "pending").limit(1).get();
    return snapshot.empty ? null : String(snapshot.docs[0].data().email || "") || null;
  } catch {
    return null;
  }
}

export default async function ActivatePage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token = "" } = await searchParams;
  const email = await invitationEmail(token);
  return <main className="auth-shell"><a className="auth-brand" href="/" aria-label="Titan Carreon Photography home"><BrandLogo /></a><section><span className="portal-eyebrow">Client invitation</span><h1>Create access.</h1><p>Choose a secure password to connect your booking with the private client workspace.</p>{email ? <ActivationForm token={token} email={email} /> : <p className="auth-message">This invitation is invalid or has already been used. Ask the studio to resend access if needed.</p>}</section></main>;
}
