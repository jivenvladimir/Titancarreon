"use client";

import { useEffect, useRef } from "react";

type AmbientVideoProps = {
  source: string;
  className?: string;
  start?: number;
  poster?: string;
  controls?: boolean;
  priority?: boolean;
};

export function AmbientVideo({
  source,
  className = "",
  start = 0,
  poster,
  controls = false,
  priority = false,
}: AmbientVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = true;
    video.defaultMuted = true;

    const seek = () => {
      if (start && video.currentTime < start) video.currentTime = start;
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) void video.play().catch(() => undefined);
        else video.pause();
      },
      { threshold: 0.2 },
    );

    video.addEventListener("loadedmetadata", seek);
    video.addEventListener("timeupdate", seek);
    observer.observe(video);
    void video.play().catch(() => undefined);

    return () => {
      observer.disconnect();
      video.removeEventListener("loadedmetadata", seek);
      video.removeEventListener("timeupdate", seek);
    };
  }, [start]);

  return (
    <video
      ref={videoRef}
      className={className}
      autoPlay
      muted
      loop
      playsInline
      controls={controls}
      preload={priority ? "auto" : "metadata"}
      poster={poster}
    >
      <source src={source} type="video/mp4" />
    </video>
  );
}
