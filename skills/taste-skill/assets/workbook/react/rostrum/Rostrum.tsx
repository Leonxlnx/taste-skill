'use client';

import { memo, useEffect, useId, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, PointerEvent } from "react";
import "./rostrum.css";

const ratios = { "16:9": 16 / 9, "4:3": 4 / 3, "1:1": 1, "9:16": 9 / 16, "2.39:1": 2.39 };
const fps = 24;
const maxZoom = 6;
const corners = ["nw", "ne", "se", "sw"] as const;
const keys = ["start", "end"] as const;
type Key = typeof keys[number];
type Corner = typeof corners[number];
type Size = { width: number; height: number };
type Aspect = keyof typeof ratios;
type CSS = CSSProperties & { [key: string]: string | number | undefined };
export type Aim = { x: number; y: number; zoom: number };
export type Shot = { start: Aim; end: Aim; aspect: Aspect; duration: number; acceleration: number };
export type RostrumProps = {
  title: string;
  credit?: string;
  image: Size & { src: string; alt: string };
  initialShot?: Partial<Shot>;
  onChange?: (shot: Shot) => void;
  className?: string;
};

const defaults: Shot = {
  start: { x: 0.39, y: 0.35, zoom: 1.5 },
  end: { x: 0.63, y: 0.66, zoom: 2.4 },
  aspect: "16:9", duration: 4, acceleration: 68,
};
const clamp = (n: number, low = 0, high = 1) => Math.min(high, Math.max(low, n));
const percent = (n: number) => n * 100 + "%";
const pixels = (n: number) => Math.round(n).toLocaleString("en-US");
const magnification = (n: number) => n.toFixed(2) + "×";
const endTime = (key: Key) => key === "start" ? 0 : 1;
const nameFor = (key: Key) => key === "start" ? "Start" : "End";
const letter = (key: Key) => key === "start" ? "A" : "B";
const pad = (n: number) => String(n).padStart(2, "0");
const clock = (frame: number) => [Math.floor(frame / (60 * fps)), Math.floor(frame / fps) % 60, frame % fps].map(pad).join(":");

// Coordinates are in fractions of the unscaled original, including the paper margins.
function crop(aim: Aim, size: Size, aspect: Aspect) {
  const relativeAspect = ratios[aspect] * size.height / size.width;
  const zoom = clamp(aim.zoom, 1, maxZoom);
  const w = Math.min(1, relativeAspect) / zoom;
  const h = Math.min(1, 1 / relativeAspect) / zoom;
  return { w, h, x: clamp(aim.x, w / 2, 1 - w / 2), y: clamp(aim.y, h / 2, 1 - h / 2), zoom };
}
type Crop = ReturnType<typeof crop>;

function normalize(shot: Shot, size: Size): Shot {
  const fit = (aim: Aim) => {
    const { x, y, zoom } = crop(aim, size, shot.aspect);
    return { x, y, zoom };
  };
  return {
    ...shot, start: fit(shot.start), end: fit(shot.end),
    duration: clamp(Math.round(shot.duration * 2) / 2, 1, 20),
    acceleration: clamp(Math.round(shot.acceleration), 0, 100),
  };
}

// A raised cosine brings velocity up to cruising speed. Integrating the two
// symmetric ramps keeps both the path length and the duration exact.
function ease(t: number, amount: number) {
  const r = amount / 200;
  if (!r || t === 0 || t === 1) return t;
  const u = Math.min(t, 1 - t);
  const d = (u < r ? (u - r / Math.PI * Math.sin(Math.PI * u / r)) / 2 : u - r / 2) / (1 - r);
  return t > 0.5 ? 1 - d : d;
}

export function sampleShot(shot: Shot, size: Size, progress: number): Crop {
  const a = crop(shot.start, size, shot.aspect);
  const b = crop(shot.end, size, shot.aspect);
  const t = ease(clamp(progress), shot.acceleration);
  if (t <= 0) return a;
  if (t >= 1) return b;
  // Pitch the pan to the changing field of view. Equal increments of log zoom
  // then produce equal screen-space travel throughout the constant-speed part.
  const logWidth = Math.log(a.zoom / b.zoom);
  const d = Math.abs(logWidth) < 1e-8 ? t : Math.expm1(t * logWidth) / Math.expm1(logWidth);
  return crop({
    x: a.x + (b.x - a.x) * d,
    y: a.y + (b.y - a.y) * d,
    zoom: a.zoom * Math.exp(-t * logWidth),
  }, size, shot.aspect);
}

function bounds(c: Crop): CSSProperties {
  return { width: percent(c.w), height: percent(c.h), left: percent(c.x - c.w / 2), top: percent(c.y - c.h / 2) };
}

const icons = {
  reverse: "M3 8h17m-4-4 4 4-4 4M21 16H4m4-4-4 4 4 4",
  reset: "M4 10a8 8 0 1 1 1.3 7M4 4v6h6",
  expand: "M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6",
  close: "M5 5l14 14M5 19 19 5",
  source: "M3.5 4.5h17v15h-17zM4 16l5.5-5.5 4.5 4.5 2-2 4 4M16.5 8.5a1 1 0 1 1-2 0 1 1 0 1 1 2 0",
  preview: "M3 4.5h18V17H3zM8 20h8M12 17v3",
  grid: "M3 3h18v18H3zM9 3v18m6-18v18M3 9h18M3 15h18",
  ratio: "M3 6h18v12H3z",
  down: "m6 9 6 6 6-6",
  minus: "M5 12h14",
  plus: "M5 12h14M12 5v14",
  start: "M5 5v14M19 5 8.5 12 19 19z",
  end: "M19 5v14M5 5l10.5 7L5 19z",
  previous: "M16 5 9 12l7 7",
  next: "m8 5 7 7-7 7",
  play: "M7 4.5a1 1 0 0 1 1.53-.85l12 7.5a1 1 0 0 1 0 1.7l-12 7.5A1 1 0 0 1 7 19.5z",
  pause: "M6 4h4v16H6zM14 4h4v16h-4z",
  clock: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 6v6l4 2",
  path: "M8 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM21 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM7.5 15.5l9-7",
  curve: "M2 19C15 19 9 5 22 5",
};

function Icon({ name, size = 18 }: { name: keyof typeof icons; size?: number }) {
  const solid = name === "play" || name === "pause";
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill={solid ? "currentColor" : "none"}
      stroke={solid ? "none" : "currentColor"} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
      <path d={icons[name]} />
    </svg>
  );
}

function Mark() {
  return (
    <svg width="30" height="30" viewBox="0 0 30 30" fill="none" aria-hidden="true">
      <path d="M1 3h21v6h-4V7H5v9h3v4H1z" fill="currentColor" />
      <path d="M8 10h21v17H8zm4 4v9h13v-9z" fill="var(--rt-blue)" fillRule="evenodd" />
      <path d="m17 16 4 2.5-4 2.5z" fill="var(--rt-blue)" />
    </svg>
  );
}

function Exposure({ src, view }: { src: string; view: Crop }) {
  const tx = percent(0.5 - view.x / view.w);
  const ty = percent(0.5 - view.y / view.h);
  return <img className="rt-exposure" alt="" src={src} draggable={false}
    style={{ transform: "translate(" + tx + "," + ty + ") scale(" + 1 / view.w + "," + 1 / view.h + ")" }} />;
}

const Frames = memo(function Frames({ src, size, shot }: { src: string; size: Size; shot: Shot }) {
  const strip = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(10);
  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return;
      const { width, height } = entry.contentRect;
      if (height > 0) setCount(clamp(Math.round(width / height / ratios[shot.aspect]), 3, 54));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [shot.aspect]);
  return (
    <div className="rt-cells" ref={strip} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <div className="rt-cell" key={i}>
          <div className="rt-cell-image">
            <Exposure src={src} view={sampleShot(shot, size, i / (count - 1))} />
          </div>
        </div>
      ))}
    </div>
  );
});

function Curve({ amount }: { amount: number }) {
  const points = Array.from({ length: 65 }, (_, i) => {
    const t = i / 64;
    const ramp = amount / 200;
    const speed = ramp ? 0.5 - 0.5 * Math.cos(Math.PI * clamp(Math.min(t, 1 - t) / ramp)) : 1;
    return (2 + 54 * t) + "," + (27 - 22 * speed);
  }).join(" ");
  return (
    <svg className="rt-curve" viewBox="0 0 58 30" fill="none" aria-hidden="true">
      <polygon points={"2,27 " + points + " 56,27"} fill="currentColor" opacity=".12" />
      <polyline points={points} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

type Drag = {
  id: number; key: Key; corner?: Corner; left: number; top: number;
  width: number; height: number; original: Crop;
};

function resize(original: Crop, corner: Corner, dx: number, dy: number, aspect: number): Aim {
  const sx = corner.endsWith("e") ? 1 : -1;
  const sy = corner.startsWith("s") ? 1 : -1;
  const anchorX = original.x - sx * original.w / 2;
  const anchorY = original.y - sy * original.h / 2;
  const availableX = sx > 0 ? 1 - anchorX : anchorX;
  const availableY = sy > 0 ? 1 - anchorY : anchorY;
  // Orthogonal projection onto the frame diagonal, measured in screen space.
  const scale = clamp(
    1 + (sx * dx / original.w * aspect ** 2 + sy * dy / original.h) / (aspect ** 2 + 1),
    original.zoom / maxZoom, Math.min(availableX / original.w, availableY / original.h, original.zoom),
  );
  return {
    x: anchorX + sx * original.w * scale / 2,
    y: anchorY + sy * original.h * scale / 2,
    zoom: original.zoom / scale,
  };
}

export function Rostrum(props: RostrumProps) {
  return <Desk key={props.image.src} {...props} />;
}

function Desk({ image, title, credit, initialShot, onChange, className }: RostrumProps) {
  const [size, setSize] = useState<Size>({ width: image.width, height: image.height });
  const [original] = useState<Shot>(() => ({ ...defaults, ...initialShot }));
  const [shot, setShot] = useState(() => normalize(original, size));
  const [active, setActive] = useState<Key>("start");
  const [progress, setProgress] = useState(0);
  const [playingFrom, setPlayingFrom] = useState<number | null>(null);
  const [guides, setGuides] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [presenting, setPresenting] = useState(false);
  const sheet = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const theatre = useRef<HTMLDialogElement>(null);
  const help = useId();
  const playing = playingFrom !== null;
  const selected = shot[active];
  const frameCount = shot.duration * fps;
  const frame = Math.round(progress * frameCount);
  const view = sampleShot(shot, size, progress);
  const travelX = (shot.end.x - shot.start.x) * size.width;
  const travelY = (shot.end.y - shot.start.y) * size.height;
  const distance = Math.hypot(travelX, travelY);
  const zoomName = nameFor(active) + " zoom";

  useEffect(() => {
    if (playingFrom === null) return;
    const start = performance.now();
    let request = 0;
    function tick(now: number) {
      const t = clamp((playingFrom ?? 0) + Math.max(0, now - start) / (shot.duration * 1000));
      setProgress(t);
      if (t < 1) request = requestAnimationFrame(tick);
      else {
        setPlayingFrom(null);
        setActive("end");
      }
    }
    request = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(request);
  }, [playingFrom, shot.duration, shot.start]);

  function seek(t: number) {
    setPlayingFrom(null);
    setProgress(clamp(t));
    if (t <= 0) setActive("start");
    if (t >= 1) setActive("end");
  }

  function play() {
    if (playing) setPlayingFrom(null);
    else {
      const from = progress >= 1 ? 0 : progress;
      setProgress(from);
      if (!from) setActive("start");
      setPlayingFrom(from);
    }
  }

  function commit(value: Shot) {
    const next = normalize(value, size);
    setPlayingFrom(null);
    setShot(next);
    onChange?.(next);
  }

  function edit(key: Key, aim: Aim) {
    seek(endTime(key));
    commit({ ...shot, [key]: aim });
  }

  function reverse() {
    commit({ ...shot, start: shot.end, end: shot.start });
    if (progress === 0 || progress === 1) {
      seek(0);
      return;
    }
    // At an interior playhead, reversing must keep the same exposure visible.
    setActive(active === "start" ? "end" : "start");
    setProgress(1 - progress);
    if (playing) setPlayingFrom(1 - progress);
  }

  function zoom(value: number) {
    edit(active, { ...selected, zoom: value });
  }

  function startDrag(event: PointerEvent<HTMLButtonElement>, key: Key) {
    if (!event.isPrimary || event.button !== 0 || !sheet.current) return;
    const rect = sheet.current.getBoundingClientRect();
    const corner = (event.target as HTMLElement).dataset.corner as Corner | undefined;
    drag.current = {
      id: event.pointerId, key, corner, left: event.clientX, top: event.clientY,
      width: rect.width, height: rect.height, original: crop(shot[key], size, shot.aspect),
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    seek(endTime(key));
  }

  function moveDrag(event: PointerEvent<HTMLButtonElement>) {
    const state = drag.current;
    if (!state || event.pointerId !== state.id) return;
    const dx = (event.clientX - state.left) / state.width;
    const dy = (event.clientY - state.top) / state.height;
    const start = state.original;
    edit(state.key, state.corner
      ? resize(start, state.corner, dx, dy, ratios[shot.aspect])
      : { x: start.x + dx, y: start.y + dy, zoom: start.zoom });
  }

  function nudge(event: KeyboardEvent<HTMLButtonElement>, key: Key) {
    const delta = event.shiftKey ? 10 : 1;
    const aim = { ...shot[key] };
    switch (event.key) {
      case "ArrowLeft": aim.x -= delta / size.width; break;
      case "ArrowRight": aim.x += delta / size.width; break;
      case "ArrowUp": aim.y -= delta / size.height; break;
      case "ArrowDown": aim.y += delta / size.height; break;
      case "+":
      case "=": aim.zoom += 0.05; break;
      case "-": aim.zoom -= 0.05; break;
      default: return;
    }
    event.preventDefault();
    event.stopPropagation();
    edit(key, aim);
  }

  function shortcuts(event: KeyboardEvent<HTMLElement>) {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement) return;
    if (event.key === " " && !(event.target instanceof HTMLButtonElement)) play();
    else if (event.key === "ArrowRight") seek((frame + 1) / frameCount);
    else if (event.key === "ArrowLeft") seek((frame - 1) / frameCount);
    else if (event.key === "Home") seek(0);
    else if (event.key === "End") seek(1);
    else return;
    event.preventDefault();
  }

  function transport(large: boolean) {
    return (
      <div className="rt-transport">
        <div className="rt-player">
          <div className="rt-time" title="Minutes, seconds, frames">
            <span>{clock(frame)}</span><span className="rt-total"> / {clock(frameCount)}</span>
          </div>
          <div className="rt-playback">
            {(["start", "previous", "play", "next", "end"] as const).map(action => {
              const labels = {
                start: "Go to start", previous: "Previous frame", play: playing ? "Pause" : "Play",
                next: "Next frame", end: "Go to end",
              };
              return (
                <button key={action} type="button" className={action === "play" ? "rt-play" : "rt-skip"}
                  title={labels[action]} aria-label={labels[action]}
                  onClick={() => {
                    if (action === "play") play();
                    else if (action === "start" || action === "end") seek(endTime(action));
                    else seek((frame + (action === "next" ? 1 : -1)) / frameCount);
                  }}>
                  <Icon name={action === "play" && playing ? "pause" : action} size={action === "play" ? 23 : 17} />
                </button>
              );
            })}
          </div>
          <div className="rt-info"><span>{magnification(view.zoom)}</span><span>{fps} fps</span></div>
        </div>
        <div className="rt-track" style={{ "--rt-t": percent(progress) } as CSS}>
          {!large && <Frames src={image.src} size={size} shot={shot} />}
          <div className="rt-playhead" />
          <input type="range" min={0} max={frameCount} step={1} value={frame} aria-label="Shot position"
            aria-valuetext={clock(frame) + " of " + clock(frameCount) + " at 24 frames per second"}
            onPointerDown={() => setPlayingFrom(null)}
            onChange={event => seek(Number(event.target.value) / frameCount)} />
        </div>
      </div>
    );
  }

  const vars = {
    "--rt-gate": ratios[shot.aspect], "--rt-paper": size.width / size.height,
    "--rt-x": percent(view.x), "--rt-y": percent(view.y),
    "--rt-dx": percent(100 / size.width), "--rt-dy": percent(100 / size.height),
  } as CSS;

  return (
    <section className={"rtm" + (className ? " " + className : "")} style={vars} aria-label="Rostrum camera"
      onKeyDown={shortcuts}>
      <div className="rt-workspace">
        <header className="rt-header">
          <div className="rt-wordmark"><Mark />Rostrum</div>
          <div className="rt-name"><h1>{title}</h1>{credit && <span>{credit}</span>}</div>
          <div className="rt-actions">
            <button type="button" aria-label="Reverse shot" title="Swap start and end" onClick={reverse}>
              <Icon name="reverse" /><span>Reverse</span>
            </button>
            <button type="button" aria-label="Reset shot" title="Restore original shot"
              onClick={() => { commit(original); setGuides(false); seek(0); }}>
              <Icon name="reset" /><span>Reset</span>
            </button>
            <button type="button" className="rt-present" title="Present shot" aria-label="Present shot" disabled={failed}
              onClick={() => { setPresenting(true); theatre.current?.showModal(); }}>
              <Icon name="expand" size={17} /><span>Present</span>
            </button>
          </div>
        </header>

        <div className="rt-source-bar rt-bar">
          <h2><Icon name="source" />Source plate</h2>
          <span>{pixels(size.width)} × {pixels(size.height)} px</span>
        </div>

        <div className="rt-stage rt-source">
          <p id={help} className="rt-sr">Drag a frame to move it. Drag a corner to resize it. Arrow keys move one pixel.
            Hold Shift for ten pixels. Plus and minus adjust zoom. Tap the paper to move the selected frame.</p>
          <div className="rt-fit">
            <div className="rt-sheet" ref={sheet} onClick={event => {
              if (event.target !== event.currentTarget || failed) return;
              const rect = event.currentTarget.getBoundingClientRect();
              edit(active, { ...selected, x: (event.clientX - rect.left) / rect.width, y: (event.clientY - rect.top) / rect.height });
            }}>
              <img key={attempt} className="rt-print" src={image.src} alt={image.alt} width={size.width} height={size.height}
                draggable={false} onError={() => { setFailed(true); setPlayingFrom(null); }}
                onLoad={event => {
                  const { naturalWidth: width, naturalHeight: height } = event.currentTarget;
                  if (width && height && (width !== size.width || height !== size.height)) {
                    const measured = { width, height };
                    setSize(measured);
                    setShot(previous => normalize(previous, measured));
                  }
                }} />
              {!failed && <>
                <span className="rt-ruler rt-horizontal" aria-hidden="true" />
                <span className="rt-ruler rt-vertical" aria-hidden="true" />
                <svg className="rt-path" aria-hidden="true">
                  {[3.5, 1.7].map((width, i) => <line key={width} x1={percent(shot.start.x)} y1={percent(shot.start.y)}
                    x2={percent(shot.end.x)} y2={percent(shot.end.y)} stroke={i ? "currentColor" : "white"}
                    strokeWidth={width} strokeDasharray={i ? "5 4" : undefined} />)}
                </svg>
                {distance > size.width * 0.25 && <span aria-hidden="true" className="rt-direction" style={{
                  left: percent((shot.start.x + shot.end.x) / 2), top: percent((shot.start.y + shot.end.y) / 2),
                  transform: "translate(-50%, -50%) rotate(" + Math.atan2(travelY, travelX) + "rad)",
                }}><Icon name="next" size={17} /></span>}
                {keys.map(key => {
                  const c = crop(shot[key], size, shot.aspect);
                  return (
                    <button className="rt-crop" key={key} type="button" data-frame={key} style={bounds(c)}
                      aria-label={nameFor(key) + " frame"} aria-pressed={active === key} aria-describedby={help + "-" + key + " " + help}
                      title={nameFor(key) + " · " + pixels(c.x * size.width) + ", " + pixels(c.y * size.height) + " px · " + magnification(c.zoom)}
                      onPointerDown={e => startDrag(e, key)} onPointerMove={moveDrag}
                      onLostPointerCapture={e => { if (drag.current?.id === e.pointerId) drag.current = null; }}
                      onClick={() => seek(endTime(key))} onKeyDown={e => nudge(e, key)}>
                      <span className="rt-sr" id={help + "-" + key}>
                        Center at {pixels(c.x * size.width)} pixels across and {pixels(c.y * size.height)} pixels down.
                        Zoom {magnification(c.zoom)}.
                      </span>
                      <span className="rt-tag" data-inset={c.y - c.h / 2 < 0.055}>{letter(key)}</span>
                      <span className="rt-pin" />
                      {corners.map(corner => <span className="rt-grip" key={corner} data-corner={corner} />)}
                    </button>
                  );
                })}
                {progress > 0 && progress < 1 && <div className="rt-moving" aria-hidden="true" style={bounds(view)}>
                  <span className="rt-pin" />
                </div>}
              </>}
            </div>
          </div>
        </div>

        <div className="rt-frame-controls">
          <h2 className="rt-phone-title">Source plate</h2>
          <div className="rt-choose" role="group" aria-label="Edit frame">
            {keys.map(key => (
              <button type="button" key={key} aria-pressed={key === active} aria-label={"Edit " + key + " frame"}
                onClick={() => seek(endTime(key))}>
                <span aria-hidden="true">{letter(key)}</span>{nameFor(key)}
              </button>
            ))}
          </div>
          <button type="button" className="rt-restore" title={"Restore original " + active + " framing"}
            aria-label={"Restore " + active + " frame"} onClick={() => edit(active, original[active])}>
            <Icon name="reset" size={16} />Reframe
          </button>
          <div className="rt-zoom">
            <span className="rt-param">Zoom</span>
            <button type="button" className="rt-minus" aria-label="Zoom out" disabled={selected.zoom <= 1}
              onClick={() => zoom(selected.zoom - 0.1)}><Icon name="minus" size={16} /></button>
            <input className="rt-slider" type="range" aria-label={zoomName} min={1} max={maxZoom} step={0.01}
              value={selected.zoom} aria-valuetext={magnification(selected.zoom)} onChange={e => zoom(Number(e.target.value))}
              style={{ "--rt-fill": percent((selected.zoom - 1) / (maxZoom - 1)) } as CSS} />
            <button type="button" className="rt-plus" aria-label="Zoom in" disabled={selected.zoom >= maxZoom}
              onClick={() => zoom(selected.zoom + 0.1)}><Icon name="plus" size={16} /></button>
            <span className="rt-magnification">{magnification(selected.zoom)}</span>
          </div>
        </div>

        <div className="rt-preview-bar rt-bar">
          <h2><Icon name="preview" />Shot preview</h2>
          <button type="button" title="Rule of thirds" aria-label="Rule of thirds" aria-pressed={guides}
            onClick={() => setGuides(!guides)}><Icon name="grid" size={17} /></button>
          <label className="rt-aspect">
            <Icon name="ratio" size={18} />
            <select aria-label="Aspect ratio" value={shot.aspect}
              onChange={e => commit({ ...shot, aspect: e.target.value as Aspect })}>
              {Object.keys(ratios).map(ratio => <option key={ratio}>{ratio}</option>)}
            </select>
            <Icon name="down" size={14} />
          </label>
        </div>

        <div className="rt-stage rt-preview">
          <div className="rt-fit">
            {failed ? (
              <div role="alert" className="rt-error">
                Unable to load the plate.
                <button type="button" onClick={() => { setFailed(false); setAttempt(n => n + 1); }}>Retry</button>
              </div>
            ) : (
              <div className="rt-gate" role="img" aria-label={"Shot preview of " + title}>
                <Exposure src={image.src} view={view} />
                {guides && <div className="rt-guides" />}
              </div>
            )}
          </div>
        </div>

        {transport(false)}

        <div className="rt-motion">
          <div className="rt-duration">
            <span className="rt-param"><Icon name="clock" size={16} />Duration</span>
            <div className="rt-stepper">
              <button type="button" aria-label="Shorten shot" disabled={shot.duration <= 1}
                onClick={() => commit({ ...shot, duration: shot.duration - 0.5 })}><Icon name="minus" size={16} /></button>
              <span>{shot.duration.toFixed(1)} s</span>
              <button type="button" aria-label="Lengthen shot" disabled={shot.duration >= 20}
                onClick={() => commit({ ...shot, duration: shot.duration + 0.5 })}><Icon name="plus" size={16} /></button>
            </div>
          </div>
          <div className="rt-accel" title="Share of the shot spent accelerating and decelerating">
            <span className="rt-param"><Icon name="curve" size={17} />Acceleration</span>
            <span className="rt-amount">{shot.acceleration}%</span>
            <div>
              <Curve amount={shot.acceleration} />
              <input aria-label="Acceleration" className="rt-slider" type="range" min={0} max={100} step={1}
                value={shot.acceleration} aria-valuetext={shot.acceleration + "% of duration spent changing speed"}
                onChange={e => commit({ ...shot, acceleration: Number(e.target.value) })}
                style={{ "--rt-fill": shot.acceleration + "%" } as CSS} />
            </div>
          </div>
          <div className="rt-travel" title="Total distance between frame centers in source pixels">
            <span className="rt-param"><Icon name="path" size={17} />Travel</span>
            <span className="rt-distance">{pixels(distance)} <span>px</span></span>
            <span className="rt-span">{magnification(shot.start.zoom)} → {magnification(shot.end.zoom)}</span>
          </div>
        </div>
      </div>

      <dialog className="rt-theatre" ref={theatre} aria-label="Shot presentation"
        onClose={() => { setPlayingFrom(null); setPresenting(false); }}>
        {presenting && <>
          <div className="rt-theatre-head">
            <span>{title}</span>
            <button type="button" aria-label="Close presentation" onClick={() => theatre.current?.close()}><Icon name="close" /></button>
          </div>
          <div className="rt-screen">
            <button className="rt-gate" type="button" aria-label={playing ? "Pause preview" : "Play preview"} onClick={play}>
              <Exposure src={image.src} view={view} />
            </button>
          </div>
          {transport(true)}
        </>}
      </dialog>
    </section>
  );
}
