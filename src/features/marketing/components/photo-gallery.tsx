"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import type { GalleryPhoto } from "@/features/marketing/data/photos";

export function PhotoGallery({ photos, collectionLabel = "Titan Carreon · Portfolio" }: { photos: GalleryPhoto[]; collectionLabel?: string }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    if (activeIndex === null) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveIndex(null);
      if (event.key === "ArrowLeft") setActiveIndex((index) => index === null ? null : (index - 1 + photos.length) % photos.length);
      if (event.key === "ArrowRight") setActiveIndex((index) => index === null ? null : (index + 1) % photos.length);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeIndex, photos.length]);

  const activePhoto = activeIndex === null ? null : photos[activeIndex];
  const move = (direction: number) => setActiveIndex((index) => index === null ? null : (index + direction + photos.length) % photos.length);

  return (
    <>
      <div className="photo-masonry">
        {photos.map((photo, index) => (
          <button className="photo-tile scroll-reveal" type="button" onClick={() => setActiveIndex(index)} aria-label={`Open image ${index + 1} of ${photos.length}: ${photo.alt}`} key={photo.src}>
            <Image src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} sizes="(max-width: 620px) 100vw, (max-width: 980px) 50vw, 25vw" />
            <span>{String(index + 1).padStart(2, "0")}</span>
          </button>
        ))}
      </div>

      {activePhoto ? (
        <div className="photo-lightbox" role="dialog" aria-modal="true" aria-label={`Image ${activeIndex! + 1} of ${photos.length}`} onClick={(event) => { if (event.target === event.currentTarget) setActiveIndex(null); }}>
          <button className="photo-lightbox-close" type="button" aria-label="Close photo" onClick={() => setActiveIndex(null)}>Close</button>
          <button className="photo-lightbox-arrow previous" type="button" aria-label="Previous photo" onClick={() => move(-1)}>←</button>
          <figure>
            <Image src={activePhoto.src} alt={activePhoto.alt} width={activePhoto.width} height={activePhoto.height} sizes="95vw" priority />
            <figcaption><span>{collectionLabel}</span><span>{String(activeIndex! + 1).padStart(2, "0")} / {photos.length}</span></figcaption>
          </figure>
          <button className="photo-lightbox-arrow next" type="button" aria-label="Next photo" onClick={() => move(1)}>→</button>
        </div>
      ) : null}
    </>
  );
}
