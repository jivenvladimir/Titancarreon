import { formatDate } from "@/features/portal/domain/format";
import { GalleryViewer } from "@/features/portal/components/gallery-viewer";
import { getPortalData } from "@/features/portal/server/portal-service";

export default async function GalleryPage() {
  const { gallery, galleryItems } = await getPortalData("/portal/gallery");
  return <div className="portal-page portal-gallery-page">
    <header className="portal-gallery-head">
      <div><span className="portal-eyebrow">Your private collection</span><h1>{gallery ? gallery.title : "Coming soon"}</h1></div>
      {gallery ? <p>Photographs and films from your day, gathered in one quiet place.</p> : null}
    </header>
    {galleryItems.length
      ? <GalleryViewer items={galleryItems} downloadEnabled={Boolean(gallery?.downloadEnabled)} />
      : <section className="portal-panel portal-gallery-empty"><span className="portal-eyebrow">No media yet</span><h2>We’ll notify you when it’s ready.</h2><p>Your finished photographs and films will appear here.</p></section>}
    {gallery ? <footer className="portal-gallery-access"><span>Private collection</span><p>Protected by your client account{gallery.expiresAt ? ` · Available until ${formatDate(gallery.expiresAt)}` : ""}</p></footer> : null}
  </div>;
}
