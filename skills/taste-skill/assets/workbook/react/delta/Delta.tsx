"use client";

import { memo, useEffect, useRef, useState, type KeyboardEvent } from "react";
import "./delta.css";

export interface DeltaStop {
  readonly name: string;
  /** A zero-padded local clock time such as "08:40". */
  readonly time: string;
}

export interface DeltaTimetable {
  readonly operator: string;
  readonly date: string;
  readonly stops: readonly [DeltaStop, DeltaStop, DeltaStop, DeltaStop];
}

export interface DeltaUpdate {
  readonly departure: string;
  readonly platform: string;
  /** Zero-based index of the intermediate stop to skip. */
  readonly skip: 1 | 2;
}

export type DeltaEdit = "departure" | "platform" | "stop";

export interface DeltaResult extends Omit<DeltaTimetable, "stops"> {
  readonly stops: readonly DeltaStop[];
  readonly platform?: string;
}

export interface DeltaProps {
  timetable: DeltaTimetable;
  update: DeltaUpdate;
  defaultKept?: readonly DeltaEdit[];
  /** Review position from 0 (original) to 1 (all kept edits). */
  defaultProgress?: number;
  onChange?: (result: DeltaResult, kept: readonly DeltaEdit[]) => void;
}

const edits: readonly DeltaEdit[] = ["departure", "platform", "stop"];
type Kept = ReadonlySet<DeltaEdit>;
type Frame = Record<DeltaEdit, number> & { progress: number };

function project(data: DeltaTimetable, update: DeltaUpdate, kept: Kept): DeltaResult {
  const stops = data.stops.flatMap((stop, index) => {
    if (index === update.skip && kept.has("stop")) return [];
    return [index === 0 && kept.has("departure") ? { ...stop, time: update.departure } : stop];
  });
  return { ...data, stops, ...(kept.has("platform") ? { platform: update.platform } : {}) };
}

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

function smooth(t: number, from = 0, to = 1) {
  const u = clamp((t - from) / (to - from));
  return u * u * (3 - 2 * u);
}

function at(progress: number, kept: Kept, reduced = false): Frame {
  const p = reduced ? Number(progress >= 0.5) : progress;
  return {
    progress,
    departure: kept.has("departure") ? smooth(p, 0.02, 0.48) : 0,
    platform: kept.has("platform") ? smooth(p, 0.2, 0.68) : 0,
    stop: kept.has("stop") ? smooth(p, 0.36, 0.98) : 0,
  };
}

const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function useReview(initial: number, kept: Kept) {
  const [frame, setFrame] = useState(() => at(clamp(initial), kept));
  const [playing, setPlaying] = useState(false);
  const position = useRef(frame);
  const request = useRef<number | null>(null);

  function publish(value: Frame) {
    position.current = value;
    setFrame(value);
  }

  function pause() {
    if (request.current !== null) cancelAnimationFrame(request.current);
    request.current = null;
    setPlaying(false);
  }

  function seek(target: number, selection = kept) {
    pause();
    publish(at(target, selection, reduceMotion()));
  }

  // Every gesture takes over from the actual displayed frame. The correction
  // goes to zero at the end, even if a change was toggled halfway through.
  function animate(target: number, duration: number, selection = kept, play = false) {
    pause();
    if (reduceMotion()) {
      publish(at(target, selection, true));
      return;
    }
    const start = position.current;
    const origin = at(start.progress, selection);
    const started = performance.now();
    const rewind = play && start.progress === 1 ? 650 : 0;
    setPlaying(play);

    function step(now: number) {
      const elapsed = Math.max(0, now - started);
      if (elapsed >= rewind + duration || reduceMotion()) {
        request.current = null;
        setPlaying(false);
        publish(at(target, selection));
        return;
      }

      const t = elapsed < rewind ? elapsed / rewind : (elapsed - rewind) / duration;
      const progress = elapsed < rewind ? 1 - smooth(t)
        : mix(rewind ? 0 : start.progress, target, play ? t : smooth(t));
      const next = at(progress, selection);
      const correction = 1 - smooth(elapsed / Math.min(420, duration));
      for (const key of edits) {
        next[key] = clamp(next[key] + (start[key] - origin[key]) * correction);
      }
      publish(next);
      request.current = requestAnimationFrame(step);
    }
    request.current = requestAnimationFrame(step);
  }

  function playOrPause() {
    if (playing) {
      pause();
      return;
    }
    const p = position.current.progress;
    if (reduceMotion()) {
      seek(p < 0.5 ? 1 : 0);
      return;
    }
    animate(1, p === 1 ? 2350 : Math.max(280, 2350 * (1 - p)), kept, true);
  }

  useEffect(() => () => {
    if (request.current !== null) cancelAnimationFrame(request.current);
  }, []);

  return { frame, playing, pause, seek, animate, playOrPause };
}

type Point = readonly [number, number];
type Curve = readonly [Point, Point, Point, Point];

function blend(a: Point, b: Point, t: number): Point {
  return [mix(a[0], b[0], t), mix(a[1], b[1], t)];
}

function leg(a: Point, b: Point): Curve {
  const reach = 0.42 * (b[0] - a[0]);
  return [a, [a[0] + reach, a[1]], [b[0] - reach, b[1]], b];
}

// Split a single direct sailing into two joined cubics. Every control point
// then has a partner on the original route, including the disappearing stop.
function split([a, b, c, d]: Curve, t: number): [Curve, Curve] {
  const ab = blend(a, b, t);
  const bc = blend(b, c, t);
  const cd = blend(c, d, t);
  const abc = blend(ab, bc, t);
  const bcd = blend(bc, cd, t);
  const middle = blend(abc, bcd, t);
  return [[a, ab, abc, middle], [middle, bcd, cd, d]];
}

function morph(a: Curve, b: Curve, t: number): Curve {
  return [blend(a[0], b[0], t), blend(a[1], b[1], t),
    blend(a[2], b[2], t), blend(a[3], b[3], t)];
}

function route(frame: Frame, skip: DeltaUpdate["skip"]) {
  const port: Point = [93 + 39 * frame.platform, 166 - 9 * frame.platform];
  const north: Point = [353, 90];
  const south: Point = [617, 210];
  const end: Point = [892, 132];
  const legs: [Curve, Curve, Curve] = [leg(port, north), leg(north, south), leg(south, end)];
  const bypass = skip === 1 ? leg(port, south) : leg(north, end);
  const [first, second] = split(bypass, 0.5);
  legs[skip - 1] = morph(legs[skip - 1]!, first, frame.stop);
  legs[skip] = morph(legs[skip], second, frame.stop);
  const points = [port, legs[0][3], legs[1][3], end];
  const path = "M" + port.join(" ") + legs.map((segment) =>
    " C" + segment.slice(1).map((p) => p.join(" ")).join(" ")).join("");
  const cruise = 0.4 + frame.departure * 0.14;
  const fraction = mix(cruise, skip === 1 ? 0.12 : 0.87, frame.stop);
  const ship = split(legs[1], fraction)[0][3];
  return { points, path, ship };
}

function location([x, y]: Point) {
  return { left: x / 10 + "%", top: y / 3 + "%" };
}

function Clock({ before, after, phase }: { before: string; after: string; phase: number }) {
  const value = phase < 0.5 ? before : after;
  return (
    <time className="delta-clock" dateTime={value} aria-label={value}>
      {Array.from(before, (digit, i) => {
        const replacement = after[i] ?? digit;
        const u = smooth(phase, 0.04 * i, 0.82 + 0.04 * i);
        const moving = replacement !== digit && u > 0 && u < 1;
        return (
          <span className="delta-digit" key={i} aria-hidden="true">
            {moving ? (
              <>
                <span style={{ transform: "translateY(" + -100 * u + "%)" }}>{digit}</span>
                <span style={{ transform: "translateY(" + 100 * (1 - u) + "%)" }}>{replacement}</span>
              </>
            ) : u === 1 ? replacement : digit}
          </span>
        );
      })}
    </time>
  );
}

const shoreline = [
  "M-45 -48H204L188 0 165 12 158 24 129 36 117 54 94 51 84 61 88 71 65 84 64 101 47 108 57 124 39 134 50 146 40 158 66 168 63 182 38 181 28 193 38 212 19 232 -8 233 -45 224Z",
  "M-38 334V276L13 258 27 268 53 259 73 265 94 253 106 258 130 254 163 275 181 276 200 267 212 278 240 284 259 303 287 320Z",
  "M231 -40H517L499 0 467 5 449 17 422 14 407 27 402 42 378 50 367 65 343 64 336 53 310 47 298 34 279 39 267 30 242 26 224 7Z",
  "M391 344L403 302 427 292 449 295 458 285 481 283 502 261 520 259 535 244 563 250 593 231 625 236 637 253 660 257 676 270 694 268 708 285 732 292 756 319 769 345Z",
  "M690 -32H1060V350H824L833 314 864 303 879 278 892 274 882 253 901 246 896 225 918 211 935 201 946 180 933 173 935 159 912 144 919 126 943 121 953 108 932 89 912 79 890 79 875 54 845 49 819 35 805 16 781 25 760 15 744 18 721 0Z",
  "M562 12L591 5 620 16 644 15 664 31 647 40 626 37 611 47 588 38 581 26 559 24Z",
  "M289 214L302 201 325 202 347 212 339 223 318 225 304 220Z",
  "M764 198L780 183 796 184 817 178 833 190 809 198 797 212 774 214Z",
  "M173 69L188 53 204 60 196 70 181 75Z M229 62L235 58 245 65 238 73Z",
  "M256 234L266 225 275 230 269 238Z M379 244L393 237 403 247 384 252Z",
  "M693 58L707 47 723 50 714 61Z M836 233L851 215 865 221 848 238Z",
].join(" ");

const Coast = memo(function Coast() {
  return (
    <svg aria-hidden="true" className="delta-water" viewBox="0 0 1000 300" preserveAspectRatio="none">
      <g strokeLinejoin="round">
        <path d={shoreline} fill="none" stroke="#1b53dc" strokeWidth="65" />
        <path d={shoreline} fill="none" stroke="#2862e1" strokeWidth="32" />
        <path d={shoreline} fill="#1034a5" stroke="#7caaff" strokeWidth="1.4" />
        <path d="M37 73L23 95 38 113 10 126M83 11L114 13 140 5M276 7L304 12 319 28 351 31 368 42 394 19 416 13M535 287L562 271 589 269 607 252 624 270 646 276 659 292M974 265L945 241 958 213 975 188 955 156 975 128 975 101 941 66 909 56 891 28 854 19"
          fill="none" stroke="#1843bd" strokeWidth="8" />
      </g>
    </svg>
  );
});

const Ferry = memo(function Ferry() {
  return (
    <svg aria-hidden="true" viewBox="0 0 176 91" className="delta-vessel">
      <g strokeLinejoin="round" strokeLinecap="round">
        <path d="M4 75H54M18 82H85M47 88H144M99 81H167" stroke="white" fill="none" strokeWidth="3" />
        <path d="M38 61V45H57V33H119L127 45H140L145 61Z" fill="#fff" stroke="#082673" strokeWidth="3" />
        <path d="M63 32L59 13H81L85 32Z" fill="#fff" stroke="#082673" strokeWidth="3" />
        <path d="M61 18H81L83 25H62Z" fill="#e1ff66" />
        <path d="M104 31V4M96 21H112M37 58V48M152 60V47" stroke="white" strokeWidth="2.8" />
        <path d="M103 5L84 10 103 15Z" fill="#e1ff66" />
        <path d="M92 32V24H121L125 32Z" fill="#fff" />
        <path d="M99 25H104M110 25H118" stroke="#112f8c" strokeWidth="3" />
        <path d="M70 39H76M83 39H89M96 39H102M109 39H115M46 51H52M59 51H65M72 51H78M85 51H91M98 51H104M111 51H117M124 51H130"
          fill="none" stroke="#123999" strokeWidth="4.3" strokeLinecap="butt" />
        <path d="M26 59H130L165 54 153 72 140 79H42Z" stroke="#082673" strokeWidth="3" fill="#fff" />
        <path d="M31 65H142L158 62 151 71H36Z" fill="#153fbd" />
        <path d="M35 77H151" stroke="#e1ff66" strokeWidth="3.5" />
      </g>
    </svg>
  );
});

function Chart({ data, update, frame }: { data: DeltaTimetable; update: DeltaUpdate; frame: Frame }) {
  const { points, path, ship } = route(frame, update.skip);
  const roll = 2.4 * Math.sin(frame.stop * Math.PI * 2) - 1.8 * Math.sin(frame.departure * Math.PI);
  const extension = frame.platform;
  return (
    <div className="delta-chart">
      <Coast />
      <svg className="delta-water" aria-hidden="true" viewBox="0 0 1000 300" preserveAspectRatio="none">
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M56 175L93 166" stroke="#adccff" strokeWidth="11" />
          <path d="M93 166L132 157" stroke="#c5ddff" strokeWidth="11" pathLength="1"
            strokeDasharray="1" strokeDashoffset={1 - extension} opacity={Math.min(1, extension * 8)} />
          <path d={path} className="delta-route" vectorEffect="non-scaling-stroke" />
        </g>
      </svg>
      <ol className="delta-stops" aria-label="Scheduled stops">
        {data.stops.map((stop, i) => {
          const removed = i === update.skip ? frame.stop : 0;
          if (removed === 1) return null;
          const above = i % 2 !== 0;
          const fade = 1 - smooth(removed, 0, 0.48);
          return (
            <li className="delta-stop" key={i} style={location(points[i]!)}
              data-stop={i} aria-hidden={fade === 0 || undefined}>
              <span className="delta-node" style={{ transform: "translate(-50%, -50%) scale(" + (1 - removed) + ")" }} />
              <span className={"delta-caption " + (above ? "delta-above" : "delta-below")}
                style={{ opacity: fade }}>
                <b>{stop.name}</b>
                {i === 0 ? <Clock before={stop.time} after={update.departure} phase={frame.departure} />
                  : <time dateTime={stop.time}>{stop.time}</time>}
              </span>
            </li>
          );
        })}
      </ol>
      <span className="delta-ship" style={{ ...location(ship), transform: "translate(-52%, -86%) rotate(" + roll + "deg)" }}>
        <Ferry />
      </span>
    </div>
  );
}

function Arrow() {
  return (
    <svg aria-hidden="true" className="delta-arrow" viewBox="0 0 42 24" fill="none">
      <path d="M1 12H39M27 1L39 12 27 23" stroke="currentColor" strokeWidth="3" />
    </svg>
  );
}

function Timetable({ data, update, frame }: { data: DeltaTimetable; update: DeltaUpdate; frame: Frame }) {
  const [origin, , , destination] = data.stops;
  return (
    <article className="delta-sheet" aria-label="Ferry timetable">
      <header className="delta-mast">
        <div className="delta-brand">
          <svg aria-hidden="true" viewBox="0 0 50 39" fill="currentColor">
            <path d="M1 9L29 0 49 6 49 14 29 8 1 17ZM1 20L29 11 49 17 49 25 29 19 1 28ZM1 31L29 22 49 28 49 36 29 30 1 39Z" />
          </svg>
          {data.operator}
        </div>
        <span className="delta-date">{data.date}</span>
      </header>
      <div className="delta-heading">
        <div className="delta-departure">
          <Clock before={origin.time} after={update.departure} phase={frame.departure} />
        </div>
        <h2 className="delta-title" aria-label={origin.name + " to " + destination.name}>
          {origin.name} <Arrow /> {destination.name}
        </h2>
        {frame.platform > 0 && (
          <span className="delta-platform" style={{
            opacity: smooth(frame.platform, 0.04, 0.74),
            transform: "translateX(" + (1 - frame.platform) * 28 + "px)",
          }}>
            Platform <b>{update.platform}</b>
          </span>
        )}
      </div>
      <Chart data={data} update={update} frame={frame} />
    </article>
  );
}

export function Delta({
  timetable, update, defaultKept = edits, defaultProgress = 1, onChange,
}: DeltaProps) {
  const [kept, setKept] = useState<Kept>(() => new Set(defaultKept));
  const [preview, setPreview] = useState(false);
  const savedProgress = useRef(1);
  const { frame, playing, pause, seek, animate, playOrPause } = useReview(defaultProgress, kept);
  const percent = Math.round(frame.progress * 100);
  const oldTime = timetable.stops[0].time;
  const skipped = timetable.stops[update.skip].name;

  function toggle(key: DeltaEdit) {
    const next = new Set(kept);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    setKept(next);
    animate(1, 530, next);
    onChange?.(project(timetable, update, next), edits.filter((edit) => next.has(edit)));
  }

  function showPreview(open: boolean) {
    if (open) savedProgress.current = frame.progress;
    seek(open ? 1 : savedProgress.current);
    setPreview(open);
  }

  function handleKeys(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "Escape" && preview) {
      event.preventDefault();
      showPreview(false);
    }
  }

  return (
    <section className="delta" aria-label="Review ferry timetable edits" onKeyDown={handleKeys}
      data-mode={preview ? "preview" : "review"}>
      <div className="delta-surface">
        <Timetable data={timetable} update={update} frame={frame} />
        <div className="delta-editor">
          <h3 className="delta-keep">
            {preview ? "Preview" : "Edits to keep"}
          </h3>
          {preview ? (
            <p className="delta-summary" role="status">{kept.size} of {edits.length} edits kept</p>
          ) : (
            <>
              <div className="delta-options" role="group" aria-label="Edits to keep">
                {edits.map((key) => (
                  <label key={key} className="delta-choice">
                    <input type="checkbox" checked={kept.has(key)} onChange={() => toggle(key)}
                      data-edit={key}
                      aria-label={key === "departure" ? "Change departure from " + oldTime + " to " + update.departure : undefined} />
                    <span className="delta-box" aria-hidden="true">
                      <svg viewBox="0 0 20 20" fill="none">
                        <path d="M4 10L8 14 16 6" stroke="currentColor" strokeWidth="2.6"
                          strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                    {key === "departure" ? <span className="delta-diff">{oldTime} <Arrow /> {update.departure}</span>
                      : key === "platform" ? "Add platform " + update.platform : "Skip " + skipped}
                  </label>
                ))}
              </div>
              <div className="delta-playback">
                <button type="button" className="delta-play" onClick={playOrPause}
                  aria-label={playing ? "Pause changes" : frame.progress === 1 ? "Replay changes" : "Play changes"}>
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
                    {playing ? <path d="M5 4H10V20H5ZM14 4H19V20H14Z" />
                      : <path d="M6 4Q6 2 8 3L21 11Q22.5 12 21 13L8 21Q6 22 6 20Z" />}
                  </svg>
                </button>
                <button type="button" className="delta-edge" onClick={() => animate(0, 620)}
                  data-active={frame.progress === 0}>Original</button>
                <input type="range" min="0" max="100" step="1" value={percent}
                  aria-label="Review progress" aria-valuetext={percent + "% toward kept edits"}
                  className="delta-range"
                  style={{ backgroundImage: "linear-gradient(to right, var(--delta-blue) " + percent
                    + "%, var(--delta-track) " + percent + "%)" }}
                  onPointerDown={pause}
                  onChange={(event) => seek(Number(event.currentTarget.value) / 100)}
                  onKeyDown={(event) => {
                    if (event.key === " ") {
                      event.preventDefault();
                      if (!event.repeat) playOrPause();
                    }
                  }} />
                <button type="button" className="delta-edge" onClick={() => animate(1, 620)}
                  data-active={frame.progress === 1}>Updated</button>
              </div>
            </>
          )}
          <button type="button" className="delta-preview" onClick={() => showPreview(!preview)}>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
              {preview ? <path d="M21 12H3M11 4L3 12 11 20" /> : (
                <>
                  <path d="M1.5 12Q12 -3 22.5 12Q12 27 1.5 12Z" />
                  <circle cx="12" cy="12" r="3.1" />
                </>
              )}
            </svg>
            {preview ? "Back to edits" : "Preview"}
          </button>
        </div>
      </div>
    </section>
  );
}
