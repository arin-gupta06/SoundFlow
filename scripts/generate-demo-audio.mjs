import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Generates an original, synthetic ambient demo loop. It is a placeholder,
// not a mastered recording. Replace the output with creator-owned audio.
const sampleRate = 44100;
const durationSeconds = 32;
const sampleCount = sampleRate * durationSeconds;
const outputPath = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "../public/audio/midnight-echoes-demo.wav",
);

const chords = [
  [48, 52, 55, 59],
  [45, 48, 52, 55],
  [41, 45, 48, 52],
  [43, 47, 50, 53],
];

const frequency = (midi) => 440 * 2 ** ((midi - 69) / 12);
const left = new Float64Array(sampleCount);
const right = new Float64Array(sampleCount);
const delaySamples = Math.floor(sampleRate * 0.42);

function voice(midi, time, channel) {
  const base = frequency(midi);
  const detune = channel === 0 ? 0.998 : 1.002;
  const fundamental = Math.sin(2 * Math.PI * base * detune * time);
  const octave = Math.sin(2 * Math.PI * base * 2 * detune * time + 0.35);
  const fifth = Math.sin(2 * Math.PI * base * 1.5 * time + 0.8);
  return fundamental * 0.12 + octave * 0.028 + fifth * 0.018;
}

for (let index = 0; index < sampleCount; index += 1) {
  const time = index / sampleRate;
  const chordLength = 8;
  const chordIndex = Math.floor(time / chordLength) % chords.length;
  const localTime = time % chordLength;
  const nextChordIndex = (chordIndex + 1) % chords.length;
  const crossfadeStart = chordLength - 1.5;
  const blend =
    localTime > crossfadeStart
      ? (localTime - crossfadeStart) / 1.5
      : 0;
  const smoothBlend = blend * blend * (3 - 2 * blend);

  let leftDry = 0;
  let rightDry = 0;

  chords[chordIndex].forEach((midi, noteIndex) => {
    const movement = 1 + 0.035 * Math.sin(time * 0.45 + noteIndex);
    leftDry += voice(midi, time * movement, 0);
    rightDry += voice(midi, time * movement, 1);
  });

  if (smoothBlend > 0) {
    let nextLeft = 0;
    let nextRight = 0;

    chords[nextChordIndex].forEach((midi, noteIndex) => {
      const movement = 1 + 0.035 * Math.sin(time * 0.45 + noteIndex);
      nextLeft += voice(midi, time * movement, 0);
      nextRight += voice(midi, time * movement, 1);
    });

    leftDry = leftDry * (1 - smoothBlend) + nextLeft * smoothBlend;
    rightDry = rightDry * (1 - smoothBlend) + nextRight * smoothBlend;
  }

  const fadeIn = Math.min(1, time / 2);
  const fadeOut = Math.min(1, (durationSeconds - time) / 3);
  const envelope = Math.min(fadeIn, fadeOut);
  const shimmer =
    Math.sin(2 * Math.PI * frequency(76) * time) *
    0.012 *
    (0.5 + 0.5 * Math.sin(time * 0.7));

  const delayedLeft = index > delaySamples ? left[index - delaySamples] * 0.2 : 0;
  const delayedRight =
    index > delaySamples ? right[index - delaySamples] * 0.2 : 0;

  left[index] = (leftDry + shimmer) * envelope * 0.62 + delayedLeft;
  right[index] = (rightDry + shimmer) * envelope * 0.62 + delayedRight;
}

let peak = 0;
for (let index = 0; index < sampleCount; index += 1) {
  peak = Math.max(peak, Math.abs(left[index]), Math.abs(right[index]));
}

const normalise = peak > 0 ? 0.86 / peak : 1;
const dataSize = sampleCount * 4;
const buffer = Buffer.alloc(44 + dataSize);

buffer.write("RIFF", 0);
buffer.writeUInt32LE(36 + dataSize, 4);
buffer.write("WAVE", 8);
buffer.write("fmt ", 12);
buffer.writeUInt32LE(16, 16);
buffer.writeUInt16LE(1, 20);
buffer.writeUInt16LE(2, 22);
buffer.writeUInt32LE(sampleRate, 24);
buffer.writeUInt32LE(sampleRate * 4, 28);
buffer.writeUInt16LE(4, 32);
buffer.writeUInt16LE(16, 34);
buffer.write("data", 36);
buffer.writeUInt32LE(dataSize, 40);

let offset = 44;
for (let index = 0; index < sampleCount; index += 1) {
  const leftSample = Math.max(-1, Math.min(1, left[index] * normalise));
  const rightSample = Math.max(-1, Math.min(1, right[index] * normalise));
  buffer.writeInt16LE(Math.round(leftSample * 32767), offset);
  buffer.writeInt16LE(Math.round(rightSample * 32767), offset + 2);
  offset += 4;
}

mkdirSync(dirname(outputPath), { recursive: true });
writeFileSync(outputPath, buffer);
console.log(`Generated ${outputPath} (${(buffer.length / 1024 / 1024).toFixed(1)} MB)`);
