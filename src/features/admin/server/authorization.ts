import { getCurrentUser, getStudioMembership } from "@/features/auth/server/session";

export async function hasStudioAccess() {
  const user = await getCurrentUser();
  if (!user) return false;
  const member = await getStudioMembership(user.uid);
  return Boolean(member && member.status === "active" && ["owner", "admin", "team"].includes(member.role));
}
