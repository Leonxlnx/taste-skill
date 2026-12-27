"use client";

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, PointerEvent, ReactNode } from "react";
import "./plume.css";

type Point = { x: number; y: number };
type Size = { width: number; height: number };
type Frame = Point & Size;
export type PlumeRegion = readonly [centerX: number, centerY: number, radiusX: number, radiusY: number];
export type PlumePrint = {
  name: string;
  url: string;
  aspect?: number;
  home?: Point;
  regions?: readonly PlumeRegion[];
  scale?: number;
};

export type PlumeCollection = readonly [PlumePrint, PlumePrint, ...PlumePrint[]];
export type PlumeProps = {
  prints: PlumeCollection;
  caption?: ReactNode;
  credit?: ReactNode;
  className?: string;
  style?: CSSProperties;
};

const center = { x: .5, y: .5 };
const defaultRegions: readonly PlumeRegion[] = [[.5, .5, .44, .44]];
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const linear = Array.from({ length: 256 }, (_, i) =>
  i < 11 ? i / 3294.6 : ((i / 255 + .055) / 1.055) ** 2.4
);

function oklab(pixels: Uint8ClampedArray, index: number) {
  const r = linear[pixels[index * 4]];
  const g = linear[pixels[index * 4 + 1]];
  const b = linear[pixels[index * 4 + 2]];
  const l = Math.cbrt(.41222147 * r + .53633254 * g + .05144599 * b);
  const m = Math.cbrt(.2119035 * r + .68069955 * g + .10739696 * b);
  const s = Math.cbrt(.08830246 * r + .28171884 * g + .6299787 * b);
  return [
    .21045426 * l + .79361779 * m - .00407205 * s,
    1.9779985 * l - 2.42859221 * m + .45059371 * s,
    .02590404 * l + .78277177 * m - .80867577 * s,
  ] as const;
}

type IndexedPrint = Size & {
  image: HTMLImageElement;
  pixels: Uint8ClampedArray;
  candidates: Float32Array;
};

// One canvas read per sheet. Each downsampled pixel averages a tiny patch of ink.
async function indexPrint(print: PlumePrint): Promise<IndexedPrint> {
  const image = new Image();
  image.src = print.url;
  await image.decode();
  const canvas = document.createElement("canvas");
  const aspect = image.naturalWidth / image.naturalHeight;
  const width = canvas.width = Math.max(12, Math.min(288, Math.round(576 * aspect)));
  const height = canvas.height = Math.max(12, Math.min(576, Math.round(width / aspect)));
  const regions = print.regions?.length ? print.regions : defaultRegions;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Cannot sample this print.");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(image, 0, 0, width, height);
  const pixels = ctx.getImageData(0, 0, width, height).data;
  const candidates: number[] = [];
  for (let y = 2; y < height - 2; y += 2) {
    for (let x = 2; x < width - 2; x += 2) {
      const u = (x + .5) / width;
      const v = (y + .5) / height;
      if (!regions.some(([cx, cy, rx, ry]) =>
        ((u - cx) / rx) ** 2 + ((v - cy) / ry) ** 2 <= 1
      )) continue;
      const i = y * width + x;
      const [l, a, b] = oklab(pixels, i);
      if (l > .91) continue;
      if (l > .68 && a * a + b * b < .0036) {
        const row = width * 8;
        const g = i * 4 + 1;
        const edges = Math.abs(pixels[g - row] - pixels[g + row])
          + Math.abs(pixels[g - 8] - pixels[g + 8]);
        if (edges < 22) continue;
      }
      candidates.push(l, a, b, i);
    }
  }
  // An all-pale sheet or a very small region still needs a sample.
  if (!candidates.length) {
    const [x, y] = regions[0];
    const i = clamp(Math.floor(y * height), 0, height - 1) * width
      + clamp(Math.floor(x * width), 0, width - 1);
    candidates.push(...oklab(pixels, i), i);
  }
  return { image, pixels, width, height, candidates: new Float32Array(candidates) };
}

type Page = { id: number; center: Point; pick: Point };
type Match = { id: number; point: Point; hex: string };
const hexAt = (sheet: IndexedPrint, index: number) => {
  const i = index * 4;
  const rgb = sheet.pixels[i] * 65536 + sheet.pixels[i + 1] * 256 + sheet.pixels[i + 2];
  return "#" + rgb.toString(16).padStart(6, "0");
};
const cellAt = (sheet: IndexedPrint, point: Point) =>
  clamp(Math.floor(point.y * sheet.height), 0, sheet.height - 1) * sheet.width
  + clamp(Math.floor(point.x * sheet.width), 0, sheet.width - 1);
const pointAt = (sheet: IndexedPrint, cell: number) => ({
  x: (cell % sheet.width + .5) / sheet.width,
  y: (Math.floor(cell / sheet.width) + .5) / sheet.height,
});

function findMatch(sheets: IndexedPrint[], page: Page) {
  const sheet = sheets[page.id];
  const cell = cellAt(sheet, page.pick);
  const [l, a, b] = oklab(sheet.pixels, cell);
  let best = Infinity;
  let match: Match | undefined;
  for (let id = 0; id < sheets.length; id++) {
    if (id === page.id) continue;
    const data = sheets[id].candidates;
    let winner = -1;
    for (let i = 0; i < data.length; i += 4) {
      const d = (data[i] - l) ** 2 + (data[i + 1] - a) ** 2 + (data[i + 2] - b) ** 2;
      if (d < best) {
        best = d;
        winner = data[i + 3];
      }
    }
    if (winner !== -1) {
      match = { id, point: pointAt(sheets[id], winner), hex: hexAt(sheets[id], winner) };
    }
  }
  return { hex: hexAt(sheet, cell), dark: l < .66, match };
}

function openPage(id: number, point: Point = center): Page {
  return { id, center: point, pick: point };
}

function project(size: Size, page: Page, prints: PlumeCollection, sheets?: IndexedPrint[]): Frame {
  const { width: w, height: h } = size;
  const portrait = w / h < .95;
  const print = prints[page.id];
  const image = sheets?.[page.id].image;
  const aspect = image ? image.naturalWidth / image.naturalHeight : print.aspect ?? 1;
  const width = Math.min(w * (portrait ? 1.34 : 1), h * 2.1) * (print.scale ?? 1);
  const height = width / aspect;
  return {
    width, height,
    x: w * (portrait ? .535 : .49) - page.center.x * width,
    y: h * (portrait ? .394 : .467) - page.center.y * height,
  };
}

function layout(size: Size, page: Page, prints: PlumeCollection, sheets?: IndexedPrint[]) {
  const { width: w, height: h } = size;
  const portrait = w / h < .95;
  const frame = project(size, page, prints, sheets);
  const lens = portrait
    ? Math.min(w * .311, h * .194, 194)
    : Math.min(Math.max(125, w * .158), h * .267, 252);
  const preview = portrait
    ? Math.min(w * .39, h * .208, 225)
    : Math.min(w * .205, h * .312, 304);
  const source = {
    x: frame.x + page.pick.x * frame.width,
    y: frame.y + page.pick.y * frame.height,
  };
  const gap = (lens + preview) / 2 + Math.min(w * .063, 68);
  const right = w - preview / 2 - Math.min(w * .067, 105);
  const target = { x: right, y: h * (portrait ? (h < 620 ? .649 : .675) : .611) };
  if (Math.hypot(source.x - target.x, source.y - target.y) < gap) {
    if (portrait) target.y = h * .265;
    else {
      target.x = w - right;
      target.y = h * .503;
    }
  }
  return { frame, source, target, lens, preview, portrait };
}

const cropSpan = .432;

function Detail({ sheet, point, span }: {
  sheet: IndexedPrint; point: Point; span: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    const { image } = sheet;
    const side = span * image.naturalWidth;
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, 448, 448);
    ctx.drawImage(image, image.naturalWidth * point.x - side / 2,
      image.naturalHeight * point.y - side / 2, side, side, 0, 0, 448, 448);
  }, [sheet, point.x, point.y, span]);
  return <canvas aria-hidden="true" ref={ref} width={448} height={448} />;
}

function Arrow({ back = false }: { back?: boolean }) {
  return <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">
    <path d="M4 14h19m-8-8 8 8-8 8" stroke="currentColor" strokeWidth="1.85"
      strokeLinecap="round" strokeLinejoin="round" transform={back ? "rotate(180 14 14)" : undefined} />
  </svg>;
}

function Artwork({ print, frame }: { print: PlumePrint; frame: Frame }) {
  return <img className="plume-art" src={print.url} draggable={false}
    alt={print.name} style={{
      width: frame.width, height: frame.height, left: frame.x, top: frame.y,
    }} />;
}

type Move = "focus" | "retreat" | "next" | "previous";
type Book = { page: Page; trail: { page: Page; move: Move }[] };
type Travel = { to: Book; move: Move };
type Drag = Point & { id: number };
const duration = (move: Move) => move === "focus" || move === "retreat" ? 675 : 370;

export function Plume(props: PlumeProps) {
  if (!props.prints || props.prints.length < 2) {
    return <p role="status">Plume needs at least two prints.</p>;
  }
  // Only reset the search and history when the collection itself changes.
  return <PlumeViewer key={JSON.stringify(props.prints)} {...props} />;
}

function PlumeViewer({
  prints, caption = "Drag the lens to match a color.", credit, className = "", style,
}: PlumeProps) {
  const root = useRef<HTMLElement>(null);
  const help = useRef<HTMLDialogElement>(null);
  const lensButton = useRef<HTMLButtonElement>(null);
  const infoButton = useRef<HTMLButtonElement>(null);
  const textArc = useId();
  const pending = useRef<Promise<IndexedPrint[]> | null>(null);
  const [sheets, setSheets] = useState<IndexedPrint[]>();
  const [failed, setFailed] = useState(false);
  const [size, setSize] = useState<Size>({ width: 1200, height: 800 });
  const [book, setBook] = useState<Book>(() => ({ page: openPage(0, prints[0].home), trail: [] }));
  const [travel, setTravel] = useState<Travel | null>(null);
  const [dragging, setDragging] = useState(false);
  const drag = useRef<Drag | null>(null);
  const nextPoint = useRef<Point | null>(null);
  const raf = useRef(0);

  useLayoutEffect(() => {
    const node = root.current!;
    const measure = () => {
      const width = node.clientWidth;
      const height = node.clientHeight;
      if (width && height) setSize({ width, height });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf.current);
    };
  }, []);

  useEffect(() => {
    let mounted = true;
    pending.current ??= Promise.all(prints.map(indexPrint));
    pending.current.then(
      data => { if (mounted) setSheets(data); },
      () => { if (mounted) setFailed(true); },
    );
    return () => { mounted = false; };
  }, [prints]);

  useEffect(() => {
    if (!travel) return;
    const end = window.setTimeout(() => {
      setBook(travel.to);
      setTravel(null);
    }, duration(travel.move) + 35);
    return () => window.clearTimeout(end);
  }, [travel]);

  const retreat = travel?.move === "retreat";
  const page = retreat ? travel.to.page : book.page;
  const { frame, lens, source, target, preview, portrait } = layout(size, page, prints, sheets);
  const result = useMemo(() => sheets && findMatch(sheets, page), [sheets, page]);
  const match = result?.match;
  const overlay = travel && (retreat ? book.page : travel.to.page);
  const dest = overlay && project(size, overlay, prints, sheets);
  const zoom = travel && overlay && dest ? {
    "--plume-start-x": target.x + "px",
    "--plume-start-y": target.y + "px",
    "--plume-radius": preview / 2 + "px",
    "--plume-full": Math.hypot(size.width, size.height) + "px",
    "--plume-end-x": dest.x + overlay.center.x * dest.width + "px",
    "--plume-end-y": dest.y + overlay.center.y * dest.height + "px",
    "--plume-scale": preview / (dest.width * cropSpan),
    "--plume-duration": duration(travel.move) + "ms",
  } as CSSProperties : undefined;

  function navigate(to: Book, move: Move) {
    if (travel || drag.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setBook(to);
    else setTravel({ to, move });
  }

  function visit(next: Page, move: Move) {
    navigate({ page: next, trail: [...book.trail, { page, move }] }, move);
  }

  function back() {
    const last = book.trail[book.trail.length - 1];
    if (!last || travel || drag.current) return;
    (lensButton.current ?? infoButton.current)?.focus({ preventScroll: true });
    const reverse = last.move === "focus" ? "retreat" : last.move === "next" ? "previous" : "next";
    navigate({ page: last.page, trail: book.trail.slice(0, -1) }, reverse);
  }

  function follow() {
    if (match) visit(openPage(match.id, match.point), "focus");
  }

  function step(direction: -1 | 1) {
    const id = (page.id + prints.length + direction) % prints.length;
    visit(openPage(id, prints[id].home), direction === 1 ? "next" : "previous");
  }

  function sample(point: Point) {
    const pad = lens / 2 + 8;
    const pick = {
      x: clamp((clamp(point.x, pad, size.width - pad) - frame.x) / frame.width, .06, .94),
      y: clamp((clamp(point.y, pad, size.height - pad) - frame.y) / frame.height, .06, .94),
    };
    setBook(prev => ({ ...prev, page: { ...prev.page, pick } }));
  }

  function local(event: PointerEvent): Point {
    const bounds = root.current!.getBoundingClientRect();
    return {
      x: (event.clientX - bounds.left) * size.width / bounds.width,
      y: (event.clientY - bounds.top) * size.height / bounds.height,
    };
  }

  function begin(event: PointerEvent<HTMLDivElement>) {
    if (travel || drag.current || event.button !== 0 || !event.isPrimary) return;
    const p = local(event);
    const inside = Math.hypot(p.x - source.x, p.y - source.y) <= lens / 2;
    drag.current = {
      id: event.pointerId,
      x: inside ? p.x - source.x : 0,
      y: inside ? p.y - source.y : 0,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
    if (!inside) sample(p);
  }

  function move(event: PointerEvent) {
    const d = drag.current;
    if (!d || d.id !== event.pointerId) return;
    const p = local(event);
    nextPoint.current = { x: p.x - d.x, y: p.y - d.y };
    if (!raf.current) raf.current = requestAnimationFrame(() => {
      raf.current = 0;
      if (nextPoint.current) sample(nextPoint.current);
      nextPoint.current = null;
    });
  }

  function finish(event: PointerEvent) {
    if (drag.current?.id !== event.pointerId) return;
    cancelAnimationFrame(raf.current);
    raf.current = 0;
    if (nextPoint.current) sample(nextPoint.current);
    nextPoint.current = null;
    drag.current = null;
    setDragging(false);
    lensButton.current?.focus({ preventScroll: true });
  }

  function nudge(event: KeyboardEvent) {
    const d = event.shiftKey ? 30 : 6;
    const x = event.key === "ArrowRight" ? d : event.key === "ArrowLeft" ? -d : 0;
    const y = event.key === "ArrowDown" ? d : event.key === "ArrowUp" ? -d : 0;
    if (!x && !y) return;
    event.preventDefault();
    if (!travel) sample({ x: source.x + x, y: source.y + y });
  }

  const bend = Math.min(size.height * .17, Math.abs(source.x - target.x) * .28);
  const path = "M" + source.x + " " + source.y + " Q" +
    ((source.x + target.x) / 2 + (portrait ? -size.width * .19 : 0)) + " " +
    ((source.y + target.y) / 2 + bend) + " " + target.x + " " + target.y;

  return (
    <section ref={root} style={style} className={"plume " + className}
      aria-label="Plume color search" data-travel={travel?.move} data-dragging={dragging || undefined}
      onKeyDown={e => {
        if (e.key !== "Escape") return;
        if (help.current?.open) {
          e.stopPropagation();
        } else if (book.trail.length) {
          e.preventDefault();
          e.stopPropagation();
          back();
        }
      }}>
      <Artwork print={prints[page.id]} frame={frame} />
      {overlay && dest && <div className="plume-voyage" style={zoom} aria-hidden="true">
        <div className="plume-flight"><Artwork print={prints[overlay.id]} frame={dest} /></div>
      </div>}
      <div className="plume-paper" aria-hidden="true" />
      <div className="plume-brand">
        <h1>Plume<svg viewBox="0 0 53 60" fill="currentColor" aria-hidden="true">
          <path d="M4 46C-2 17 20 3 48 2 43 23 37 31 24 34l9 1Q22 45 9 47L4 57l-4-1Q9 32 34 14 12 27 4 46Z" />
        </svg></h1>
        {caption && <p>{caption}</p>}
      </div>
      <div className="plume-tools">
        {book.trail.length > 0 && <button className="plume-back" type="button" onClick={back}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="m8 4-5 5 5 5M3 9h11a6 6 0 0 1 0 12h-2"
              stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>Back
        </button>}
        <button ref={infoButton} type="button" className="plume-circle plume-info" aria-label="About Plume"
          onClick={() => help.current?.showModal()}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <circle cx="12" cy="5.6" r="1.52" /><rect x="10.85" y="10" width="2.3" height="10" rx="1" />
          </svg>
        </button>
      </div>
      <div className="plume-instruments">
        {match && <svg className="plume-link" aria-hidden="true">
          <path d={path} fill="none" stroke="white" strokeWidth="4.3" />
          <path d={path} fill="none" stroke="currentColor" strokeWidth="2.35" />
        </svg>}
        <div className="plume-field" onPointerDown={begin} onPointerMove={move}
          onPointerUp={finish} onPointerCancel={finish} onLostPointerCapture={finish}>
          {sheets && result && <button ref={lensButton} className="plume-lens" type="button"
            aria-label={"Sampled color " + result.hex + ". Move with arrow keys. Press Enter to open the match."}
            style={{
              left: source.x, top: source.y, width: lens, height: lens,
              backgroundColor: result.hex, color: result.dark ? "white" : "#101316",
            }}
            onKeyDown={nudge} onClick={event => { if (event.detail === 0) follow(); }}>
            <span className="plume-glass">
              <Detail sheet={sheets[page.id]} point={page.pick} span={lens * .755 / (frame.width * 1.77)} />
              <span className="plume-cross" />
            </span>
            <svg className="plume-rim" viewBox="0 0 200 200" fill="currentColor" aria-hidden="true">
              <path id={textArc} d="M 7,100 A 93,93 0 0 0 193,100" fill="none" />
              <text textAnchor="middle" fontSize="13.8" fontWeight="620" letterSpacing=".4">
                <textPath href={"#" + textArc} startOffset="50%">{result.hex}</textPath>
              </text>
              <g stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <path d="M94 9v5m6-5v5m6-5v5" />
              </g>
            </svg>
          </button>}
        </div>
        {match && sheets && <button type="button" className="plume-match" onClick={follow}
          aria-label={"Open match in " + prints[match.id].name + ", " + match.hex}
          style={{ left: target.x, top: target.y, width: preview, height: preview }}>
          <span className="plume-preview">
            <Detail sheet={sheets[match.id]} point={match.point} span={cropSpan} />
            <span className="plume-pin" style={{ backgroundColor: match.hex }} />
          </span>
          <span className="plume-go"><Arrow /></span>
          <span className="plume-open">Open match</span>
        </button>}
      </div>
      <div className="plume-caption">
        <div className="plume-species" aria-live="polite">{prints[page.id].name}</div>
        <div className="plume-nav">
          <button type="button" aria-label="Previous print" className="plume-circle"
            onClick={() => step(-1)}>
            <Arrow back />
          </button>
          <span>{page.id + 1}<span className="plume-slash">/</span>{prints.length}</span>
          <button type="button" aria-label="Next print" className="plume-circle"
            onClick={() => step(1)}>
            <Arrow />
          </button>
        </div>
      </div>
      {failed && <div className="plume-error" role="alert">The prints could not be sampled. Reload to try again.</div>}
      <dialog ref={help} className="plume-help" aria-label="About Plume"
        onClick={e => { if (e.target === e.currentTarget) help.current?.close(); }}>
        <div>
          <button type="button" className="plume-circle" aria-label="Close" onClick={() => help.current?.close()}>
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
              <path d="M5 5l12 12M5 17 17 5" stroke="currentColor" strokeWidth="1.7" />
            </svg>
          </button>
          <h2>Plume</h2>
          <p>Tap the print or drag the lens. Plume finds the closest color among the details sampled in other prints.</p>
          <p>Open the match to see it in place. Choose Back to return to the exact spot you left.</p>
          <p>With the lens focused, use the arrow keys to move and Enter to follow the color. Escape takes you back.</p>
          {credit && <p className="plume-credit">{credit}</p>}
        </div>
      </dialog>
    </section>
  );
}
