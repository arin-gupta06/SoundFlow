import type { MediaAnalysis } from "@/lib/engine";
import { readAudioBlob } from "./audio-storage";

const MAX_ANALYSIS_SECONDS = 180;

function clamp(value: number, minimum: number, maximum: number) {
  return Math.min(maximum, Math.max(minimum, value));
}

function round2(value: number) {
  return Math.round(value * 100) / 100;
}

export function filenameToTitle(rawName: string): string {
  const baseName = rawName.split(/[\\/]/).pop() ?? rawName;
  const withoutExtension = baseName.replace(/\.[^.]+$/, "");
  const spaced = withoutExtension
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!spaced) return "Untitled Release";

  return spaced
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function titleToSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "untitled-release";
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function createAudioCoverDataUri({
  title,
  creator,
  energy,
  brightness,
  rhythmDensity,
  dynamicRange,
}: {
  title: string;
  creator: string;
  energy: number;
  brightness: number;
  rhythmDensity: number;
  dynamicRange: number;
}): string {
  const hue = Math.round((brightness * 210 + rhythmDensity * 95 + energy * 45) % 360);
  const accentHue = (hue + (energy > 0.5 ? 140 : 40)) % 360;
  const bg = energy < 0.3 ? `hsl(${hue}, 22%, 9%)` : `hsl(${hue}, 38%, 11%)`;
  const accent = `hsl(${accentHue}, ${Math.round(55 + energy * 35)}%, ${Math.round(50 + brightness * 20)}%)`;
  const secondary = `hsl(${hue}, ${Math.round(40 + dynamicRange * 40)}%, ${Math.round(35 + brightness * 25)}%)`;
  const rings = Math.max(2, Math.round(2 + rhythmDensity * 5));
  const ringMarkup = Array.from({ length: rings }, (_, idx) => {
    const r = 70 + idx * Math.round(28 - rhythmDensity * 8);
    const opacity = (0.18 + (1 - idx / rings) * 0.35).toFixed(2);
    return `<circle cx="320" cy="240" r="${r}" fill="none" stroke="${idx % 2 === 0 ? accent : secondary}" stroke-width="${energy > 0.5 ? 2.5 : 1.2}" opacity="${opacity}"/>`;
  }).join("");

  const bars = Math.max(6, Math.round(6 + rhythmDensity * 14));
  const barMarkup = Array.from({ length: bars }, (_, idx) => {
    const x = 64 + idx * Math.round(472 / bars);
    const h = Math.round(24 + ((Math.sin(idx * 1.7 + energy * 6) + 1) * 0.5) * (40 + dynamicRange * 90));
    return `<rect x="${x}" y="${430 - h}" width="${Math.max(4, Math.round(260 / bars))}" height="${h}" rx="2" fill="${accent}" opacity="0.72"/>`;
  }).join("");

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600">
    <defs>
      <radialGradient id="g" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="${accent}" stop-opacity="0.35"/>
        <stop offset="100%" stop-color="${bg}" stop-opacity="1"/>
      </radialGradient>
    </defs>
    <rect width="600" height="600" fill="${bg}"/>
    <rect width="600" height="600" fill="url(#g)"/>
    ${ringMarkup}
    <circle cx="320" cy="240" r="${Math.round(32 + energy * 38)}" fill="${accent}" opacity="0.88"/>
    ${barMarkup}
    <text x="44" y="508" fill="#F5F5F7" font-family="system-ui, -apple-system, sans-serif" font-size="14" letter-spacing="4" opacity="0.75">${escapeXml(creator.toUpperCase() || "SOUNDFLOW")}</text>
    <text x="44" y="550" fill="#FFFFFF" font-family="system-ui, -apple-system, sans-serif" font-size="34" font-weight="700">${escapeXml(title.slice(0, 26) || "Untitled")}</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function energyFromRms(rms: number) {
  return round2(clamp((rms - 0.015) / 0.28, 0.02, 0.98));
}

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remainder = Math.round(seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${remainder}`;
}

function loadMetadata(src: string): Promise<{ duration: number | null }> {
  return new Promise((resolve) => {
    const audio = document.createElement("audio");
    const timeout = window.setTimeout(() => {
      cleanup();
      resolve({ duration: null });
    }, 10000);

    const cleanup = () => {
      window.clearTimeout(timeout);
      audio.removeAttribute("src");
      audio.load();
    };

    audio.preload = "metadata";
    audio.onloadedmetadata = () => {
      const duration = Number.isFinite(audio.duration) ? audio.duration : null;
      cleanup();
      resolve({ duration });
    };
    audio.onerror = () => {
      cleanup();
      resolve({ duration: null });
    };
    audio.src = src;
  });
}

async function decodeAudio(buffer: ArrayBuffer) {
  const AudioContextConstructor = window.AudioContext ??
    (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

  if (!AudioContextConstructor) {
    throw new Error("Web Audio is not supported in this browser.");
  }

  const context = new AudioContextConstructor();
  try {
    const audioBuffer = await context.decodeAudioData(buffer.slice(0));
    const maxSamples = Math.min(
      audioBuffer.length,
      Math.max(1, Math.floor(audioBuffer.sampleRate * MAX_ANALYSIS_SECONDS)),
    );
    const stride = Math.max(1, Math.ceil(maxSamples / 240000));
    let sumSquares = 0;
    let samplesRead = 0;

    for (let channel = 0; channel < audioBuffer.numberOfChannels; channel += 1) {
      const data = audioBuffer.getChannelData(channel);
      for (let index = 0; index < maxSamples; index += stride) {
        const sample = data[index] ?? 0;
        sumSquares += sample * sample;
        samplesRead += 1;
      }
    }

    const rms = samplesRead > 0 ? Math.sqrt(sumSquares / samplesRead) : 0;

    // Measure spectral brightness (high-frequency diff ratio + zero-crossing rate)
    // and temporal envelope features (rhythm density & dynamic range) from decoded PCM.
    const primaryChannel = audioBuffer.getChannelData(0);
    let zeroCrossings = 0;
    let diffSum = 0;
    let absSum = 0;
    let maxAbs = 0;

    for (let index = 0; index < maxSamples; index += 1) {
      const current = primaryChannel[index] ?? 0;
      const absCurrent = Math.abs(current);
      if (absCurrent > maxAbs) maxAbs = absCurrent;
      absSum += absCurrent;
      if (index > 0) {
        const previous = primaryChannel[index - 1] ?? 0;
        if ((current >= 0 && previous < 0) || (current < 0 && previous >= 0)) {
          zeroCrossings += 1;
        }
        diffSum += Math.abs(current - previous);
      }
    }

    const zcr = maxSamples > 1 ? zeroCrossings / (maxSamples - 1) : 0;
    const hfRatio = absSum > 0 ? diffSum / (2 * absSum) : 0;
    const brightness = round2(clamp(((hfRatio * 0.7 + zcr * 0.3) - 0.008) / 0.045, 0.02, 0.98));

    const windowSize = Math.max(256, Math.floor(audioBuffer.sampleRate * 0.05));
    const windowEnvelopes: number[] = [];
    for (let start = 0; start + windowSize <= maxSamples; start += windowSize) {
      let windowSquares = 0;
      for (let offset = 0; offset < windowSize; offset += 1) {
        const sample = primaryChannel[start + offset] ?? 0;
        windowSquares += sample * sample;
      }
      windowEnvelopes.push(Math.sqrt(windowSquares / windowSize));
    }

    let onsets = 0;
    let flux = 0;
    let envelopeSum = 0;
    for (let index = 0; index < windowEnvelopes.length; index += 1) {
      const currentEnv = windowEnvelopes[index] ?? 0;
      envelopeSum += currentEnv;
      if (index > 0) {
        const prevEnv = windowEnvelopes[index - 1] ?? 0;
        const delta = currentEnv - prevEnv;
        if (delta > 0) flux += delta;
        if (currentEnv > prevEnv * 1.25 + 0.005) {
          onsets += 1;
        }
      }
    }

    const analyzedSeconds = maxSamples / audioBuffer.sampleRate;
    const meanEnvelope = windowEnvelopes.length > 0 ? envelopeSum / windowEnvelopes.length : 0;
    const onsetRate = analyzedSeconds > 0 ? onsets / analyzedSeconds : 0;
    const normalizedFlux = meanEnvelope > 0 && windowEnvelopes.length > 0
      ? flux / (meanEnvelope * windowEnvelopes.length)
      : 0;
    const rhythmDensity = round2(clamp((onsetRate / 5.0) * 0.65 + (normalizedFlux / 0.15) * 0.35, 0.02, 0.98));

    let dynamicRange = 0.02;
    if (windowEnvelopes.length > 1) {
      const sorted = [...windowEnvelopes].sort((left, right) => left - right);
      const p10 = sorted[Math.floor(sorted.length * 0.1)] ?? 0;
      const p95 = sorted[Math.floor(sorted.length * 0.95)] ?? 0;
      const spreadRatio = p95 > 0 ? (p95 - p10) / p95 : 0;
      const crest = meanEnvelope > 0 ? maxAbs / meanEnvelope : 1;
      dynamicRange = round2(clamp(spreadRatio * 0.7 + clamp((crest - 1.4) / 4.5, 0, 1) * 0.3, 0.02, 0.98));
    }

    return {
      durationSeconds: audioBuffer.duration,
      sampleRate: audioBuffer.sampleRate,
      channels: audioBuffer.numberOfChannels,
      rms: Math.round(rms * 10000) / 10000,
      measuredEnergy: energyFromRms(rms),
      brightness,
      rhythmDensity,
      dynamicRange,
    };
  } finally {
    await context.close();
  }
}

async function readSourceBuffer(src: string, file?: File): Promise<ArrayBuffer> {
  if (file) {
    return file.arrayBuffer();
  }

  if (src.startsWith("idb://")) {
    const blob = await readAudioBlob(src);
    if (!blob) {
      throw new Error("The uploaded audio is no longer available in browser storage.");
    }
    return blob.arrayBuffer();
  }

  const response = await fetch(src);
  if (!response.ok) {
    throw new Error(`Audio request failed with ${response.status}.`);
  }
  return response.arrayBuffer();
}

export async function analyzeMediaSource({
  src,
  source,
  file,
}: {
  src: string;
  source: MediaAnalysis["source"];
  file?: File;
}): Promise<MediaAnalysis> {
  const base = {
    source,
    status: "analyzing" as const,
    durationSeconds: null,
    sampleRate: null,
    channels: null,
    rms: null,
    measuredEnergy: null,
    brightness: null,
    rhythmDensity: null,
    dynamicRange: null,
    message: "Decoding audio and extracting energy…",
  };

  try {
    const decoded = await decodeAudio(await readSourceBuffer(src, file));
    return {
      ...base,
      status: "ready",
      durationSeconds: decoded.durationSeconds,
      sampleRate: decoded.sampleRate,
      channels: decoded.channels,
      rms: decoded.rms,
      measuredEnergy: decoded.measuredEnergy,
      brightness: decoded.brightness,
      rhythmDensity: decoded.rhythmDensity,
      dynamicRange: decoded.dynamicRange,
      message: `Decoded ${formatTime(decoded.durationSeconds)} of audio and extracted waveform features.`,
    };
  } catch (decodeError) {
    const metadata = await loadMetadata(src);
    const message = decodeError instanceof Error ? decodeError.message : "Audio decoding failed.";

    if (metadata.duration !== null) {
      return {
        ...base,
        status: "metadata-only",
        durationSeconds: metadata.duration,
        message: `Metadata loaded (${formatTime(metadata.duration)}). Full waveform analysis needs a same-origin or CORS-enabled audio URL.`,
      };
    }

    return {
      ...base,
      status: "error",
      message: `Unable to analyse this source. Use an uploaded file or a direct, CORS-enabled audio URL. ${message}`,
    };
  }
}

export function energyLabel(value: number | null) {
  if (value === null) return "Not measured";
  if (value < 0.25) return "Low energy";
  if (value < 0.6) return "Balanced energy";
  return "High energy";
}

export { MAX_ANALYSIS_SECONDS, formatTime };
