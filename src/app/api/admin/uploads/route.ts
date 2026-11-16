import { hasStudioAccess } from "@/features/admin/server/authorization";
import { FIREBASE_STUDIO_ID } from "@/shared/config/firebase";
import { getFirebaseAdminStorage } from "@/shared/firebase/admin";
import { isSameOrigin } from "@/shared/http/origin";
import { z } from "zod";

const schema = z.object({ fileName: z.string().trim().min(1).max(240), contentType: z.string().regex(/^(video|image)\/[a-zA-Z0-9.+-]+$/), size: z.number().int().positive().max(5 * 1024 * 1024 * 1024) });

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return Response.json({ error: "Invalid request origin." }, { status: 403 });
  if (!await hasStudioAccess()) return Response.json({ error: "Studio access required." }, { status: 403 });
  try {
    const input = schema.parse(await request.json());
    const safeName = input.fileName.replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 180) || "delivery";
    const storagePath = `private/${FIREBASE_STUDIO_ID}/${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}-${safeName}`;
    const file = (await getFirebaseAdminStorage()).bucket().file(storagePath);
    const [uploadUrl] = await file.getSignedUrl({ version: "v4", action: "write", expires: Date.now() + 15 * 60 * 1000, contentType: input.contentType });
    return Response.json({ uploadUrl, storagePath, type: input.contentType.startsWith("video/") ? "video" : "photo" });
  } catch (error) {
    const message = error instanceof z.ZodError ? "Choose a valid image or video under 5 GB." : "Unable to prepare the private upload.";
    return Response.json({ error: message }, { status: 400 });
  }
}
