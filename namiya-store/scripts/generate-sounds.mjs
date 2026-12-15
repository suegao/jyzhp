import { Mp3Encoder } from "@breezystack/lamejs";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SAMPLE_RATE = 22050;
const OUT_DIR = join(process.cwd(), "public", "sounds");
mkdirSync(OUT_DIR, { recursive: true });

let seed = 20261215;
function random() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
}

function encode(name, samples, kbps = 64) {
  const encoder = new Mp3Encoder(1, SAMPLE_RATE, kbps);
  const chunks = [];
  const blockSize = 1152;
  for (let offset = 0; offset < samples.length; offset += blockSize) {
    const block = samples.subarray(offset, offset + blockSize);
    const encoded = encoder.encodeBuffer(block);
    if (encoded.length > 0) {
      chunks.push(Buffer.from(encoded));
    }
  }
  const flush = encoder.flush();
  if (flush.length > 0) {
    chunks.push(Buffer.from(flush));
  }
  const output = Buffer.concat(chunks);
  writeFileSync(join(OUT_DIR, name), output);
  console.log(`${name}: ${output.length} bytes`);
}

function noiseBuffer(seconds, filter = 0.35, gain = 0.22) {
  const length = Math.floor(SAMPLE_RATE * seconds);
  const samples = new Int16Array(length);
  let low = 0;
  for (let i = 0; i < length; i += 1) {
    const white = random() * 2 - 1;
    low += filter * (white - low);
    const fade = Math.min(1, i / 600, (length - i) / 600);
    samples[i] = Math.max(-1, Math.min(1, low * gain * fade)) * 32767;
  }
  return samples;
}

// 雨声：低通白噪 + 缓慢起伏，循环播放时首尾淡入淡出。
{
  const seconds = 10;
  const length = Math.floor(SAMPLE_RATE * seconds);
  const samples = new Int16Array(length);
  let low = 0;
  for (let i = 0; i < length; i += 1) {
    const t = i / SAMPLE_RATE;
    const white = random() * 2 - 1;
    low += 0.18 * (white - low);
    const swell = 0.55 + 0.25 * Math.sin(t * 0.7) + 0.12 * Math.sin(t * 1.9 + 1.2);
    const edge = Math.min(1, i / 1200, (length - i) / 1200);
    samples[i] = Math.max(-1, Math.min(1, low * 0.5 * swell * edge)) * 32767;
  }
  encode("rain-loop.mp3", samples, 48);
}

// 纸页翻动：几簇快速衰减的沙沙声。
{
  const seconds = 1.3;
  const length = Math.floor(SAMPLE_RATE * seconds);
  const samples = new Int16Array(length);
  let low = 0;
  for (let i = 0; i < length; i += 1) {
    const t = i / SAMPLE_RATE;
    const burst =
      Math.exp(-Math.pow((t - 0.15) / 0.09, 2)) +
      Math.exp(-Math.pow((t - 0.48) / 0.12, 2)) * 0.9 +
      Math.exp(-Math.pow((t - 0.86) / 0.16, 2)) * 0.75;
    const white = random() * 2 - 1;
    low += 0.45 * (white - low);
    samples[i] = Math.max(-1, Math.min(1, low * burst * 0.55)) * 32767;
  }
  encode("paper-rustle.mp3", samples);
}

// 木门开启：缓慢升高的低频吱呀声 + 门轴摩擦。
{
  const seconds = 1.5;
  const length = Math.floor(SAMPLE_RATE * seconds);
  const samples = new Int16Array(length);
  let phase = 0;
  let low = 0;
  for (let i = 0; i < length; i += 1) {
    const t = i / SAMPLE_RATE;
    const progress = t / seconds;
    const frequency = 86 + 46 * progress + 7 * Math.sin(t * 19);
    phase += (2 * Math.PI * frequency) / SAMPLE_RATE;
    const envelope = Math.sin(Math.PI * Math.min(1, progress * 1.15)) ** 0.7;
    const creak = Math.sin(phase) * 0.35 + Math.sin(phase * 2.01) * 0.11;
    const noise = random() * 2 - 1;
    low += 0.08 * (noise - low);
    samples[i] = Math.max(-1, Math.min(1, (creak + low * 0.25) * envelope * 0.7)) * 32767;
  }
  encode("door-open.mp3", samples);
}

// 盖章：短促的低频落印 + 纸面轻响。
{
  const seconds = 0.7;
  const length = Math.floor(SAMPLE_RATE * seconds);
  const samples = new Int16Array(length);
  for (let i = 0; i < length; i += 1) {
    const t = i / SAMPLE_RATE;
    const thump = Math.sin(2 * Math.PI * 92 * t) * Math.exp(-t * 14) * 0.8;
    const body = Math.sin(2 * Math.PI * 180 * t) * Math.exp(-t * 24) * 0.22;
    const click = (random() * 2 - 1) * Math.exp(-t * 90) * 0.25;
    samples[i] = Math.max(-1, Math.min(1, thump + body + click)) * 32767;
  }
  encode("seal-stamp.mp3", samples);
}

// 取信铃音：两个温柔的泛音，带长尾衰减。
{
  const seconds = 2.4;
  const length = Math.floor(SAMPLE_RATE * seconds);
  const samples = new Int16Array(length);
  for (let i = 0; i < length; i += 1) {
    const t = i / SAMPLE_RATE;
    const note1 = Math.sin(2 * Math.PI * 784 * t) * Math.exp(-t * 2.2) * 0.45;
    const note2 = Math.sin(2 * Math.PI * 1174.66 * t) * Math.exp(-t * 3.1) * 0.22;
    const shimmer = Math.sin(2 * Math.PI * 1568 * t) * Math.exp(-t * 5.5) * 0.1;
    const fadeIn = Math.min(1, i / 80);
    samples[i] = Math.max(-1, Math.min(1, (note1 + note2 + shimmer) * fadeIn)) * 32767;
  }
  encode("chime.mp3", samples);
}

void noiseBuffer;
