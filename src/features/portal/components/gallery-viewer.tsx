"use client";

import { useEffect, useState } from "react";

import type { GalleryItemRecord } from "@/features/portal/domain/models";

type GalleryViewerProps = {
  downloadEnabled: boolean;
  items: GalleryItemRecord[];
};

function mediaUrl(item: GalleryItemRecord, download = false) {
  return `/api/portal/media/${item.id}${download ? "?download=1" : ""}`;
}

function DownloadIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3v12m0 0 5-5m-5 5-5-5M5 20h14" /></svg>;
}

function ExpandIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M8 3H3v5m13-5h5v5M8 21H3v-5m13 5h5v-5" /></svg>;
}

export function GalleryViewer({ downloadEnabled, items }: GalleryViewerProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewError, setPreviewError] = useState("");
  const activeItem = activeIndex === null ? null : items[activeIndex];

  useEffect(() => {
    if (activeIndex === null) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setActiveIndex(null);
      if (event.key === "ArrowLeft") setActiveIndex((current) => current === null ? null : (current - 1 + items.length) % items.length);
      if (event.key === "ArrowRight") setActiveIndex((current) => current === null ? null : (current + 1) % items.length);
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeIndex, items.length]);

  useEffect(() => {
    if (activeIndex === null) {
      setPreviewUrl(null);
      setPreviewError("");
      return;
    }

    const controller = new AbortController();
    const item = items[activeIndex];
    setPreviewUrl(null);
    setPreviewError("");
    void fetch(`${mediaUrl(item)}?preview=1`, { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        const result = await response.json() as { url?: string; error?: string };
        if (!response.ok || !result.url) throw new Error(result.error || "Preview unavailable");
        setPreviewUrl(result.url);
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setPreviewError("This preview could not be loaded. You can still download the original file.");
      });
    return () => controller.abort();
  }, [activeIndex, items]);

  function move(direction: -1 | 1) {
    setActiveIndex((current) => current === null ? null : (current + direction + items.length) % items.length);
  }

  return <>
    <div className="portal-gallery-toolbar">
      <p><strong>{items.length}</strong> {items.length === 1 ? "moment" : "moments"}</p>
      <span>Tap any image or film to view it full screen</span>
    </div>

    <section className="portal-gallery-grid" aria-label="Private gallery">
      {items.map((item, index) => {
        const canDownload = downloadEnabled && item.downloadable;
        return <article className={`portal-gallery-card ${item.type}`} key={item.id}>
          <button className="portal-gallery-open" type="button" onClick={() => setActiveIndex(index)} aria-label={`Open ${item.title}`}>
            {item.type === "video"
              ? <video muted playsInline preload="metadata" src={mediaUrl(item)} />
              : <img alt={item.title} loading="lazy" src={mediaUrl(item)} />}
            {item.type === "video" ? <span className="portal-gallery-play" aria-hidden="true">▶</span> : null}
            <span className="portal-gallery-hover">
              <span><strong>{item.title}</strong>{item.detail ? <small>{item.detail}</small> : null}</span>
              <ExpandIcon />
            </span>
          </button>
          {canDownload ? <a className="portal-gallery-download" href={mediaUrl(item, true)} aria-label={`Download ${item.title}`} title="Download original"><DownloadIcon /></a> : null}
        </article>;
      })}
    </section>

    {activeItem ? <div className="portal-lightbox" role="dialog" aria-modal="true" aria-label={`${activeItem.title} preview`} onMouseDown={(event) => {
      if (event.target === event.currentTarget) setActiveIndex(null);
    }}>
      <header>
        <div>
          <span>{String((activeIndex ?? 0) + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}</span>
          <strong>{activeItem.title}</strong>
        </div>
        <nav aria-label="Media actions">
          {downloadEnabled && activeItem.downloadable ? <a href={mediaUrl(activeItem, true)} aria-label={`Download ${activeItem.title}`} title="Download original"><DownloadIcon /></a> : null}
          <button type="button" onClick={() => setActiveIndex(null)} aria-label="Close preview">×</button>
        </nav>
      </header>
      <div className="portal-lightbox-stage">
        {items.length > 1 ? <button className="previous" type="button" onClick={() => move(-1)} aria-label="Previous item">‹</button> : null}
        <figure>
          {!previewUrl && !previewError ? <div className="portal-lightbox-loading"><span /><p>Preparing preview…</p></div> : null}
          {previewUrl && activeItem.type === "video" ? <video autoPlay controls playsInline src={previewUrl} /> : null}
          {previewUrl && activeItem.type === "photo" ? <img alt={activeItem.title} src={previewUrl} /> : null}
          {previewError ? <div className="portal-lightbox-error"><strong>Preview unavailable</strong><p>{previewError}</p>{downloadEnabled && activeItem.downloadable ? <a href={mediaUrl(activeItem, true)}>Download original</a> : null}</div> : null}
          {previewUrl && activeItem.detail ? <figcaption>{activeItem.detail}</figcaption> : null}
        </figure>
        {items.length > 1 ? <button className="next" type="button" onClick={() => move(1)} aria-label="Next item">›</button> : null}
      </div>
    </div> : null}
  </>;
}
