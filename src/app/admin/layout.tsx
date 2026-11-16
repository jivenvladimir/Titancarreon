import { requireStudioRole } from "@/features/auth/server/session";
import { AdminShell } from "@/features/admin/components/admin-shell";
import { getAdminNavigationBadges } from "@/features/admin/server/admin-service";
import "@/features/admin/styles/admin.css";
import "@/features/admin/styles/admin-extras.css";
export const dynamic="force-dynamic";
export default async function AdminLayout({children}:{children:React.ReactNode}){const {user,membership}=await requireStudioRole("/admin",["owner","admin","team"]);const badges=await getAdminNavigationBadges();return <AdminShell name={membership.displayName||user.name||"Studio admin"} badges={badges}>{children}</AdminShell>}
