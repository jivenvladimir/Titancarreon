import { getClientForUser, getCurrentUser, getStudioMembership } from "@/features/auth/server/session";
import { getFirebaseAdminAuth } from "@/shared/firebase/admin";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Authentication required." }, { status: 401 });

  const membership = await getStudioMembership(user.uid);
  if (membership?.status === "active" && ["owner", "admin", "team"].includes(membership.role)) {
    const token = await (await getFirebaseAdminAuth()).createCustomToken(user.uid, {
      studioId: membership.studioId,
      studioRole: membership.role,
    });
    return Response.json({ token });
  }

  const client = await getClientForUser(user.uid);
  if (!client) return Response.json({ error: "Portal access required." }, { status: 403 });
  const token = await (await getFirebaseAdminAuth()).createCustomToken(user.uid, { clientId: client.id });
  return Response.json({ token });
}
