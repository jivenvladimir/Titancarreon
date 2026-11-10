import { z } from "zod";
import { FieldValue } from "firebase-admin/firestore";
import { getClientForUser, getCurrentUser } from "@/features/auth/server/session";
import { getFirebaseAdminDb } from "@/shared/firebase/admin";
import { isSameOrigin } from "@/shared/http/origin";

const schema = z.object({ primaryName: z.string().trim().min(1).max(100), partnerName: z.string().trim().min(1).max(100), email: z.email(), phone: z.string().trim().min(7).max(30), notificationPreference: z.enum(["email", "portal", "email_and_portal"]) });

export async function PUT(request: Request) {
  if (!isSameOrigin(request)) return Response.json({ error: "Invalid request origin." }, { status: 403 });
  try {
    const user = await getCurrentUser();
    if (!user) return Response.json({ error: "Authentication required." }, { status: 401 });
    const client = await getClientForUser(user.uid);
    if (!client) return Response.json({ error: "Client access required." }, { status: 403 });
    const input = schema.parse(await request.json());
    await (await getFirebaseAdminDb()).collection("clients").doc(client.id).update({ ...input, firstName: input.primaryName.split(/\s+/)[0], updatedAt: FieldValue.serverTimestamp() });
    return Response.json({ ok: true });
  } catch (error) {
    if (error instanceof z.ZodError) return Response.json({ error: "Please check the contact details." }, { status: 400 });
    return Response.json({ error: "Unable to update the profile." }, { status: 500 });
  }
}
