"use client";

import { useEffect, useState } from "react";
import type { ReleaseMedia } from "@/data/release";
import { AudioPlayer } from "@/components/audio-player";
import { isIndexedDbMedia, resolveMediaSource } from "@/lib/media/audio-storage";

export function MediaPlayer({ media }: { media: ReleaseMedia }) {
  const [resolvedSrc, setResolvedSrc] = useState<string | null>(
    media.type === "audio" && !isIndexedDbMedia(media.src) ? media.src : null,
  );
  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    if (media.type !== "audio") {
      return;
    }

    if (!isIndexedDbMedia(media.src)) {
      setResolvedSrc(media.src);
      setStorageError(false);
      return;
    }

    let objectUrl: string | null = null;
    let active = true;
    setResolvedSrc(null);
    setStorageError(false);

    resolveMediaSource(media.src)
      .then((source) => {
        if (!active) {
          if (source?.startsWith("blob:")) URL.revokeObjectURL(source);
          return;
        }
        if (!source) {
          setStorageError(true);
          return;
        }
        objectUrl = source;
        setResolvedSrc(source);
      })
      .catch(() => {
        if (active) setStorageError(true);
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [media]);

  if (media.type === "video") {
    return (
      <div className="video-frame">
        <iframe
          src={media.embedUrl}
          title={media.title}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      </div>
    );
  }

  if (storageError) {
    return (
      <p className="media-storage-error" role="alert">
        The uploaded audio is not available in this browser. Return to Studio and upload it again.
      </p>
    );
  }

  if (!resolvedSrc) {
    return <p className="media-loading">Loading local audio…</p>;
  }

  return <AudioPlayer media={{ ...media, src: resolvedSrc }} />;
}
