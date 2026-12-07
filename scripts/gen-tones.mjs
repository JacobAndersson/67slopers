// Writes the timer's cue sounds with nothing but Node: mono, 16-bit, 44.1 kHz PCM WAVs with
// smooth fade envelopes so they never click.
//
//   assets/sounds/beep.wav  — 880 Hz (A5), 150 ms: crisp Hang start tone
//   assets/sounds/rest.wav  — 523.25 Hz (C5), 140 ms: softer Rest / Prep release tone
//   assets/sounds/tick.wav  — 659.25 Hz (E5), 45 ms: subtle 3-2-1 countdown tick
//   assets/sounds/done.wav  — ascending E5 -> A5 chime: workout finished
//
//   npm run tones
import { Buffer } from 'node:buffer';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const RATE = 44100;

function tone(freq, ms, amplitude, fadeMs = 5) {
  const n = Math.round((RATE * ms) / 1000);
  const fade = Math.max(1, Math.round((RATE * fadeMs) / 1000));
  const samples = new Int16Array(n);
  for (let i = 0; i < n; i++) {
    const env = Math.min(1, i / fade, (n - 1 - i) / fade);
    const v = Math.sin((2 * Math.PI * freq * i) / RATE) * amplitude * env;
    samples[i] = Math.round(v * 32767);
  }
  return samples;
}

function silence(ms) {
  return new Int16Array(Math.round((RATE * ms) / 1000));
}

function concat(...parts) {
  const total = parts.reduce((sum, p) => sum + p.length, 0);
  const out = new Int16Array(total);
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}

function wav(samples) {
  const data = Buffer.from(samples.buffer);
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + data.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16); // PCM chunk size
  header.writeUInt16LE(1, 20); // PCM
  header.writeUInt16LE(1, 22); // mono
  header.writeUInt32LE(RATE, 24);
  header.writeUInt32LE(RATE * 2, 28); // byte rate
  header.writeUInt16LE(2, 32); // block align
  header.writeUInt16LE(16, 34); // bits per sample
  header.write('data', 36);
  header.writeUInt32LE(data.length, 40);
  return Buffer.concat([header, data]);
}

const files = [
  ['beep.wav', tone(880, 150, 0.6, 5)],
  ['rest.wav', tone(523.25, 140, 0.48, 6)],
  ['tick.wav', tone(659.25, 45, 0.34, 4)],
  ['done.wav', concat(tone(659.25, 110, 0.52, 5), silence(50), tone(880, 180, 0.62, 6))],
];

for (const [name, samples] of files) {
  const out = resolve(root, 'assets/sounds', name);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, wav(samples));
  console.log(`wrote assets/sounds/${name}`);
}
