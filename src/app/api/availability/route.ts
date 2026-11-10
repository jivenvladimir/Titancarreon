import { FIREBASE_STUDIO_ID } from "@/shared/config/firebase";
import { getFirebaseAdminDb } from "@/shared/firebase/admin";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const from = url.searchParams.get("from");
  const to = url.searchParams.get("to");
  if (!from || !to || !/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to)) return Response.json({ error: "A valid date range is required." }, { status: 400 });
  const snapshot = await (await getFirebaseAdminDb()).collection("availability").where("studioId", "==", FIREBASE_STUDIO_ID).where("date", ">=", from).where("date", "<=", to).get();
  const unavailable = snapshot.docs.filter((document) => ["blocked", "reserved", "booked"].includes(document.data().status)).map((document) => ({ date: document.data().date as string, status: document.data().status as string }));
  return Response.json({ unavailable });
}
