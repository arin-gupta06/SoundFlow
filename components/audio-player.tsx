"use client";

import type { ChangeEvent, CSSProperties } from "react";
import { useRef, useState } from "react";
import type { AudioMedia } from "@/data/release";

const waveform = [
  34, 58, 42, 76, 52, 88, 64, 46, 72, 92, 56, 38, 68, 82, 48, 62, 96, 72,
  44, 78, 60, 36, 66, 86, 54, 74, 40, 90, 64, 50, 80, 58,
];

function formatTime(value: number) {
  if (!Number.isFinite(value) || value < 0) {
    return "0:00";
  }

  const minutes = Math.floor(value / 60);
  const seconds = Math.floor(value % 60)
    .toString()
    .padStart(2, "0");

  return `${minutes}:${seconds}`;
}

export function AudioPlayer({ media }: { media: AudioMedia }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [hasError, setHasError] = useState(false);

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  async function togglePlayback() {
    const audio = audioRef.current;

    if (!audio || hasError) {
      return;
    }

    if (audio.paused) {
      try {
        await audio.play();
      } catch {
        setIsPlaying(false);
      }
    } else {
      audio.pause();
    }
  }

  function seek(event: ChangeEvent<HTMLInputElement>) {
    const audio = audioRef.current;
    const nextTime = Number(event.target.value);

    setCurrentTime(nextTime);

    if (audio) {
      audio.currentTime = nextTime;
    }
  }

  return (
    <div
      className="audio-player"
      data-playing={isPlaying ? "true" : "false"}
      style={{ "--progress": `${progress}%` } as CSSProperties}
    >
      <audio
        ref={audioRef}
        src={media.src}
        preload="metadata"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onLoadedMetadata={(event) => {
          setDuration(event.currentTarget.duration);
          setHasError(false);
        }}
        onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
        onEnded={() => setIsPlaying(false)}
        onError={() => {
          setHasError(true);
          setIsPlaying(false);
        }}
      >
        Your browser does not support audio playback.
      </audio>

      <div className="audio-control-row">
        <button
          type="button"
          className="play-button"
          onClick={togglePlayback}
          disabled={hasError}
          aria-label={isPlaying ? `Pause ${media.title}` : `Play ${media.title}`}
        >
          <span className="play-button-ring" aria-hidden="true" />
          {isPlaying ? (
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="6" y="5" width="4" height="14" rx="1" />
              <rect x="14" y="5" width="4" height="14" rx="1" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M8 5.5v13l11-6.5z" />
            </svg>
          )}
        </button>

        <div className="player-visual">
          <div className="player-state" aria-live="polite">
            <span>{isPlaying ? "Signal in motion" : "Ready to play"}</span>
            <span aria-hidden="true">{isPlaying ? "Live" : "Stereo"}</span>
          </div>
          <div className="waveform" aria-hidden="true">
            {waveform.map((height, index) => (
              <i
                key={`${height}-${index}`}
                style={
                  {
                    "--bar-height": `${height}%`,
                    "--bar-delay": `${(index % 9) * -0.075}s`,
                  } as CSSProperties
                }
              />
            ))}
          </div>
        </div>
      </div>

      <div className="player-timeline">
        <input
          type="range"
          min="0"
          max={duration || 0}
          step="0.1"
          value={Math.min(currentTime, duration || 0)}
          onChange={seek}
          disabled={!duration || hasError}
          aria-label="Seek through the track"
          aria-valuetext={`${formatTime(currentTime)} of ${formatTime(duration)}`}
        />
        <div className="time-row" aria-hidden="true">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      {hasError ? (
        <p className="player-error" role="alert">
          This track could not be loaded. Please try again later.
        </p>
      ) : null}
    </div>
  );
}
