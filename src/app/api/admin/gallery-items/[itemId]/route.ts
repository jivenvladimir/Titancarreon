import { hasStudioAccess } from "@/features/admin/server/authorization";
import { FIREBASE_STUDIO_ID } from "@/shared/config/firebase";
import { getFirebaseAdminDb, getFirebaseAdminStorage } from "@/shared/firebase/admin";

function safeFileName(value: unknown) {
  return String(value || "delivery-media").replace(/["\r\n]/g, "");
}

export async function GET(request: Request, context: { params: Promise<{ itemId: string }> }) {
  if (!await hasStudioAccess()) return new Response("Studio access required", { status: 403 });
  const { itemId } = await context.params;
  const snapshot = await (await getFirebaseAdminDb()).collection("galleryItems").doc(itemId).get();
  const item = snapshot.data();
  if (!snapshot.exists || item?.studioId !== FIREBASE_STUDIO_ID) return new Response("Media not found", { status: 404 });

  if (item.storagePath) {
    const download = new URL(request.url).searchParams.get("download") === "1";
    const fileName = safeFileName(item.fileName || String(item.storagePath).split("/").at(-1));
    const [signedUrl] = await (await getFirebaseAdminStorage()).bucket().file(String(item.storagePath)).getSignedUrl({ action: "read", expires: Date.now() + 15 * 60 * 1000, responseDisposition: `${download ? "attachment" : "inline"}; filename="${fileName}"` });
    return Response.redirect(signedUrl, 307);
  }
  if (item.playbackUrl) return Response.redirect(String(item.playbackUrl), 307);
  return new Response("Media unavailable", { status: 404 });
}
