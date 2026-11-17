import { getOwnedGalleryItem } from "@/features/portal/server/portal-service";
import { getFirebaseAdminStorage } from "@/shared/firebase/admin";

export async function GET(request: Request, context: { params: Promise<{ itemId: string }> }) {
  const { itemId } = await context.params;
  const owned = await getOwnedGalleryItem(itemId);
  if (!owned) return new Response("Not found", { status: 404 });
  const searchParams = new URL(request.url).searchParams;
  const preview = searchParams.get("preview") === "1";

  if (owned.item.storagePath) {
    const download = searchParams.get("download") === "1";
    const fileName = String(owned.item.fileName || owned.item.storagePath.split("/").at(-1) || "delivery-media").replace(/["\r\n]/g, "");
    const [signedUrl] = await (await getFirebaseAdminStorage()).bucket().file(owned.item.storagePath).getSignedUrl({ action: "read", expires: Date.now() + 15 * 60 * 1000, responseDisposition: `${download ? "attachment" : "inline"}; filename="${fileName}"` });
    if (preview) return Response.json({ url: signedUrl }, { headers: { "Cache-Control": "private, no-store" } });
    return Response.redirect(signedUrl, 307);
  }
  if (owned.item.playbackUrl) {
    if (preview) return Response.json({ url: owned.item.playbackUrl }, { headers: { "Cache-Control": "private, no-store" } });
    return Response.redirect(owned.item.playbackUrl, 307);
  }
  return new Response("Media unavailable", { status: 404 });
}
