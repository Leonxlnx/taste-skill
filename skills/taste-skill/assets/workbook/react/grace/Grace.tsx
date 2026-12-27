"use client";

import { memo, useEffect, useId, useMemo, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, RefObject } from "react";
import "./grace.css";

export interface GraceJob {
  readonly id: string;
  readonly name: string;
  /** A short noun used in status messages, e.g. "sync" or "backup". */
  readonly activity?: string;
  /** UTC timestamp in milliseconds, aligned to a whole minute. */
  readonly firstDueAtMs: number;
  /** A whole number of minutes, expressed in seconds. */
  readonly intervalSeconds: number;
  /** Each slot is seconds after its due time, or null if no check-in arrived. */
  readonly delays: readonly (number | null)[];
}

export interface GraceWindow {
  readonly expectedAtMs: number;
  readonly deadlineMs: number;
  readonly recoveredAtMs: number;
  readonly missedRuns: number;
}

export interface GracePolicy {
  readonly jobId: string;
  readonly intervalSeconds: number;
  readonly graceSeconds: number;
  /** One record per interruption, over the complete recording. */
  readonly alerts: readonly GraceWindow[];
  /** Late or missed runs that recovered on or before their deadline. */
  readonly suppressed: readonly GraceWindow[];
}

export interface GraceProps {
  job: GraceJob;
  graceOptions?: readonly number[];
  defaultGraceSeconds?: number;
  initiallyPaused?: boolean;
  className?: string;
  onPolicy?: (policy: GracePolicy) => void;
}

type Run = { expected: number; receipt: number | null };
type Gap = { expected: number; recovered: number; missedRuns: number };
type Decision = Gap & { deadline: number; alert: number | null };
type Format = (offset: number, precise?: boolean) => string;

function requireValue(valid: boolean, message: string): asserts valid {
  if (!valid) throw new RangeError("Grace: " + message);
}

// Playback uses relative seconds. Only the public policy uses absolute time.
function readHistory(job: GraceJob) {
  requireValue(!!job && typeof job.id === "string" && !!job.id.trim() &&
    typeof job.name === "string" && !!job.name.trim(), "supply a nonempty job id and name.");
  requireValue(job.activity === undefined || (typeof job.activity === "string" && !!job.activity.trim()),
    "activity must be a nonempty noun when provided.");
  const { firstDueAtMs, intervalSeconds: step, delays } = job;
  requireValue(Number.isSafeInteger(firstDueAtMs) && firstDueAtMs % 60000 === 0 &&
    Math.abs(firstDueAtMs) < 8.64e15 - 86400000, "firstDueAtMs must be a UTC timestamp on a whole minute.");
  requireValue(Number.isInteger(step) && step >= 60 && step <= 3600 && step % 60 === 0,
    "intervalSeconds must be a multiple of 60 between 60 and 3600.");
  requireValue(Array.isArray(delays) && delays.length >= 3 && delays.length <= 12,
    "supply 3 to 12 delay entries.");
  const runs: Run[] = [];
  const gaps: Gap[] = [];
  let missedRuns = 0;
  for (let i = 0; i < delays.length; i++) {
    const delay = delays[i];
    requireValue(delay === null || (Number.isInteger(delay) && delay >= 0 && delay < step),
      "delays[" + i + "] must be null or a whole number of seconds from 0 to " + (step - 1) + ".");
    const expected = i * step;
    const receipt = delay === null ? null : expected + delay;
    runs.push({ expected, receipt });
    if (receipt === null) {
      missedRuns++;
    } else {
      // Adjacent misses are one outage. A delayed recovery also closes that outage.
      if (missedRuns || receipt > expected) {
        gaps.push({ expected: expected - missedRuns * step, recovered: receipt, missedRuns });
      }
      missedRuns = 0;
    }
  }
  const finalReceipt = runs[runs.length - 1]?.receipt;
  requireValue(finalReceipt != null, "end the recording with a check-in to close any outstanding outage.");
  return { runs, gaps, step, finalReceipt };
}

function checkLimit(seconds: number, step: number) {
  requireValue(Number.isInteger(seconds) && seconds >= 1 && seconds <= 2 * step,
    "grace periods must be whole seconds from 1 through twice the interval.");
}

function decide(gap: Gap, seconds: number): Decision {
  const deadline = gap.expected + seconds;
  return { ...gap, deadline, alert: gap.recovered > deadline ? deadline : null };
}

/** Calculate the same result as onPolicy without mounting or changing playback. */
export function evaluatePolicy(job: GraceJob, graceSeconds: number): GracePolicy {
  const { gaps, step } = readHistory(job);
  checkLimit(graceSeconds, step);
  const alerts: GraceWindow[] = [], suppressed: GraceWindow[] = [];
  const absolute = (offset: number) => job.firstDueAtMs + offset * 1000;
  for (const gap of gaps) {
    const result = decide(gap, graceSeconds);
    const target = result.alert === null ? suppressed : alerts;
    target.push({
      expectedAtMs: absolute(result.expected),
      deadlineMs: absolute(result.deadline),
      recoveredAtMs: absolute(result.recovered),
      missedRuns: result.missedRuns,
    });
  }
  return { jobId: job.id, intervalSeconds: step, graceSeconds, alerts, suppressed };
}

function recording({ job, graceOptions, defaultGraceSeconds }: GraceProps) {
  const { runs, gaps, step, finalReceipt } = readHistory(job);
  const options = graceOptions === undefined
    ? [step / 10, step * 2 / 5, step * 4 / 5, step * 6 / 5] : graceOptions;
  requireValue(Array.isArray(options) && options.length >= 2 && options.length <= 4,
    "supply 2 to 4 grace options.");
  for (let i = 0; i < options.length; i++) {
    checkLimit(options[i], step);
    requireValue(!i || options[i] > options[i - 1], "grace options must be strictly increasing.");
  }
  const initial = defaultGraceSeconds === undefined ? options[1] : defaultGraceSeconds;
  requireValue(options.includes(initial), "defaultGraceSeconds must match one of the grace options.");

  // Prefer a complete miss, then the longest late check-in. A punctual trace
  // stays useful as a clean baseline, with neither a fake gap nor a notification.
  const focus = gaps.find(gap => gap.missedRuns) ??
    [...gaps].sort((a, b) => (b.recovered - b.expected) - (a.recovered - a.expected))[0];
  const anchor = focus?.expected ?? Math.floor(runs.length / 2) * step;
  const start = -step / 2;
  const end = Math.max((runs.length - 0.5) * step, finalReceipt + step / 4,
    anchor + options[options.length - 1] + step / 4);
  const intro = Math.max(start, anchor - Math.round(1.16 * step));
  const stop = focus
    ? Math.min(focus.recovered, anchor + initial + Math.floor(step / 5)) : anchor;
  const position = (offset: number) => ((offset - start) * 100) / (end - start);
  const time: Format = (offset, precise = true) => {
    const date = new Date(job.firstDueAtMs + offset * 1000);
    const fields = [date.getUTCHours(), date.getUTCMinutes()];
    if (precise) fields.push(date.getUTCSeconds());
    return fields.map(n => String(n).padStart(2, "0")).join(":");
  };
  return { runs, gaps, step, options, initial, anchor, start, end, intro, stop, position, time };
}

type Recording = ReturnType<typeof recording>;

function duration(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return [minutes && minutes + " min", rest && rest + " s"].filter(Boolean).join(" ");
}

function describe(data: Recording, decisions: Decision[], at: number, activity: string) {
  const { runs, step, time, anchor, start } = data;
  const subject = activity.charAt(0).toUpperCase() + activity.slice(1);
  const short = (offset: number) => time(offset, offset % 60 !== 0);
  const waiting = decisions.find(d => d.expected <= at && at < d.recovered);
  const last = runs.filter(run => run.receipt !== null && run.receipt <= at).pop()?.receipt;
  const next = runs.find(run => run.expected > at);
  const lastSync = last == null ? "" : "Last " + activity + " at " + short(last) + ".";

  if (waiting) {
    const due = time(waiting.expected, false);
    const recovery = { label: "See recovery", to: waiting.recovered };
    if (waiting.alert !== null && at >= waiting.alert) {
      return {
        title: "No check-in for " + due,
        detail: ("On-call alerted at " + time(waiting.alert) + ". " + lastSync).trim(),
        jump: recovery,
      };
    }
    return {
      title: "Waiting for " + due + " check-in",
      detail: "If the job stays silent, alert on-call at " + time(waiting.deadline) + ".",
      jump: waiting.alert === null ? recovery : { label: "See alert", to: waiting.alert },
    };
  }

  const ahead = decisions.find(d => d.expected > at && d.missedRuns) ?? decisions.find(d => d.expected > at);
  const jump = ahead
    ? { label: ahead.missedRuns ? "See missed run" : "See late run", to: ahead.expected }
    : decisions.length ? { label: "Replay gap", to: Math.max(start, anchor - step) }
    : next ? { label: "Next check-in", to: next.expected } : { label: "Replay", to: start };
  const closed = decisions.filter(d => d.recovered <= at).pop();
  if (closed?.missedRuns) {
    return {
      title: subject + " resumed at " + short(closed.recovered),
      detail: closed.alert === null
        ? (closed.recovered === closed.deadline ? "The next run met the " : "The next run beat the ") +
          short(closed.deadline) + " deadline. No alert sent."
        : "The " + time(closed.alert) + " alert closed after " + duration(closed.recovered - closed.alert) + ".",
      jump,
    };
  }
  if (closed && (closed.recovered === last || closed.expected === anchor)) {
    return {
      title: "Checked in " + duration(closed.recovered - closed.expected) + " late",
      detail: closed.alert === null
        ? "The " + time(closed.recovered) + " " + activity + " was inside the grace period."
        : "The " + time(closed.alert) + " alert closed at " + time(closed.recovered) + ".",
      jump,
    };
  }
  return {
    title: last == null ? "Waiting for the first " + activity : subject + " on schedule",
    detail: (lastSync + (next ? " Next check-in at " + time(next.expected, false) + "." : "")).trim(),
    jump,
  };
}

type Playback = { from: number; to: number };

function usePlayback(root: RefObject<HTMLElement | null>, data: Recording, paused: boolean) {
  const { start, end, stop, intro, step } = data;
  const [at, setAt] = useState(paused ? stop : intro);
  const [play, setPlay] = useState<Playback | null>(null);
  const touched = useRef(false);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    function stopMotion() {
      if (!preference.matches) return;
      setPlay(null);
      if (!touched.current) setAt(stop);
    }
    if (preference.matches) stopMotion();
    else if (!paused && !touched.current) setPlay({ from: intro, to: stop });
    preference.addEventListener("change", stopMotion);
    return () => preference.removeEventListener("change", stopMotion);
  }, [paused, intro, stop]);

  useEffect(() => {
    if (!play) return;
    const { from, to } = play;
    let seconds = from;
    let last = 0;
    let frame = 0;
    let inView = !("IntersectionObserver" in window);
    function tick(now: number) {
      if (last) seconds += Math.min(80, now - last) * (step * 0.36) / 1000;
      last = now;
      setAt(Math.min(to, Math.floor(seconds)));
      if (seconds < to) frame = requestAnimationFrame(tick);
      else setPlay(null);
    }
    function sync() {
      cancelAnimationFrame(frame);
      last = 0;
      if (inView && !document.hidden) frame = requestAnimationFrame(tick);
    }
    const observer = inView ? null : new IntersectionObserver(([entry]) => {
      inView = entry?.isIntersecting ?? false;
      sync();
    });
    if (root.current) observer?.observe(root.current);
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      observer?.disconnect();
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [play, root, step]);

  function seek(target: number, resume = false) {
    touched.current = true;
    const from = Math.max(start, Math.min(end, target));
    setAt(from);
    setPlay(resume ? { from, to: end } : null);
  }
  function pause() {
    touched.current = true;
    setPlay(null);
  }
  return { at, seek, play, pause };
}

// The plotted summit falls exactly on the receipt. Move a cell boundary
// only when a late check-in would otherwise run into the following crest.
const CELL = 200;
const DEPTH = 24;
function strand(summit: number, width: number, depth: number, flat = false) {
  const base = 160 + depth * 36;
  const top = flat ? base : 9 + depth * 187;
  const x = summit + Math.min(108, (width - summit) * 2) * depth * (1 - depth);
  const right = width - x;
  const bend = 0.73 - depth * 0.25;
  const round = 0.39 + 0.14 * depth;
  const curve = [
    x * bend, base, x * (1 - round), top, x, top,
    x + round * right, top, width - right * bend, base, width, base,
  ];
  return "M0 " + base.toFixed(2) + "C" + curve.map(n => n.toFixed(2)).join(" ");
}

function makeWaves({ runs, start, end, step }: Recording) {
  const scale = CELL / step;
  let left = start;
  return runs.map((run, i) => {
    const date = run.receipt ?? run.expected;
    const next = runs[i + 1];
    const planned = run.expected + step / 2;
    const right = !next ? end : date > planned - step / 6
      ? (date + (next.receipt ?? next.expected)) / 2 : planned;
    const origin = (left - start) * scale;
    const summit = (date - left) * scale;
    const width = (right - left) * scale;
    left = right;
    const absent = run.receipt === null;
    return {
      left: origin,
      path: Array.from({ length: DEPTH + 1 }, (_, row) =>
        strand(summit, width, row / DEPTH, absent)).join(""),
      ghost: absent ? strand(summit, width, 0) : null,
    };
  });
}

const CheckIns = memo(function CheckIns({ data, through, elapsed }: {
  data: Recording; through: number; elapsed: number;
}) {
  const id = useId();
  const waves = useMemo(() => makeWaves(data), [data]);
  const width = (data.end - data.start) * CELL / data.step;
  return (
    <svg className="lw-ink" viewBox={"0 0 " + width + " 200"}
      preserveAspectRatio="none" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" stopColor="var(--lw-high)" />
          <stop offset="0.52" stopColor="var(--lw-mid)" />
          <stop offset="1" stopColor="var(--lw-low)" />
        </linearGradient>
      </defs>
      {waves.map((wave, index) => (
        <g key={index} transform={"translate(" + wave.left + " 0)"}>
          <path d={wave.path} vectorEffect="non-scaling-stroke"
            className="lw-crest" stroke={"url(#" + id + ")"}
            opacity={wave.ghost ? 0.1 : index <= through ? 1 : 0.2} />
          {wave.ghost && (
            <path d={wave.ghost} vectorEffect="non-scaling-stroke" className="lw-missing"
              stroke={index <= elapsed ? "var(--lw-warn)" : "var(--lw-quiet)"}
              strokeDasharray="3 5" strokeLinecap="round" />
          )}
        </g>
      ))}
    </svg>
  );
});

type IconName = "play" | "pause" | "replay" | "bell" | "check" | "clock" | "next";
function Icon({ name }: { name: IconName }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {name === "play" && <path d="M7.5 4.5 19 12 7.5 19.5Z" fill="currentColor" />}
      {name === "pause" && <path d="M8.5 5.5v13m7-13v13" strokeWidth="3.5" />}
      {name === "replay" && <path d="M4 4v6h6M4 10a8.3 8.3 0 1 1 .8 6.3" />}
      {name === "next" && <path d="M4 12h16m-6-6 6 6-6 6" />}
      {name === "bell" && <path d="M6 10a6 6 0 0 1 12 0c0 3 1 4.8 2.2 6.2.3.4 0 .8-.5.8H4.3c-.5 0-.8-.4-.5-.8C5 14.8 6 13 6 10Zm4 10a3 3 0 0 0 4 0M12 2v2" />}
      {name === "check" && <path d="m4.5 12 5 5L20 6.5" />}
      {name === "clock" && <><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5l3 2" /></>}
    </svg>
  );
}

function Signal({ run, at, seek, data, compact = false }: {
  run: Decision; data: Recording; at: number; seek: (time: number) => void; compact?: boolean;
}) {
  const { time, position } = data;
  const sent = run.alert !== null && at >= run.alert;
  const spared = run.alert === null && at >= run.recovered;
  const state = sent ? "sent" : spared ? "spared" : "pending";
  const word = sent ? "Alert sent" : spared ? "No alert" : "Deadline";
  const stamp = time(run.deadline);
  const label = spared
    ? "No alert. Jump to the check-in at " + time(run.recovered) + ", by the " + stamp + " deadline."
    : "Jump to " + (sent ? "alert" : "deadline") + " at " + stamp + " for the " + time(run.expected) + " run.";
  return (
    <div className={"lw-signal" + (compact ? " lw-early" : "")}
      style={{ "--lw-marker": position(run.deadline) + "%" } as CSSProperties} data-state={state}>
      <span className="lw-stem" aria-hidden="true" />
      <button type="button" className="lw-note" aria-label={label}
        onClick={() => seek(spared ? run.recovered : run.deadline)}>
        <span key={state} className="lw-notice">
          <Icon name={sent ? "bell" : spared ? "check" : "clock"} />
          <span className="lw-word">{word}</span>
          {!spared && <span className="lw-stamp">{stamp}</span>}
        </span>
      </button>
    </div>
  );
}

export function Grace(props: GraceProps) {
  const data = recording(props);
  const { job, initiallyPaused = false } = props;
  // Reset only for a new recording or playback defaults. A parent can safely
  // reconstruct equal props while receiving onPolicy without losing its place.
  const key = JSON.stringify([job.id, job.firstDueAtMs, data.step, job.delays,
    data.options, data.initial, initiallyPaused]);
  return <Session key={key} {...props} data={data} />;
}

function Session({ data, job, initiallyPaused = false, onPolicy, className }: GraceProps & { data: Recording }) {
  const root = useRef<HTMLElement>(null);
  const id = useId();
  const { at, seek, play, pause } = usePlayback(root, data, initiallyPaused);
  const [grace, setGrace] = useState<number>(data.initial);
  const { start, end, runs, step, options, anchor, time, position } = data;
  const decisions = data.gaps.map(gap => decide(gap, grace));
  const main = decisions.find(d => d.expected === anchor);
  const through = runs.reduce((index, run, i) =>
    run.receipt !== null && run.receipt <= at ? i : index, -1);
  const status = describe(data, decisions, at, job.activity?.trim() || "check-in");
  const replay = status.jump.to < at;
  const toggle = play ? "Pause" : at === end ? "Replay" : "Play";
  const count = decisions.filter(d => d.alert !== null && d.alert <= at).length;
  const summary = count === 1 ? "1 alert sent." : count + " alerts sent.";

  // A second notice needs room even on a narrow phone. When deadlines are
  // crowded, offer every one as a time link below the player instead.
  const others = decisions.filter(d => d !== main && d.alert !== null);
  const secondary = main && others.find(d => {
    const x = position(d.deadline), focus = position(main.deadline);
    return Math.abs(x - focus) >= 40 && ((x < 16 && focus >= 48) || (x > 84 && focus <= 52));
  });
  const slots = (end - start) / step;
  const progress = {
    "--lw-progress": position(at) + "%",
    "--lw-start": position(anchor) + "%",
    "--lw-extent": position(anchor + grace) - position(anchor) + "%",
  } as CSSProperties;

  function select(seconds: number) {
    pause();
    setGrace(seconds);
    onPolicy?.(evaluatePolicy(job, seconds));
  }

  function onKey(event: KeyboardEvent<HTMLInputElement>) {
    const { key, shiftKey } = event;
    if (key === "PageUp" || key === "PageDown" ||
        (shiftKey && ["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown"].includes(key))) {
      event.preventDefault();
      seek(at + (["PageUp", "ArrowRight", "ArrowUp"].includes(key) ? 60 : -60));
    }
  }

  return (
    <section className={className ? "lw " + className : "lw"} ref={root} aria-labelledby={id + "-job"}>
      <div className="lw-sheet">
        <div className="lw-head">
          <div>
            <h2 id={id + "-job"}>{job.name}</h2>
            <p>Checks in every {step === 60 ? "minute" : step / 60 + " minutes"}</p>
          </div>
          <div className="lw-grace" role="radiogroup" aria-labelledby={id + "-grace"}>
            <span id={id + "-grace"}>Grace period</span>
            <div className="lw-options">
              {options.map(value => (
                <label key={value}>
                  <input type="radio" name={id + "-policy"} value={value}
                    checked={grace === value} onChange={() => select(value)}
                    onPointerDown={pause} />
                  <span>{value % 60 ? value + " s" : value / 60 + " min"}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="lw-chart" style={progress} dir="ltr">
          <div className="lw-field" aria-hidden="true">
            <CheckIns data={data} through={through} elapsed={Math.floor(at / step)} />
            {main && <span className="lw-window" data-open={at >= anchor} />}
            {runs.map(run => (
              <span className="lw-pin" key={run.expected}
                data-received={run.receipt !== null && run.receipt <= at}
                data-absent={run.receipt === null}
                style={{ left: position(run.receipt ?? run.expected) + "%" }} />
            ))}
          </div>

          {secondary && <Signal run={secondary} data={data} at={at} seek={seek} compact />}
          {main && <Signal run={main} data={data} at={at} seek={seek} />}

          <input type="range" min={start} max={end} step="1" value={at}
            className="lw-range" aria-label={job.name + " playback time"}
            aria-valuetext={time(at) + " UTC. " + status.title + ". " + status.detail}
            aria-describedby={id + "-keys"}
            onFocus={pause} onPointerDown={pause} onKeyDown={onKey}
            onChange={event => seek(Number(event.currentTarget.value))} />
          <span className="lw-sr" id={id + "-keys"}>
            Drag anywhere on the chart. Arrows move one second, Page Up or Down one minute.
            Home and End move to the first and last times.
          </span>
          <div className="lw-cursor" aria-hidden="true">
            <span className="lw-handle" />
          </div>
          <div className="lw-ticks" aria-hidden="true">
            {runs.map((run, i) => (
              <span key={run.expected} style={{ left: position(run.expected) + "%" }}
                data-anchor={run.expected === anchor}
                data-small={(i - anchor / step) % Math.ceil(slots / 4) === 0}
                data-medium={(i - anchor / step) % Math.ceil(slots / 8) === 0}>
                {time(run.expected, false)}
              </span>
            ))}
          </div>
          <span className="lw-readout" aria-hidden="true">{time(at)}</span>
        </div>

        <div className="lw-foot">
          <div className="lw-player">
            <button type="button" className="lw-play" aria-label={toggle + " job history"}
              onClick={() => play ? pause() : seek(at === end ? start : at, true)}>
              <Icon name={play ? "pause" : at === end ? "replay" : "play"} />
            </button>
            <span>{time(at)} <span className="lw-utc">UTC</span></span>
          </div>
          <div className="lw-story" role="status" aria-atomic="true">
            <strong>{status.title}</strong>
            <p>{status.detail}</p>
            <span className="lw-sr">{summary}</span>
          </div>
          <button type="button" className="lw-jump" onClick={() => seek(status.jump.to, replay)}>
            {status.jump.label}<Icon name={replay ? "replay" : "next"} />
          </button>
        </div>

        {others.length > (secondary ? 1 : 0) && (
          <details className="lw-history" onToggle={event => { if (event.currentTarget.open) pause(); }}>
            <summary>Review all delays</summary>
            {decisions.map(d => (
              <button type="button" key={d.expected} onClick={() => seek(d.alert ?? d.recovered)}>
                <span>Due {time(d.expected, false)}</span>
                <span>{d.alert === null ? "Recovered " + time(d.recovered) : "Alert " + time(d.alert)}</span>
              </button>
            ))}
          </details>
        )}
      </div>
    </section>
  );
}
