import { getOwnedGalleryItem } from "@/features/portal/server/portal-service";
import { getFirebaseAdminStorage } from "@/shared/firebase/admin";

export async function GET(_: Request, context: { params: Promise<{ itemId: string }> }) {
  const { itemId } = await context.params;
  const owned = await getOwnedGalleryItem(itemId);
  if (!owned) return new Response("Not found", { status: 404 });

  if (owned.item.storagePath) {
    const [signedUrl] = await (await getFirebaseAdminStorage()).bucket().file(owned.item.storagePath).getSignedUrl({ action: "read", expires: Date.now() + 15 * 60 * 1000 });
    return Response.redirect(signedUrl, 307);
  }
  if (owned.item.playbackUrl) return Response.redirect(owned.item.playbackUrl, 307);
  return new Response("Media unavailable", { status: 404 });
}
