'use client'

import { useId, useLayoutEffect, useRef } from "react";
import type { MouseEvent } from "react";
import "./interval.css";

type Point = readonly [x: number, y: number];

/** All geometry is in pixels of the original photograph, before cropping. */
export interface IntervalPhoto {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Preferred centre of the crop, clamped to the edges of the photograph. */
  focus: Point;
  heading: string;
  /** A closed path describing the negative space in front of which type can be seen. */
  sky: string;
  baseline: number;
  /** Optional baseline for tight horizontal crops where letters could disappear behind a subject. */
  compactBaseline?: number;
  /** Reserve space to the right of this coordinate, for example for a face. */
  typeEndsAt?: number;
}

export interface IntervalProps {
  audience: IntervalPhoto & {
    /** Open path from the left edge to the right edge, along the top of the audience. */
    heads: string;
    horizon: number;
  };
  stage: IntervalPhoto & {
    /** Closed path enclosing the part of the stage to the left of the foreground artist. */
    shoulder: string;
    /** Detail to move past, and the height of its final crop. */
    shoulderFocus: Point;
    shoulderHeight: number;
  };
  solo: IntervalPhoto;
  /** Short destinations, in the same order as the photographs. */
  destinations?: readonly [string, string, string];
  className?: string;
}

type Crop = { x: number; y: number; w: number; h: number };
type Transform = { x: number; y: number; z: number };
const still = { x: 0, y: 0, z: 1 };
const bound = (x: number, min: number, max: number) => Math.min(max, Math.max(min, x));

function ease(start: number, end: number, t: number) {
  const u = bound((t - start) / (end - start), 0, 1);
  return u * u * (3 - 2 * u);
}

function zoom(x: number, y: number, z: number): Transform {
  return { x: x * (1 - z), y: y * (1 - z), z };
}

function move(node: SVGElement, { x, y, z }: Transform) {
  node.setAttribute("transform", `translate(${x} ${y}) scale(${z})`);
}

function fade(node: SVGElement, value: number) {
  node.style.opacity = String(value);
}

function crop(photo: IntervalPhoto, width: number, height: number): Crop {
  const factor = Math.min(photo.width / width, photo.height / height);
  const w = width * factor;
  const h = height * factor;
  return {
    x: bound(photo.focus[0] - w / 2, 0, photo.width - w),
    y: bound(photo.focus[1] - h / 2, 0, photo.height - h),
    w, h,
  };
}

/** Measure only on resize and font load. Each title is part of its photograph. */
function register(svg: SVGSVGElement, photo: IntervalPhoto, width: number, height: number) {
  const box = crop(photo, width, height);
  const { x, y, w, h } = box;
  svg.setAttribute("viewBox", `${x} ${y} ${w} ${h}`);
  const lines = Array.from(svg.querySelectorAll<SVGTextElement>("text"));
  const left = x + w * 0.038;
  const right = Math.min(x + w * 0.962, photo.typeEndsAt ?? photo.width);
  const available = Math.max(right - left, w * 0.32);
  const split = lines.length > 1 && (w / h < 0.79 || available < w * 0.51);
  const showing = split ? lines.slice(1) : lines.slice(0, 1);
  for (const line of lines) line.style.display = showing.includes(line) ? "" : "none";
  const longest = Math.max(1, ...showing.map(line => line.getComputedTextLength()));
  const scale = Math.min(available / longest, h / (split ? 298 : 155));
  const narrow = photo.compactBaseline ?? photo.baseline;
  const target = narrow + (photo.baseline - narrow) * ease(0.36, 0.97, w / photo.width);
  const baseline = bound(target, y + (split ? 163 : 79) * scale, y + h * 0.84);
  showing.forEach((line, i) => {
    move(line, { x: left, y: baseline - (showing.length - i - 1) * 84 * scale, z: scale });
  });
  return box;
}

function Lettering({ photo, id }: { photo: IntervalPhoto; id: string }) {
  const [first, ...rest] = photo.heading.trim().split(/\s+/);
  return (
    <g clipPath={`url(#${id}-sky)`}>
      <g data-type="" className="interval__type">
        <text>{photo.heading}</text>
        {rest.length > 0 && <><text>{first}</text><text>{rest.join(" ")}</text></>}
      </g>
    </g>
  );
}

function Negative({ photo, id }: { photo: IntervalPhoto; id: string }) {
  return (
    <>
      <image id={`${id}-photo`} href={photo.src} width={photo.width} height={photo.height} />
      <clipPath id={`${id}-sky`}><path d={photo.sky} /></clipPath>
    </>
  );
}

function Arrow({ up }: { up?: boolean }) {
  return (
    <svg aria-hidden="true" width="26" height="26" viewBox="0 0 26 26" fill="none">
      <path d="M13 2v21M3.5 13.5 13 23l9.5-9.5" stroke="currentColor"
        strokeWidth="1.8" transform={up ? "rotate(180 13 13)" : undefined} />
    </svg>
  );
}

function follow(event: MouseEvent<HTMLAnchorElement>) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
  const target = document.getElementById(event.currentTarget.hash.slice(1));
  if (!target) return;
  event.preventDefault();
  target.focus({ preventScroll: true });
  target.scrollIntoView({
    block: "start",
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
  });
}

export function Interval({
  audience, stage, solo,
  destinations = ["The crowd", "The stage", "The piano"],
  className = "",
}: IntervalProps) {
  const root = useRef<HTMLElement>(null);
  const id = "interval-" + useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const a = id + "-a", b = id + "-b", c = id + "-c";
  const photos = [audience, stage, solo];

  useLayoutEffect(() => {
    const scene = root.current!;
    const find = <T extends SVGElement = SVGGElement>(selector: string) => scene.querySelector<T>(selector)!;
    const [wide, mid, close] = Array.from(scene.querySelectorAll<SVGSVGElement>(".interval__picture"));
    const [typeA, typeB, typeC] = Array.from(scene.querySelectorAll<SVGGElement>("[data-type]"));
    const throughCrowd = find("[data-through-crowd]");
    const audiencePlate = find("[data-audience]");
    const audienceFront = find("[data-heads]");
    const band = find("[data-band]");
    const wing = find("[data-wing]");
    const player = find("[data-player]");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let first: Crop, second: Crop, last: Crop;
    let distance = 1, frame = 0, previous = -1;
    let mounted = true;

    function expose(t: number, flat: boolean) {
      const narrow = second.w < second.h * 0.9;
      const enter = narrow ? 1.095 : 1.27;
      const step = t < 0.53 ? 0 : t < 1.57 ? 1 : 2;
      if (scene.dataset.step !== String(step)) scene.dataset.step = String(step);
      wide.style.visibility = flat || t < 0.81 ? "visible" : "hidden";
      mid.style.visibility = flat || (t > 0.18 && t < 1.96) ? "visible" : "hidden";
      close.style.visibility = flat || t > enter ? "visible" : "hidden";

      if (flat || t < 0.81) {
        const { x, y, w, h } = first;
        const travel = flat ? 0 : ease(0.045, 0.81, t);
        const far = zoom(x + w * 0.43, y + h * 0.31, 1 + travel * 0.53);
        const rise = (audience.horizon - y + h * 0.15) * travel;
        const near = zoom(x + w * 0.54, audience.horizon,
          1 + rise / Math.max(1, audience.height - audience.horizon));
        near.y -= rise;
        // The cut edge travels with the near plane. Cancel its transform for the band.
        move(throughCrowd, near);
        move(audiencePlate, {
          x: (far.x - near.x) / near.z,
          y: (far.y - near.y) / near.z,
          z: far.z / near.z,
        });
        fade(audienceFront, flat ? 1 : 1 - ease(0.22, 0.68, t));
        fade(audiencePlate, flat ? 1 : 1 - ease(0.56, 0.81, t));
        const sink = flat ? 0 : ease(0.035, 0.40, t);
        move(typeA, { ...still, y: sink * h * 0.23 });
        fade(typeA, 1 - sink);
      }

      if (flat || (t > 0.18 && t < 1.96)) {
        const { x, y, w, h } = second;
        const arrive = flat ? 0 : 1 - ease(0.24, 0.91, t);
        const advance = flat ? 0 : ease(1.045, narrow ? 1.39 : 1.53, t);
        const pass = flat ? 0 : narrow ? ease(1.21, 1.82, t) : ease(1.47, 1.91, t);
        const [sx, sy] = stage.shoulderFocus;
        // The same shoulder can fill the entire portrait crop. Move its edge
        // past the incoming face before the close view reaches full scale.
        const z = narrow ? 1.46 : Math.max(1.58, h / stage.shoulderHeight);
        const lens = zoom(x + w * 0.41, y + h * 0.055, 1 + 0.19 * arrive);
        lens.y += arrive * y * 0.91;
        lens.x += (x + w * (narrow ? 0.56 : 0.62) - sx * z) * advance - (w * 0.72 + stage.width * 0.12 * z) * pass;
        lens.y += (y + h * (narrow ? 0.646 : 0.45) - sy * z) * advance;
        lens.z += (z - 1) * advance;
        move(band, lens);
        fade(wing, flat ? 1 : 1 - ease(narrow ? 1.14 : 1.30, narrow ? 1.39 : 1.57, t));
        fade(band, flat ? 1 : 1 - ease(1.85, 1.96, t));
        const ink = flat ? 1 : ease(0.57, 0.94, t) * (1 - ease(1.04, 1.32, t));
        move(typeB, { ...still, y: (1 - ink) * h * 0.22 });
        fade(typeB, ink);
      }

      if (flat || t > enter) {
        const { x, y, w, h } = last;
        const slide = flat ? 0 : 1 - ease(narrow ? 1.15 : 1.30, narrow ? 1.83 : 1.96, t);
        move(player, zoom(x + w * 0.04, y + h * 0.42, 1 + slide * (narrow ? 0.09 : 0.36)));
        const ink = flat ? 1 : ease(1.64, 1.96, t);
        move(typeC, { ...still, x: (1 - ink) * w * 0.22 });
        fade(typeC, ink);
      }
    }

    function paint() {
      frame = 0;
      const t = reduced.matches ? 0 : bound(-scene.getBoundingClientRect().top / distance, 0, 1) * 2;
      if (t !== previous) expose(t, reduced.matches);
      previous = t;
    }

    function layout() {
      if (!mounted) return;
      const { width, height } = wide.getBoundingClientRect();
      if (!width || !height) return;
      first = register(wide, audience, width, height);
      second = register(mid, stage, width, height);
      last = register(close, solo, width, height);
      distance = Math.max(1, scene.getBoundingClientRect().height - height);
      previous = -1;
      if (frame) cancelAnimationFrame(frame);
      paint();
    }

    function schedule() {
      if (!frame && !reduced.matches && first) frame = requestAnimationFrame(paint);
    }

    const resize = new ResizeObserver(layout);
    resize.observe(scene.querySelector(".interval__camera")!);
    resize.observe(scene);
    reduced.addEventListener("change", layout);
    window.addEventListener("scroll", schedule, { passive: true });
    layout();
    void document.fonts.ready.then(layout);
    return () => {
      mounted = false;
      resize.disconnect();
      reduced.removeEventListener("change", layout);
      window.removeEventListener("scroll", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [audience, stage, solo]);

  return (
    <section ref={root} className={`interval ${className}`} aria-label={audience.heading} data-step="0">
      {photos.map((photo, i) => (
        <div className="interval__mark" id={`${id}-stop-${i}`} key={i} tabIndex={-1}>
          <h2>{photo.heading}</h2>
          <p>{photo.alt}</p>
        </div>
      ))}
      <div className="interval__camera">
        <svg className="interval__picture interval__picture--wide" aria-hidden="true"
          viewBox={`0 0 ${audience.width} ${audience.height}`} preserveAspectRatio="xMidYMid slice">
          <defs>
            <Negative photo={audience} id={a} />
            <clipPath id={a + "-above"}>
              <path d={`${audience.heads} V0 H0 Z`} transform="translate(0 1)" />
              <rect width={audience.width} height="2" />
            </clipPath>
            <clipPath id={a + "-below"}>
              <path d={`${audience.heads} V${audience.height} H0 Z`} />
            </clipPath>
          </defs>
          <g data-through-crowd="">
            <g clipPath={`url(#${a}-above)`}>
              <g data-audience="">
                <use href={`#${a}-photo`} />
                <Lettering photo={audience} id={a} />
              </g>
            </g>
            <use href={`#${a}-photo`} clipPath={`url(#${a}-below)`} data-heads="" />
          </g>
        </svg>
        <svg className="interval__picture interval__picture--mid" aria-hidden="true"
          viewBox={`0 0 ${stage.width} ${stage.height}`} preserveAspectRatio="xMidYMid slice">
          <defs>
            <Negative photo={stage} id={b} />
            <clipPath id={b + "-edge"}><path d={stage.shoulder} /></clipPath>
          </defs>
          <g data-band="">
            <use href={`#${b}-photo`} data-wing="" />
            <use href={`#${b}-photo`} clipPath={`url(#${b}-edge)`} />
            <Lettering photo={stage} id={b} />
          </g>
        </svg>
        <svg className="interval__picture interval__picture--close" aria-hidden="true"
          viewBox={`0 0 ${solo.width} ${solo.height}`} preserveAspectRatio="xMidYMid slice">
          <defs><Negative photo={solo} id={c} /></defs>
          <g data-player="">
            <use href={`#${c}-photo`} />
            <Lettering photo={solo} id={c} />
          </g>
        </svg>
        {photos.map((photo, i) => (
          <nav key={i} className="interval__nav" data-stop={i} aria-label={photo.heading}>
            {i > 0 && (
              <a href={`#${id}-stop-${i - 1}`} onClick={follow}>
                <Arrow up /> {destinations[i - 1]}
              </a>
            )}
            {i < 2 && (
              <a href={`#${id}-stop-${i + 1}`} onClick={follow}>
                {destinations[i + 1]} <Arrow />
              </a>
            )}
          </nav>
        ))}
      </div>
    </section>
  );
}
