export type StudioRole = "owner" | "admin" | "team";

export type AuthenticatedUser = {
  uid: string;
  email: string | null;
  name: string | null;
};

export type StudioMembership = {
  id: string;
  studioId: string;
  userId: string;
  role: StudioRole;
  status: "active" | "invited" | "disabled";
  displayName?: string;
  email?: string;
};
