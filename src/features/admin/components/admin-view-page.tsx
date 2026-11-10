import { AdminConsole, type AdminView } from "./admin-console";
import { getAdminData } from "../server/admin-service";

export async function AdminViewPage({ view }: { view: AdminView }) {
  return <AdminConsole initial={await getAdminData()} view={view} />;
}
