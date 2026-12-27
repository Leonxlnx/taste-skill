'use client';

import {
  useCallback, useEffect, useId, useMemo, useRef, useState,
  type CSSProperties, type KeyboardEvent, type PointerEvent, type RefObject,
} from 'react';
import './sonogram.css';

/** All media are already local. Encoded audio bytes are copied before Web Audio decodes them. */
export type SonogramProps = {
  audio?: Blob | ArrayBuffer | undefined;
  name?: string;
  fileName?: string;
  place?: string;
  date?: string;
  by?: string;
  photo?: {
    data: Blob | null;
    alt: string;
    by?: string;
    /** Horizontal and vertical percentages in the source image, then crop magnification. */
    focus?: readonly [number, number, number];
  } | undefined;
  initial?: Cut;
  sampleRate?: number;
  maxHz?: 3000 | 4000 | 6000;
  /** A host can own a collection and pass only the active track's bytes. */
  gallery?: {
    items: readonly { id: string; name: string }[];
    selected: string;
    onSelect: (id: string) => void;
  };
  /** Reserve the layout while the host prepares media. */
  loading?: boolean;
  onExcerpt?: ((excerpt: Excerpt | null) => void) | undefined;
  className?: string;
  style?: CSSProperties;
};

export type Excerpt = Readonly<{
  id: string;
  name: string;
  start: number;
  end: number;
  sampleRate: number;
  channels: number;
  frames: number;
  /** Encode only on request. The closure captures this cut, even after another edit. */
  toWav: () => Blob;
}>;

type Recording = {
  id: string;
  name: string;
  source: string;
  place: string | undefined;
  date: string | undefined;
  by: string | undefined;
  initial: Cut | undefined;
  hz: number;
  rate: number;
};

/** Time in seconds, measured in the decoded recording. */
export type Cut = { start: number; end: number };

interface Spectrum {
  duration: number;
  hz: number;
  frames: number;
  bins: number;
  binSpan: number;
  levels: Float32Array;
  peaks: Float32Array;
  ceiling: number;
}

/** A radix-2 FFT with a centred Hann window. All scratch space is reused. */
function makeTransform(size: number) {
  const re = new Float32Array(size);
  const im = new Float32Array(size);
  const hann = new Float32Array(size);
  const order = new Uint16Array(size);
  const cos = new Float32Array(size / 2);
  const sin = new Float32Array(size / 2);

  for (let i = 0; i < size; i++) {
    order[i] = (order[i >>> 1] >>> 1) | ((i & 1) * (size >>> 1));
    hann[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (size - 1));
    if (i < size / 2) {
      cos[i] = Math.cos(2 * Math.PI * i / size);
      sin[i] = -Math.sin(2 * Math.PI * i / size);
    }
  }

  return (samples: Float32Array, centre: number, result: Float32Array) => {
    im.fill(0);
    const offset = centre - size / 2;
    for (let i = 0; i < size; i++) {
      const index = offset + i;
      re[order[i]] = index < 0 || index >= samples.length ? 0 : samples[index] * hann[i];
    }
    for (let span = 2; span <= size; span *= 2) {
      const half = span / 2;
      const stride = size / span;
      for (let start = 0; start < size; start += span) {
        for (let a = start, k = 0; a < start + half; a++, k += stride) {
          const b = a + half;
          const x = re[b] * cos[k] - im[b] * sin[k];
          const y = re[b] * sin[k] + im[b] * cos[k];
          re[b] = re[a] - x;
          im[b] = im[a] - y;
          re[a] += x;
          im[a] += y;
        }
      }
    }
    let peak = 0;
    for (let i = 0; i < result.length; i++) {
      const power = re[i] * re[i] + im[i] * im[i];
      result[i] = 10 * Math.log10(Math.max(1e-16, power));
      peak = Math.max(peak, power);
    }
    return peak;
  };
}

function overview(samples: Float32Array) {
  const peaks = new Float32Array(1800);
  let largest = 0;
  for (let i = 0; i < samples.length; i++) {
    const index = Math.floor(i * peaks.length / samples.length);
    const value = Math.abs(samples[i]);
    if (value > peaks[index]) peaks[index] = value;
    if (value > largest) largest = value;
  }
  if (largest) for (let i = 0; i < peaks.length; i++) peaks[i] /= largest;
  return peaks;
}

/** Analyse once per recording. A moving selection only crops this matrix. */
async function analyse(buffer: AudioBuffer, hz: number, signal: AbortSignal): Promise<Spectrum> {
  const mono = buffer.getChannelData(0).slice();
  if (buffer.numberOfChannels === 2) {
    const right = buffer.getChannelData(1);
    for (let i = 0; i < mono.length; i++) mono[i] = (mono[i] + right[i]) * 0.5;
  }
  const { duration, sampleRate } = buffer;
  const size = hz <= 4000 ? 2048 : 1024;
  const transform = makeTransform(size);
  const binSpan = hz * size / sampleRate;
  const bins = Math.ceil(binSpan) + 1;
  const frames = Math.min(3200, Math.ceil(duration * (size === 2048 ? 90 : 140)) + 1);
  const levels = new Float32Array(frames * bins);
  const peaks = overview(mono);
  let peak = 0;
  const tasks = new MessageChannel();
  const yieldToInput = () => new Promise<void>(resolve => {
    tasks.port1.onmessage = () => resolve();
    tasks.port2.postMessage(null);
  });
  let deadline = performance.now() + 9;

  try {
    for (let frame = 0; frame < frames; frame++) {
      if (signal.aborted) throw new DOMException('Analysis cancelled', 'AbortError');
      const centre = Math.round(frame * (mono.length - 1) / (frames - 1));
      const column = levels.subarray(frame * bins, (frame + 1) * bins);
      peak = Math.max(peak, transform(mono, centre, column));
      if (frame % 8 === 0 && performance.now() >= deadline) {
        // Give input, painting and a change of recording a chance to interrupt.
        await yieldToInput();
        deadline = performance.now() + 9;
      }
    }
  } finally {
    tasks.port1.close();
    tasks.port2.close();
  }
  return {
    duration, hz, frames, bins, binSpan, levels, peaks,
    ceiling: 10 * Math.log10(Math.max(1e-6, peak)),
  };
}

const colours = [
  [15, 26, 24], [17, 33, 30], [24, 49, 44], [46, 79, 67], [107, 131, 98],
  [192, 166, 87], [245, 195, 74], [255, 222, 113], [255, 245, 187], [255, 255, 235],
];
const ink = new Uint8ClampedArray(256 * 3);
for (let i = 0; i < 256; i++) {
  const amount = i / 255 * (colours.length - 1);
  const left = Math.min(colours.length - 2, Math.floor(amount));
  for (let c = 0; c < 3; c++) {
    ink[3 * i + c] = colours[left][c] + (colours[left + 1][c] - colours[left][c]) * (amount - left);
  }
}

/** Linear frequency axis, log power, one colour scale for every cut of a tape. */
function develop(data: Spectrum, cut: Cut, width: number, height: number) {
  const { frames, bins, levels, duration, ceiling } = data;
  const pixels = new Uint8ClampedArray(width * height * 4);
  const xStart = cut.start / duration * (frames - 1);
  const xStep = (cut.end - cut.start) / duration * (frames - 1) / width;

  for (let x = 0; x < width; x++) {
    const frame = xStart + (x + 0.5) * xStep;
    const left = Math.min(frames - 2, Math.floor(frame));
    const mixX = frame - left;
    for (let y = 0; y < height; y++) {
      const bin = (1 - (y + 0.5) / height) * data.binSpan;
      const low = Math.floor(bin);
      const mixY = bin - low;
      const i = left * bins + low;
      const a = levels[i] + (levels[i + 1] - levels[i]) * mixY;
      const b = levels[i + bins] + (levels[i + bins + 1] - levels[i + bins]) * mixY;
      const power = a + (b - a) * mixX - ceiling;

      // Fine ordered grain softens posterisation. It never creates a signal.
      const noise = ((Math.imul(x + 1, 0x9e3779b1) ^ Math.imul(y + 1, 0x7f4a7c15)) >>> 24) / 255 - 0.5;
      const shade = Math.max(0, Math.min(255, Math.round((power + 64 + noise * 5) * 255 / 62)));
      const to = 4 * (y * width + x);
      pixels[to] = ink[3 * shade];
      pixels[to + 1] = ink[3 * shade + 1];
      pixels[to + 2] = ink[3 * shade + 2];
      pixels[to + 3] = 255;
    }
  }
  return pixels;
}

/** Write exactly the selected PCM frames, preserving rate, channel order and level. */
function waveFile(buffer: AudioBuffer, cut: Cut) {
  const { sampleRate, numberOfChannels: count } = buffer;
  const start = Math.round(sampleRate * cut.start);
  const end = Math.min(buffer.length, Math.round(sampleRate * cut.end));
  const channels = Array.from({ length: count }, (_, c) => buffer.getChannelData(c));
  const bytes = 2 * count * (end - start);
  const view = new DataView(new ArrayBuffer(44 + bytes));
  function tag(offset: number, name: string) {
    for (let i = 0; i < name.length; i++) view.setUint8(offset + i, name.charCodeAt(i));
  }
  tag(0, 'RIFF');
  view.setUint32(4, bytes + 36, true);
  tag(8, 'WAVEfmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, count, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * count * 2, true);
  view.setUint16(32, count * 2, true);
  view.setUint16(34, 16, true);
  tag(36, 'data');
  view.setUint32(40, bytes, true);
  let offset = 44;
  for (let i = start; i < end; i++) {
    for (const channel of channels) {
      const sample = Math.max(-1, Math.min(1, channel[i]));
      view.setInt16(offset, Math.round(sample * (sample < 0 ? 32768 : 32767)), true);
      offset += 2;
    }
  }
  return new Blob([view.buffer], { type: 'audio/wav' });
}

function download(blob: Blob, name: string) {
  const anchor = document.createElement('a');
  const url = URL.createObjectURL(blob);
  anchor.href = url;
  anchor.download = name;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  // Some browsers start reading a download after returning from click().
  window.setTimeout(() => URL.revokeObjectURL(url), 30000);
}

/** A stand-alone plate, typeset at output resolution with no dependency on the photograph. */
function soundPrint(data: Spectrum, recording: Recording, cut: Cut): Promise<Blob> {
  const plate = document.createElement('canvas');
  plate.width = 2000;
  plate.height = 1250;
  const ctx = plate.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');

  const left = 152;
  const top = 252;
  const width = 1750;
  const height = 750;
  const right = left + width;
  ctx.fillStyle = '#F3F0E7';
  ctx.fillRect(0, 0, plate.width, plate.height);
  ctx.fillStyle = '#12251E';
  ctx.font = '500 82px Arial, sans-serif';
  ctx.fillText(recording.name, left - 4, 160, 1190);
  ctx.font = '32px Arial, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(recording.place ?? '', right, 119, 510);
  ctx.fillText(recording.date ?? '', right, 165, 510);
  ctx.putImageData(new ImageData(develop(data, cut, width, height), width, height), left, top);

  ctx.font = '26px Arial, sans-serif';
  ctx.strokeStyle = 'rgba(255,255,225,.2)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const x = left + width * i / 4;
    ctx.textAlign = i === 0 ? 'left' : i === 4 ? 'right' : 'center';
    ctx.fillText((cut.start + (cut.end - cut.start) * i / 4).toFixed(2) + ' s', x, top + height + 49);
    if (i > 0 && i < 4) {
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.lineTo(x, top + height);
      ctx.stroke();
    }
  }
  ctx.textAlign = 'right';
  const ticks = recording.hz === 4000 ? 4 : 3;
  for (let i = 0; i <= ticks; i++) {
    const y = top + height - height * i / ticks;
    ctx.fillText(String(recording.hz / 1000 * i / ticks) + (i === ticks ? ' kHz' : ''), left - 24, y + 9);
    if (i > 0 && i < ticks) {
      ctx.beginPath();
      ctx.moveTo(left, y);
      ctx.lineTo(right, y);
      ctx.stroke();
    }
  }

  ctx.fillText((cut.end - cut.start).toFixed(2) + ' s    /    ' + recording.source, right, 1167, 790);
  ctx.textAlign = 'left';
  if (recording.by) ctx.fillText('Recording by ' + recording.by, left, 1167, 900);
  return new Promise<Blob>((resolve, reject) => {
    plate.toBlob(blob => blob ? resolve(blob) : reject(new Error('PNG encoding failed')), 'image/png');
  });
}

const seconds = (n: number) => n.toFixed(2) + ' s';
const round = (n: number) => Math.round(n * 100) / 100;
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
// Clamp the endpoints before quantising so "Full recording" includes the last sample.
const snap = (n: number, min: number, max: number) => n <= min ? min : n >= max ? max : clamp(round(n), min, max);
type Tape = { buffer: AudioBuffer; spectrum: Spectrum };
type Marker = RefObject<HTMLSpanElement | null>;

function Arrow({ direction }: { direction: 'left' | 'right' | 'down' }) {
  return (
    <svg className={'lf-arrow lf-' + direction} aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M3 12h17M13 5l7 7-7 7" />
    </svg>
  );
}

function usePlayback(buffer: AudioBuffer | undefined, marker: Marker) {
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const context = useRef<AudioContext | null>(null);
  const source = useRef<AudioBufferSourceNode | null>(null);
  const frame = useRef(0);

  const stop = useCallback(() => {
    cancelAnimationFrame(frame.current);
    const node = source.current;
    if (node) {
      source.current = null;
      node.onended = null;
      node.stop();
      node.disconnect();
    }
    if (marker.current) marker.current.style.transform = 'translateX(0)';
    setPlaying(false);
  }, [marker]);

  useEffect(() => {
    const hide = () => { if (document.hidden) stop(); };
    document.addEventListener('visibilitychange', hide);
    return () => {
      document.removeEventListener('visibilitychange', hide);
      stop();
      void context.current?.close();
      context.current = null;
    };
  }, [stop]);

  function toggle(cut: Cut) {
    if (source.current) return stop();
    if (!buffer) return;
    setFailed(false);
    try {
      const audio = context.current ??= new AudioContext();
      const node = audio.createBufferSource();
      const resume = audio.resume();
      const from = audio.currentTime;
      const length = cut.end - cut.start;
      node.buffer = buffer;
      const level = audio.createGain();
      const fade = Math.min(0.005, length / 4);
      level.gain.setValueAtTime(0, from);
      level.gain.linearRampToValueAtTime(1, from + fade);
      level.gain.setValueAtTime(1, from + length - fade);
      level.gain.linearRampToValueAtTime(0, from + length);
      node.connect(level).connect(audio.destination);
      node.onended = stop;
      node.start(from, cut.start, length);
      source.current = node;
      setPlaying(true);
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const progress = () => {
        if (source.current !== node) return;
        const percent = Math.min(100, (audio.currentTime - from) * 100 / length);
        if (marker.current) marker.current.style.transform = 'translateX(' + percent + '%)';
        frame.current = requestAnimationFrame(progress);
      };
      if (!reduced) progress();
      void resume.catch(() => {
        if (source.current === node) { stop(); setFailed(true); }
      });
    } catch {
      stop();
      setFailed(true);
    }
  }

  return { playing, failed, toggle, stop };
}

function FrequencyPlot({ data, cut, dragging, marker, playing }: {
  data: Spectrum; cut: Cut; dragging: boolean; marker: Marker; playing: boolean;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ width: 720, height: 280 });

  useEffect(() => {
    const surface = canvas.current!;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      const ratio = Math.min(1.6, window.devicePixelRatio || 1, 1152 / width, 460 / height);
      if (width && height) setSize({ width: Math.round(width * ratio), height: Math.round(height * ratio) });
    });
    observer.observe(surface);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const surface = canvas.current;
      const ctx = surface?.getContext('2d', { alpha: false });
      if (!surface || !ctx) return;
      const width = dragging ? Math.min(440, size.width) : size.width;
      const height = dragging ? Math.min(170, size.height) : size.height;
      if (surface.width !== width) surface.width = width;
      if (surface.height !== height) surface.height = height;
      ctx.putImageData(new ImageData(develop(data, cut, width, height), width, height), 0, 0);
    });
    return () => cancelAnimationFrame(id);
  }, [cut, data, size, dragging]);

  const ticks = data.hz === 4000 ? 4 : 3;
  return (
    <div className="lf-graph" role="img" aria-label={
      'Spectrogram from ' + seconds(cut.start) + ' to ' + seconds(cut.end) +
      '. Frequency rises from 0 to ' + data.hz + ' hertz. Brighter gold shows stronger sound.'
    }>
      <div className="lf-plot" aria-hidden="true">
        <canvas ref={canvas} />
        {Array.from({ length: ticks + 1 }, (_, i) =>
          <span key={i} className="lf-frequency" style={{ bottom: (100 * i / ticks) + '%' }}>
            <span>{data.hz * i / ticks / 1000}{i === ticks && ' kHz'}</span>
          </span>
        )}
        {[0, 1, 2, 3, 4].map(i =>
          <span key={i} className={'lf-time lf-t' + i} style={{ left: (25 * i) + '%' }}>
            <span>{seconds(cut.start + (cut.end - cut.start) * i / 4)}</span>
          </span>
        )}
        <div className="lf-scan"><span hidden={!playing} ref={marker} /></div>
      </div>
    </div>
  );
}

function amplitudePath(peaks: Float32Array) {
  const top: string[] = [];
  const bottom: string[] = [];
  for (let x = 0; x < peaks.length; x += 2) {
    const amplitude = Math.max(0.7, 45 * Math.pow(Math.max(peaks[x], peaks[x + 1]), 0.75));
    top.push(x / 2 + ',' + (50 - amplitude).toFixed(1));
    bottom.push(x / 2 + ',' + (50 + amplitude).toFixed(1));
  }
  return 'M' + top.join(' ') + ' ' + bottom.reverse().join(' ') + 'Z';
}

type Edge = keyof Cut;
type Gesture = {
  id: number;
  mode: Edge | 'move' | 'draw';
  origin: number;
  original: Cut;
  width: number;
  left: number;
};

function Timeline({ data, cut, original, change, setDragging }: {
  data: Spectrum; cut: Cut; original: Cut; change: (cut: Cut) => void; setDragging: (dragging: boolean) => void;
}) {
  const gesture = useRef<Gesture | null>(null);
  const hint = useId();
  const path = useMemo(() => amplitudePath(data.peaks), [data]);
  const duration = data.duration;
  const minimum = Math.min(0.4, duration);
  const lastExcerpt = useRef(original);
  const full = cut.start === 0 && cut.end === duration;
  const left = cut.start / duration * 100;
  const right = 100 - cut.end / duration * 100;

  function move(start: number, length: number) {
    const next = snap(start, 0, duration - length);
    change({ start: next, end: Math.min(duration, next + length) });
  }

  function trim(edge: Edge, value: number, from: Cut) {
    const start = edge === 'start' ? snap(value, 0, from.end - minimum) : from.start;
    const end = edge === 'end' ? snap(value, from.start + minimum, duration) : from.end;
    change({ start, end });
  }

  function begin(e: PointerEvent<HTMLDivElement>) {
    if (!e.isPrimary || e.button !== 0 || gesture.current) return;
    const bounds = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - bounds.left;
    const l = left / 100 * bounds.width;
    const r = (100 - right) / 100 * bounds.width;
    const reach = e.pointerType === 'touch' ? 22 : 13;
    let mode: Gesture['mode'] = 'draw';
    if (x >= l - reach && x <= l + Math.min(7, (r - l) / 4)) mode = 'start';
    else if (x <= r + reach && x >= r - Math.min(7, (r - l) / 4)) mode = 'end';
    else if (!full && x > l && x < r) mode = 'move';
    gesture.current = {
      id: e.pointerId, origin: x, width: bounds.width, left: bounds.left, original: cut, mode,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    if (mode === 'draw' && !full) {
      const length = cut.end - cut.start;
      move(x / bounds.width * duration - length / 2, length);
    }
  }

  function adjust(e: PointerEvent<HTMLDivElement>) {
    const drag = gesture.current;
    if (!drag || e.pointerId !== drag.id) return;
    const x = e.clientX - drag.left;
    const delta = (x - drag.origin) / drag.width * duration;
    const { start, end } = drag.original;
    if (drag.mode === 'draw') {
      if (Math.abs(x - drag.origin) < 3) return;
      const a = snap(Math.min(drag.origin, x) / drag.width * duration, 0, duration - minimum);
      const b = snap(Math.max(drag.origin, x) / drag.width * duration, a + minimum, duration);
      change({ start: a, end: b });
    } else if (drag.mode === 'move') {
      move(start + delta, end - start);
    } else {
      trim(drag.mode, drag.original[drag.mode] + delta, drag.original);
    }
  }

  function finish(e: PointerEvent<HTMLDivElement>) {
    const drag = gesture.current;
    if (!drag || e.pointerId !== drag.id) return;
    if (e.type === 'pointercancel') change(drag.original);
    gesture.current = null;
    setDragging(false);
  }

  function keys(e: KeyboardEvent, edge: Edge) {
    const key = e.key;
    if (!['ArrowLeft', 'ArrowDown', 'ArrowRight', 'ArrowUp', 'Home', 'End', 'PageUp', 'PageDown'].includes(key)) return;
    e.preventDefault();
    const negative = key === 'ArrowLeft' || key === 'ArrowDown' || key === 'PageDown';
    const step = key.startsWith('Page') ? 1 : e.shiftKey ? 0.1 : 0.01;
    const value = key === 'Home' ? 0 : key === 'End' ? duration : cut[edge] + (negative ? -step : step);
    trim(edge, value, cut);
  }

  return (
    <div className="lf-timeline">
      <div className="lf-instruction">
        <span id={hint}>Drag to select<span className="lf-sr">, or use the arrow keys to trim each edge. Hold Shift for tenths of a second.</span></span>
        <button type="button" onClick={() => {
          if (!full) lastExcerpt.current = cut;
          change(full ? lastExcerpt.current : { start: 0, end: duration });
        }}>
          {full ? 'Restore excerpt' : 'Full recording · ' + seconds(duration)}
        </button>
      </div>
      <div className="lf-track" role="group" aria-label="Select part of the recording"
        onPointerDown={begin} onPointerMove={adjust} onPointerUp={finish}
        onPointerCancel={finish} onLostPointerCapture={finish}>
        <svg aria-hidden="true" viewBox="0 0 900 100" preserveAspectRatio="none">
          <path d={path} fill="currentColor" />
        </svg>
        <svg aria-hidden="true" viewBox="0 0 900 100" preserveAspectRatio="none"
          style={{ clipPath: 'inset(0 ' + right + '% 0 ' + left + '%)' }}>
          <path d={path} fill="currentColor" />
        </svg>
        <div className="lf-window" style={{ left: left + '%', right: right + '%' }} />
        {(['start', 'end'] as const).map(edge => (
          <span key={edge} className={'lf-edge lf-' + edge} tabIndex={0} role="slider"
            aria-label={'Excerpt ' + edge} aria-describedby={hint}
            aria-valuemin={edge === 'start' ? 0 : round(cut.start + minimum)}
            aria-valuemax={edge === 'start' ? round(cut.end - minimum) : round(duration)}
            aria-valuenow={round(cut[edge])} aria-valuetext={seconds(cut[edge])}
            style={{ left: (100 * cut[edge] / duration) + '%' }}
            onKeyDown={e => keys(e, edge)} />
        ))}
      </div>
    </div>
  );
}

function initialRange(duration: number, requested?: Cut): Cut {
  const minimum = Math.min(duration, 0.4);
  const a = requested?.start ?? 0;
  const b = requested?.end ?? Math.min(duration, 4);
  const start = snap(Number.isFinite(a) ? a : 0, 0, duration - minimum);
  const end = snap(Number.isFinite(b) ? b : duration, start + minimum, duration);
  return { start, end };
}

function Editor({ recording, audio, onExcerpt }: {
  recording: Recording;
  audio: Blob | ArrayBuffer;
  onExcerpt?: SonogramProps['onExcerpt'];
}) {
  const { id, name, rate, hz, initial } = recording;
  const [loaded, setLoaded] = useState<{ audio: Blob | ArrayBuffer; tape: Tape; original: Cut }>();
  const tape = loaded?.audio === audio ? loaded.tape : undefined;
  const [cut, setCut] = useState<Cut>({ start: 0, end: 0 });
  const [dragging, setDragging] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, retry] = useState(0);
  const [exporting, setExporting] = useState(false);
  const [notice, setNotice] = useState('');
  const marker = useRef<HTMLSpanElement>(null);
  const loading = useRef<HTMLDivElement>(null);
  const { playing, failed: silent, toggle, stop } = usePlayback(tape?.buffer, marker);

  // A freshly constructed callback or options object must not restart decoding.
  const receive = useRef(onExcerpt);
  useEffect(() => { receive.current = onExcerpt; }, [onExcerpt]);
  const reporting = !!onExcerpt;
  useEffect(() => {
    if (!reporting) return;
    if (!tape || dragging) {
      receive.current?.(null);
      return;
    }
    const { start, end } = cut;
    const { buffer } = tape;
    const { sampleRate, numberOfChannels: channels } = buffer;
    receive.current?.({
      id, name, start, end, sampleRate, channels,
      frames: Math.round(end * sampleRate) - Math.round(start * sampleRate),
      toWav: () => waveFile(buffer, { start, end }),
    });
  }, [reporting, id, name, tape, cut, dragging]);
  useEffect(() => () => { receive.current?.(null); }, []);

  useEffect(() => {
    stop();
    setNotice('');
    setFailed(false);
    setDragging(false);
    setLoaded(undefined);
    const controller = new AbortController();
    const { signal } = controller;
    async function load() {
      const bytes = audio instanceof ArrayBuffer ? audio.slice(0) : await audio.arrayBuffer();
      if (signal.aborted) return;
      const decoder = new OfflineAudioContext(2, 1, rate);
      const buffer = await decoder.decodeAudioData(bytes);
      if (signal.aborted) return;
      if (buffer.duration < 0.01 || buffer.numberOfChannels > 2) throw new Error('Unsupported recording');
      const spectrum = await analyse(buffer, hz, signal);
      if (signal.aborted) return;
      const original = initialRange(buffer.duration, initial);
      setCut(original);
      setLoaded({ audio, tape: { buffer, spectrum }, original });
    }
    const begin = () => { void load().catch(() => { if (!signal.aborted) setFailed(true); }); };
    let observer: IntersectionObserver | undefined;
    if (loading.current && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting || signal.aborted) return;
        observer?.disconnect();
        begin();
      }, { rootMargin: '240px' });
      observer.observe(loading.current);
    } else begin();
    return () => { observer?.disconnect(); controller.abort(); };
  }, [audio, rate, hz, initial?.start, initial?.end, attempt, stop]);

  function change(next: Cut) {
    if (next.start === cut.start && next.end === cut.end) return;
    stop();
    setNotice('');
    setCut(next);
  }

  async function save(format: 'wav' | 'png') {
    if (!tape) return;
    const filename = fileStem(recording.source) + '-' + cut.start.toFixed(2) + '-' + cut.end.toFixed(2) + '.' + format;
    try {
      setExporting(true);
      const blob = format === 'wav' ? waveFile(tape.buffer, cut) : await soundPrint(tape.spectrum, recording, cut);
      download(blob, filename);
      setNotice('Download requested for ' + filename);
    } catch {
      setNotice('Could not create the file. Try again.');
    } finally {
      setExporting(false);
    }
  }

  if (!tape || !loaded) return (
    <div className="lf-loading" ref={loading} role="status">
      {failed ? <>
        <span>Couldn’t decode this recording. Try a mono or stereo audio file.</span>
        <button type="button" onClick={() => { setFailed(false); retry(attempt + 1); }}>Try again</button>
      </> : 'Reading the recording…'}
    </div>
  );

  return (
    <>
      <FrequencyPlot data={tape.spectrum} cut={cut} dragging={dragging} marker={marker} playing={playing} />
      <Timeline data={tape.spectrum} cut={cut} original={loaded.original} change={change} setDragging={setDragging} />
      <div className="lf-actions">
        <button type="button" className="lf-play" aria-label={playing ? 'Stop excerpt' : 'Play excerpt, ' + seconds(cut.end - cut.start)}
          onClick={() => toggle(cut)}>
          <span className="lf-disc">
            <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
              {playing ? <rect x="5" y="5" width="14" height="14" rx="1" /> : <path d="M6 3.5 21 12 6 20.5Z" />}
            </svg>
          </span>
          {seconds(cut.end - cut.start)}
        </button>
        <div className="lf-save">
          <button type="button" disabled={exporting} onClick={() => void save('wav')} aria-label="Download excerpt as WAV">
            <Arrow direction="down" /> WAV
          </button>
          <button type="button" disabled={exporting} onClick={() => void save('png')} aria-label="Download spectrogram print as PNG">
            <Arrow direction="down" /> Print
          </button>
        </div>
      </div>
      <span className={notice.startsWith('Could') || silent ? 'lf-message' : 'lf-sr'} role="status">
        {silent ? 'Audio is unavailable. Try playing the excerpt again.' : notice}
      </span>
    </>
  );
}

function fileStem(source: string) {
  return source.replace(/\.[^.]+$/, '').replace(/[^\p{L}\p{N}._-]+/gu, '-')
    .replace(/^[.-]+|[.-]+$/g, '').slice(0, 100) || 'recording';
}

function Portrait({ photo, by }: { photo: NonNullable<SonogramProps['photo']>; by: string | undefined }) {
  const { data } = photo;
  const [preview, setPreview] = useState<{ file: Blob; src: string }>();
  useEffect(() => {
    if (!data) return;
    const src = URL.createObjectURL(data);
    setPreview({ file: data, src });
    return () => URL.revokeObjectURL(src);
  }, [data]);
  const [fx, fy, scale] = photo.focus ?? [50, 50, 1];
  const x = clamp(fx, 0, 100);
  const y = clamp(fy, 0, 100);
  const zoom = clamp(scale, 1, 8);
  return (
    <figure className="lf-portrait">
      {data && preview?.file === data && (
        <img key={preview.src} src={preview.src} alt={photo.alt}
          style={{
            objectPosition: x + '% ' + y + '%', transformOrigin: x + '% ' + y + '%',
            transform: (zoom >= 2 ? 'translate(' + clamp(50 - x, -(100 - x) * (zoom - 1), x * (zoom - 1)) + '%, ' +
              clamp(48 - y, -(100 - y) * (zoom - 1), y * (zoom - 1)) + '%) ' : '') + 'scale(' + zoom + ')',
          }} />
      )}
      <figcaption className="lf-sr">
        {photo.by && 'Photograph by ' + photo.by + '. '}{by && 'Recording by ' + by + '.'}
      </figcaption>
    </figure>
  );
}

function FileChooser({ choose, replace }: { choose: (file: File) => void; replace?: boolean }) {
  return (
    <label className="lf-choose">
      {replace ? 'Open another file' : 'Choose audio'}
      <input type="file" accept="audio/*" onChange={event => {
        const input = event.currentTarget;
        const file = input.files?.[0];
        if (file) choose(file);
        input.value = '';
      }} />
    </label>
  );
}

export function Sonogram({
  audio, name, fileName, place, date, by, photo, initial, sampleRate = 48000, maxHz = 6000,
  gallery, loading = false, onExcerpt, className = '', style,
}: SonogramProps) {
  const [local, setLocal] = useState<File>();
  const input = audio ?? (loading ? undefined : local);
  const title = useId();
  const classes = ('lf-field ' + className).trim();
  const choices = gallery?.items ?? [];
  const index = choices.findIndex(item => item.id === gallery?.selected);
  const menu = !!gallery && index >= 0 && choices.length > 1;
  const shift = (step: number) => gallery?.onSelect(choices[(index + step + choices.length) % choices.length].id);
  const filename = fileName ?? (input && 'name' in input && typeof input.name === 'string' ? input.name : '');
  const displayName = name?.trim() || choices[index]?.name || filename.replace(/\.[^.]+$/, '') || 'Recording';
  const rate = Number.isFinite(sampleRate) ? Math.round(clamp(sampleRate, 8000, 96000)) : 48000;
  const recording: Recording = {
    id: gallery?.selected ?? (filename || displayName), name: displayName,
    source: filename || displayName, place, date, by, initial, rate,
    hz: maxHz > rate / 2 ? 4000 : maxHz,
  };

  if (!input && !loading) return (
    <section className={classes} style={style} aria-labelledby={title}>
      <div className="lf-empty">
        <h2 id={title}>Explore a recording</h2>
        <p>Choose an audio file to hear a passage and see its spectrogram. It stays on this device.</p>
        <FileChooser choose={setLocal} />
      </div>
    </section>
  );

  return (
    <section className={classes} style={style} aria-labelledby={title}>
      <div className={'lf-plate' + (photo ? '' : ' lf-solo')}>
        {photo && <Portrait photo={photo} by={by} />}
        <div className="lf-studio">
          <div className="lf-heading">
            <div className="lf-subject">
              <h2 id={title} aria-live="polite">{displayName}</h2>
              {menu && gallery && <>
                <svg aria-hidden="true" width="22" height="14" viewBox="0 0 22 14" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="m2 2 9 9 9-9" />
                </svg>
                <select aria-label="Choose a recording" value={gallery.selected}
                  onChange={event => gallery.onSelect(event.target.value)}>
                  {choices.map(item => <option value={item.id} key={item.id}>{item.name}</option>)}
                </select>
              </>}
            </div>
            {(place || date || by) && <p>
              {place || (!date && by)}{place && date && <span> · </span>}{date}
            </p>}
            {menu ? (
              <div className="lf-switch">
                <button type="button" aria-label="Previous recording" onClick={() => shift(-1)}><Arrow direction="left" /></button>
                <button type="button" aria-label="Next recording" onClick={() => shift(1)}><Arrow direction="right" /></button>
              </div>
            ) : !audio && !loading ? (
              <div className="lf-switch"><FileChooser choose={setLocal} replace /></div>
            ) : null}
          </div>
          {input ? (
            <Editor key={JSON.stringify([recording.id, rate, recording.hz, initial?.start, initial?.end])}
              recording={recording} audio={input} onExcerpt={onExcerpt} />
          ) : <div className="lf-loading" role="status">Reading the recording…</div>}
        </div>
      </div>
    </section>
  );
}
