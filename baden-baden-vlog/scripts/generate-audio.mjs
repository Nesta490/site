/**
 * Generates the placeholder audio assets in `public/audio`.
 *
 * Everything here is synthesised from scratch (no network, no dependencies) so
 * the project renders offline out of the box:
 *
 *   shutter-01.wav … shutter-03.wav  mechanical camera shutter clicks
 *   room-tone.wav                    quiet, loopable outdoor "air"
 *
 * The shutter clicks are meant to stay. The room tone is a stand-in — replace
 * it with ambience recorded on location whenever you have it.
 *
 * Run with: node scripts/generate-audio.mjs
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT_DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "audio");

// --- tiny DSP toolkit ------------------------------------------------------

/** Deterministic PRNG so re-running the script produces identical files. */
const mulberry32 = (seed) => {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const whiteNoise = (length, rng) => {
  const out = new Float64Array(length);
  for (let i = 0; i < length; i++) {
    out[i] = rng() * 2 - 1;
  }
  return out;
};

/** Transposed direct form II biquad. */
const biquad = (input, { b0, b1, b2, a1, a2 }) => {
  const out = new Float64Array(input.length);
  let z1 = 0;
  let z2 = 0;
  for (let i = 0; i < input.length; i++) {
    const x = input[i];
    const y = b0 * x + z1;
    z1 = b1 * x - a1 * y + z2;
    z2 = b2 * x - a2 * y;
    out[i] = y;
  }
  return out;
};

const bandpassCoefficients = (sampleRate, frequency, q) => {
  const w0 = (2 * Math.PI * frequency) / sampleRate;
  const alpha = Math.sin(w0) / (2 * q);
  const a0 = 1 + alpha;
  return {
    b0: alpha / a0,
    b1: 0,
    b2: -alpha / a0,
    a1: (-2 * Math.cos(w0)) / a0,
    a2: (1 - alpha) / a0,
  };
};

const highpassCoefficients = (sampleRate, frequency, q) => {
  const w0 = (2 * Math.PI * frequency) / sampleRate;
  const alpha = Math.sin(w0) / (2 * q);
  const cos = Math.cos(w0);
  const a0 = 1 + alpha;
  return {
    b0: (1 + cos) / 2 / a0,
    b1: (-(1 + cos)) / a0,
    b2: (1 + cos) / 2 / a0,
    a1: (-2 * cos) / a0,
    a2: (1 - alpha) / a0,
  };
};

/** One-pole lowpass, used for the soft edges of the room tone. */
const onePoleLowpass = (input, sampleRate, frequency) => {
  const out = new Float64Array(input.length);
  const coefficient = Math.exp((-2 * Math.PI * frequency) / sampleRate);
  let state = 0;
  for (let i = 0; i < input.length; i++) {
    state = input[i] * (1 - coefficient) + state * coefficient;
    out[i] = state;
  }
  return out;
};

/** Paul Kellett's pink noise approximation. */
const pinkNoise = (length, rng) => {
  const out = new Float64Array(length);
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let b3 = 0;
  let b4 = 0;
  let b5 = 0;
  let b6 = 0;
  for (let i = 0; i < length; i++) {
    const white = rng() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.969 * b2 + white * 0.153852;
    b3 = 0.8665 * b3 + white * 0.3104856;
    b4 = 0.55 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.016898;
    out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
    b6 = white * 0.115926;
  }
  return out;
};

const normalisePeak = (samples, target) => {
  let peak = 0;
  for (const sample of samples) {
    peak = Math.max(peak, Math.abs(sample));
  }
  if (peak === 0) {
    return samples;
  }
  const gain = target / peak;
  for (let i = 0; i < samples.length; i++) {
    samples[i] *= gain;
  }
  return samples;
};

const writeWav = (path, samples, sampleRate) => {
  const dataLength = samples.length * 2;
  const buffer = Buffer.alloc(44 + dataLength);
  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + dataLength, 4);
  buffer.write("WAVE", 8);
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16); // PCM chunk size
  buffer.writeUInt16LE(1, 20); // format: PCM
  buffer.writeUInt16LE(1, 22); // channels: mono
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28); // byte rate
  buffer.writeUInt16LE(2, 32); // block align
  buffer.writeUInt16LE(16, 34); // bits per sample
  buffer.write("data", 36);
  buffer.writeUInt32LE(dataLength, 40);
  for (let i = 0; i < samples.length; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    buffer.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }
  writeFileSync(path, buffer);
  return buffer.length;
};

// --- camera shutter --------------------------------------------------------

/**
 * A mechanical shutter is two events, not one: the mirror slapping up, then the
 * blades closing and the mirror dropping back a few dozen milliseconds later.
 * Each event is a short noise burst read through the resonances of the camera
 * body, which is what makes it read as "metal box" rather than "static".
 */
const renderHit = ({ sampleRate, length, offset, amplitude, decay, resonances, snapAmount }, rng) => {
  const out = new Float64Array(length);
  const burstLength = Math.min(length - offset, Math.round(sampleRate * decay * 8));
  if (burstLength <= 0) {
    return out;
  }

  const source = whiteNoise(burstLength, rng);
  for (let i = 0; i < burstLength; i++) {
    source[i] *= Math.exp(-i / (sampleRate * decay));
  }

  for (const { frequency, q, gain } of resonances) {
    const voice = biquad(source, bandpassCoefficients(sampleRate, frequency, q));
    for (let i = 0; i < burstLength; i++) {
      out[offset + i] += voice[i] * gain * amplitude;
    }
  }

  // The blade snap: a couple of milliseconds of bright, unresonant noise that
  // gives the click its edge.
  const snapLength = Math.min(burstLength, Math.round(sampleRate * 0.003));
  const snap = biquad(whiteNoise(snapLength, rng), highpassCoefficients(sampleRate, 4200, 0.7));
  for (let i = 0; i < snapLength; i++) {
    out[offset + i] += snap[i] * snapAmount * amplitude * Math.exp(-i / (sampleRate * 0.0012));
  }

  return out;
};

const renderShutter = ({ sampleRate, seed, mirrorGapMs, brightness, bodyFrequency }) => {
  const rng = mulberry32(seed);
  const length = Math.round(sampleRate * 0.24);
  const out = new Float64Array(length);

  const hits = [
    // Mirror up — the sharp one.
    {
      offset: 0,
      amplitude: 1,
      decay: 0.0035,
      snapAmount: 0.55 * brightness,
      resonances: [
        { frequency: 2400 * brightness, q: 2.4, gain: 1 },
        { frequency: bodyFrequency, q: 5, gain: 0.75 },
        { frequency: 5200 * brightness, q: 1.6, gain: 0.35 },
      ],
    },
    // Shutter close / mirror down — duller and a touch quieter.
    {
      offset: Math.round((sampleRate * mirrorGapMs) / 1000),
      amplitude: 0.62,
      decay: 0.007,
      snapAmount: 0.22 * brightness,
      resonances: [
        { frequency: 1500 * brightness, q: 2.2, gain: 1 },
        { frequency: bodyFrequency * 0.78, q: 4.5, gain: 0.9 },
        { frequency: 380, q: 3, gain: 0.5 },
      ],
    },
  ];

  for (const hit of hits) {
    const rendered = renderHit({ sampleRate, length, ...hit }, rng);
    for (let i = 0; i < length; i++) {
      out[i] += rendered[i];
    }
  }

  // Roll off the rumble the resonators leave behind, then fade the tail so the
  // file ends at true silence.
  const cleaned = biquad(out, highpassCoefficients(sampleRate, 180, 0.7));
  const fadeLength = Math.round(sampleRate * 0.02);
  for (let i = 0; i < fadeLength; i++) {
    cleaned[length - fadeLength + i] *= 1 - i / fadeLength;
  }

  return normalisePeak(cleaned, 0.89);
};

// --- room tone -------------------------------------------------------------

/**
 * Placeholder outdoor air: pink noise, heavily rolled off, drifting slowly in
 * level so it never sits still. Loopable — the tail is crossfaded into the head.
 */
const renderRoomTone = ({ sampleRate, seconds, seed }) => {
  const rng = mulberry32(seed);
  const crossfade = Math.round(sampleRate * 0.75);
  const length = Math.round(sampleRate * seconds);

  const raw = pinkNoise(length + crossfade, rng);
  const air = onePoleLowpass(onePoleLowpass(raw, sampleRate, 1600), sampleRate, 2600);
  const rumble = onePoleLowpass(pinkNoise(length + crossfade, rng), sampleRate, 110);

  const mixed = new Float64Array(length + crossfade);
  for (let i = 0; i < mixed.length; i++) {
    const t = i / sampleRate;
    // Two slow, incommensurate drifts so the movement never repeats obviously.
    const drift = 1 + 0.22 * Math.sin((2 * Math.PI * t) / 6.3) + 0.12 * Math.sin((2 * Math.PI * t) / 2.7 + 1.1);
    mixed[i] = (air[i] * 1 + rumble[i] * 0.45) * drift;
  }

  // Fold the tail back over the head so the loop point is inaudible.
  const looped = mixed.slice(0, length);
  for (let i = 0; i < crossfade; i++) {
    const fade = i / crossfade;
    looped[i] = looped[i] * fade + mixed[length + i] * (1 - fade);
  }

  return normalisePeak(looped, 0.5);
};

// --- run -------------------------------------------------------------------

mkdirSync(OUT_DIR, { recursive: true });

const SAMPLE_RATE = 48000;

// Three variants, alternated in the edit so a burst of clicks never sounds
// like the same sample pasted eight times.
const shutters = [
  { name: "shutter-01.wav", seed: 20240517, mirrorGapMs: 34, brightness: 1, bodyFrequency: 1100 },
  { name: "shutter-02.wav", seed: 78123401, mirrorGapMs: 28, brightness: 1.08, bodyFrequency: 1250 },
  { name: "shutter-03.wav", seed: 5150992, mirrorGapMs: 41, brightness: 0.93, bodyFrequency: 980 },
];

for (const { name, ...options } of shutters) {
  const samples = renderShutter({ sampleRate: SAMPLE_RATE, ...options });
  const bytes = writeWav(join(OUT_DIR, name), samples, SAMPLE_RATE);
  console.log(`${name}  ${(samples.length / SAMPLE_RATE).toFixed(3)}s  ${(bytes / 1024).toFixed(0)} KB`);
}

const ROOM_TONE_SAMPLE_RATE = 22050;
const roomTone = renderRoomTone({ sampleRate: ROOM_TONE_SAMPLE_RATE, seconds: 8, seed: 314159 });
const roomToneBytes = writeWav(join(OUT_DIR, "room-tone.wav"), roomTone, ROOM_TONE_SAMPLE_RATE);
console.log(`room-tone.wav  8.000s  ${(roomToneBytes / 1024).toFixed(0)} KB`);
