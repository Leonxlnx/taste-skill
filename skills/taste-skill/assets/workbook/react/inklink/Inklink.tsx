'use client'

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, ReactNode, RefObject } from "react";
import "./inklink.css";

/** A tagged run is both the answer text and its verbatim evidence. */
export type InklinkRun = string | { field: string; text: string };
export interface InklinkPage {
  id: string;
  title: string;
  /** Calendar date, YYYY-MM-DD. A missing or malformed date never wins by recency. */
  published?: string;
  passage: readonly InklinkRun[];
  before?: string;
  after?: string;
}
export interface InklinkField {
  id: string;
  /** Singular noun phrase, e.g. "ticket price". */
  name: string;
}
export interface InklinkData {
  question: string;
  fields: readonly [InklinkField, InklinkField];
  pages: readonly InklinkPage[];
}
export interface InklinkSelection {
  excluded: readonly string[];
  preferLatest: boolean;
}
export interface InklinkEvidence {
  page: number;
  run: number;
  text: string;
}
export interface InklinkAnswer {
  field: InklinkField;
  choices: { text: string; evidence: InklinkEvidence[] }[];
  earlier: string[];
}
export interface InklinkProps {
  data: InklinkData;
  /** Decorative center illustration, with no focusable children. */
  artwork?: ReactNode;
  initialSelection?: Partial<InklinkSelection>;
  onChange?: (selection: InklinkSelection, answers: InklinkAnswer[]) => void;
  className?: string;
  style?: CSSProperties;
}

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric", month: "short", timeZone: "UTC",
});
function day(page: InklinkPage): string {
  const date = page.published ?? "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return "";
  const time = Date.parse(date);
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === date ? date : "";
}

/** Pure, deterministic extraction. Never fill gaps from a different field. */
export function reconcileInklink(data: InklinkData, selection: InklinkSelection): InklinkAnswer[] {
  const excluded = new Set(selection.excluded);
  return data.fields.map(field => {
    const matches: InklinkEvidence[] = [];
    let newest = "";
    data.pages.forEach((page, p) => {
      if (excluded.has(page.id)) return;
      page.passage.forEach((part, r) => {
        if (typeof part === "string" || part.field !== field.id || !part.text.trim()) return;
        matches.push({ page: p, run: r, text: part.text });
        const stamp = day(page);
        if (stamp > newest) newest = stamp;
      });
    });
    const grouped = new Map<string, InklinkEvidence[]>();
    const prior = new Set<string>();
    for (const match of matches) {
      const stamp = day(data.pages[match.page]!);
      if (selection.preferLatest && stamp && stamp < newest) {
        prior.add(match.text);
        continue;
      }
      const list = grouped.get(match.text) ?? [];
      if (!list.some(item => item.page === match.page)) list.push(match);
      grouped.set(match.text, list);
    }
    return {
      field,
      choices: Array.from(grouped, ([text, evidence]) => ({ text, evidence })),
      earlier: [...prior].filter(text => !grouped.has(text)),
    };
  });
}

const join = (words: string[]) => new Intl.ListFormat("en-GB", { type: "conjunction" }).format(words);
function describe(answers: InklinkAnswer[], pages: readonly InklinkPage[]) {
  const count = pages.length;
  if (!count) return "Include a page to see what it says.";
  const missing = answers.filter(a => !a.choices.length).map(a => a.field.name);
  const conflict = answers.filter(a => a.choices.length > 1).map(a => a.field.name);
  const earlier = answers.flatMap(a => a.earlier);
  const messages: string[] = [];
  if (missing.length) messages.push("I couldn’t find the " + join(missing) + ".");
  if (conflict.length) messages.push("I found different answers for the " + join(conflict) + ".");
  if (earlier.length) {
    const old = pages.filter(page => page.passage.some(part => typeof part !== "string" &&
      answers.some(answer => answer.field.id === part.field && answer.earlier.includes(part.text))));
    messages.push((old.length === 1 ? old[0]!.title + " lists " : "Earlier pages list ") + join(earlier) + ".");
  }
  if (messages.length) return messages.join(" ");
  if (count === 1) return "Both answers come from the one page you included.";
  return "I found no conflicting details on the included pages.";
}

function Arrow({ back = false }: { back?: boolean }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" className="inklink-arrow">
    <path d={back ? "M20 12H4m8-8-8 8 8 8" : "M4 12h16m-8-8 8 8-8 8"} />
  </svg>;
}

function Stamp({ page, full = false }: { page: InklinkPage; full?: boolean }) {
  const date = day(page);
  return date ? <time dateTime={date}>{dateFormat.format(new Date(date))}{full && " " + date.slice(0, 4)}</time>
    : <span>Undated</span>;
}

function Passage({ page, p, active, original = false }: {
  page: InklinkPage;
  p: number;
  active: Set<string>;
  original?: boolean;
}) {
  return <>{page.passage.map((part, r) => {
    if (typeof part === "string") return part;
    const key = p + "-" + r;
    return <mark key={key} data-inklink-fragment={original ? undefined : key}
      data-used={active.has(key)}>{part.text}</mark>;
  })}</>;
}

type Route = { source: string; target: string; page: number; left: boolean; single: boolean };
type Point = { x: number; y: number };
type Impression = Point & { w: number; fontSize: string; text: string };
const pair = (p: Point) => p.x.toFixed(2) + " " + p.y.toFixed(2);
const clamp = (x: number, min: number, max: number) => Math.min(max, Math.max(min, x));

/** Build the curl in a local coordinate system along the live source → answer vector. */
function penStroke(from: Point, to: Point, side: number) {
  const dx = to.x - from.x, dy = to.y - from.y;
  const length = Math.max(1, Math.hypot(dx, dy));
  const u = { x: dx / length, y: dy / length };
  const normal = { x: -u.y * side, y: u.x * side };
  const depth = Math.min(51, length * 0.21);
  const at = (t: number, d: number) => ({
    x: from.x + t * dx + normal.x * d * depth,
    y: from.y + t * dy + normal.y * d * depth,
  });
  const last = at(0.87, 0.62);
  const d = length > 116
    ? [from, at(0.18, 0.94), at(0.61, 0.93), at(0.56, 0.04),
      at(0.52, -0.73), at(0.32, -0.11), at(0.43, 0.35),
      at(0.52, 0.87), last, to]
    : [from, at(0.3, 0.54), last, to];
  const angle = Math.atan2(to.y - last.y, to.x - last.x);
  const tip = (offset: number, size: number) => ({
    x: to.x - Math.cos(angle + offset) * size,
    y: to.y - Math.sin(angle + offset) * size,
  });
  return {
    path: "M" + pair(from) + " C" + d.slice(1).map(pair).join(" "),
    head: "M" + pair(tip(-0.49, 14)) + " L" + pair(to) + " " + pair(tip(0.46, 16)),
  };
}

/**
 * The type is sized from real glyph advances. Paths and travelling type use
 * the same measured DOM boxes, including after a font swap or container resize.
 */
function useLetterpress(root: RefObject<HTMLDivElement | null>, routes: Route[], replay: number) {
  const previous = useRef<{ routes: Route[]; replay: number; words: Map<string, Impression> } | null>(null);
  useLayoutEffect(() => {
    const sheet = root.current?.querySelector<HTMLElement>(".inklink-paper");
    if (!sheet) return;
    const stage = sheet.querySelector<HTMLElement>(".inklink-stage")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let disposed = false;
    let flights: Animation[] = [];
    let frame = 0;
    let lastSize = "";
    function stop() {
      flights.forEach(animation => animation.cancel());
      flights = [];
    }
    const draw = (play = false) => {
      if (disposed) return;
      const width = sheet.clientWidth;
      if (!width || !stage.clientHeight) return;
      const narrow = width <= 740;
      const rows = Array.from(sheet.querySelectorAll<HTMLElement>(".inklink-line"));
      const type = rows.map(row => row.querySelector<HTMLElement>("[data-inklink-word]")!);
      rows.forEach(row => row.setAttribute("data-sizing", ""));
      type.forEach(word => { word.style.fontSize = "100px"; word.style.whiteSpace = "nowrap"; });
      const sizes = rows.map((row, i) => {
        const word = type[i]!;
        const count = row.parentElement!.children.length;
        const budget = row.clientWidth - (row.firstElementChild!.scrollWidth - word.offsetWidth) - 5;
        const cap = narrow
          ? Math.min(width * 0.215, 111) / Math.max(1, count * 0.79)
          : Math.min(stage.clientHeight * 0.5, width * 0.202) / Math.max(1, count * 0.78);
        return clamp(100 * budget / Math.max(1, word.offsetWidth), 17, cap);
      });
      type.forEach((word, i) => {
        word.style.fontSize = sizes[i]!.toFixed(2) + "px";
        word.style.whiteSpace = "";
        rows[i]!.removeAttribute("data-sizing");
      });
      const base = sheet.getBoundingClientRect();
      const rx = sheet.offsetWidth / base.width, ry = sheet.offsetHeight / base.height;
      const local = (box: DOMRect) => ({
        x: (box.left + box.width / 2 - base.left) * rx,
        y: (box.top + box.height / 2 - base.top) * ry,
        h: box.height * ry, w: box.width * rx,
      });
      const layers = sheet.querySelectorAll<SVGGElement>("[data-inklink-route]");
      const last = previous.current;
      const moving = play && !reduce.matches;
      const changing = moving && last && last.routes !== routes && last.replay === replay;
      const words = new Map<string, Impression>();
      const lift = (key: string) => sheet.querySelector<HTMLElement>('[data-inklink-lift="' + key + '"]');
      const fragment = (key: string) => sheet.querySelector<HTMLElement>('[data-inklink-fragment="' + key + '"]');
      const translate = (at: Point, size: number, tilt = 0) => "translate(" + at.x + "px," +
        at.y + "px) translate(-50%,-50%) rotate(" + tilt + "deg) scale(" + size + ")";

      // Return a retired claim to the exact run it came from. A replay, in
      // contrast, always starts with an empty press and lifts all active runs.
      if (changing && last) {
        const next = new Set(routes.map(route => route.source));
        last.words.forEach((old, key) => {
          if (next.has(key) || !old.w) return;
          const back = fragment(key), ghost = lift(key);
          if (!back || !ghost?.animate || back.textContent !== old.text) return;
          const end = local(back.getBoundingClientRect());
          ghost.style.fontSize = old.fontSize;
          flights.push(ghost.animate([
            { transform: translate(old, 1), opacity: 1 },
            { transform: translate({ x: (old.x + end.x) / 2 + 18, y: (old.y + end.y) / 2 }, 0.53, -6),
              opacity: 0.84, offset: 0.46 },
            { transform: translate(end, end.w / old.w), opacity: 0 },
          ], { duration: 445, easing: "cubic-bezier(.44,.07,.29,1)" }));
        });
      }
      routes.forEach((route, i) => {
        const source = fragment(route.source);
        const target = sheet.querySelector<HTMLElement>('[data-inklink-word="' + route.target + '"]');
        const line = layers[i];
        const ghost = lift(route.source);
        if (!source || !target || !line || !ghost) return;
        const a = local(source.getBoundingClientRect()), b = local(target.getBoundingClientRect());
        const text = target.textContent ?? "";
        words.set(route.source, { ...b, fontSize: target.style.fontSize, text });
        const start = { x: a.x, y: a.y - a.h / 2 - 7 };
        const end = { x: b.x, y: b.y + b.h / 2 + 5 };
        const stroke = penStroke(start, end, route.left ? -1 : 1);
        line.children[0]?.setAttribute("d", stroke.path);
        line.children[1]?.setAttribute("d", stroke.head);
        line.style.visibility = start.y - end.y > 44 && route.single ? "" : "hidden";
        if (!moving || !ghost.animate || !a.w || !b.w) return;
        const old = changing ? last?.words.get(route.source) : undefined;
        if (old && old.text === text) {
          if (Math.hypot(old.x - b.x, old.y - b.y, old.w - b.w) < 1) return;
          ghost.style.fontSize = target.style.fontSize;
          flights.push(ghost.animate([
            { transform: translate(old, old.w / b.w), opacity: 1 },
            { transform: translate(b, 1), opacity: 1, offset: 0.87 },
            { transform: translate(b, 1), opacity: 0 },
          ], { duration: 490, easing: "cubic-bezier(.3,.08,.23,1)" }));
          flights.push(target.animate([{ opacity: 0.06 }, { opacity: 0.06, offset: 0.57 }, { opacity: 1 }],
            { duration: 390 }));
          return;
        }
        const offset = route.left ? -1 : 1;
        const position = (t: number, drift: number, scale: number, tilt: number) =>
          translate({ x: a.x + (b.x - a.x) * t + offset * drift, y: a.y + (b.y - a.y) * t },
            scale, tilt * offset);
        const s0 = a.w / b.w;
        const delay = (changing ? 96 : 40) + Math.min(i, 4) * 92;
        ghost.style.fontSize = target.style.fontSize;
        const animation = ghost.animate([
          { transform: position(0, 0, s0, 0), opacity: 0 },
          { transform: position(0.045, 3, s0 * 1.07, 0), opacity: 1, offset: 0.13 },
          { transform: position(0.42, narrow ? 9 : 26, 0.42 + s0 * 0.35, 7), opacity: 1, offset: 0.47 },
          { transform: position(1, 0, 1, 0), opacity: 1, offset: 0.9 },
          { transform: position(1, 0, 1, 0), opacity: 0 },
        ], { duration: 730, delay, easing: "cubic-bezier(.33,.05,.22,1)" });
        flights.push(animation);
        if (i === routes.findIndex(item => item.target === route.target)) {
          flights.push(target.animate([
            { opacity: 0.14 }, { opacity: 0.14, offset: 0.58 }, { opacity: 1 },
          ], { duration: 685, delay, fill: "backwards" }));
        }
      });
      previous.current = { routes, replay, words };
      lastSize = sheet.clientWidth + "/" + sheet.clientHeight + "/" + stage.clientHeight;
    };
    const schedule = () => {
      if (disposed) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => { stop(); draw(); });
    };
    draw(true);
    const observer = new ResizeObserver(() => {
      if (lastSize !== sheet.clientWidth + "/" + sheet.clientHeight + "/" + stage.clientHeight) schedule();
    });
    observer.observe(sheet);
    observer.observe(stage);
    const fonts = document.fonts;
    if (fonts?.status === "loading") void fonts.ready.then(schedule);
    fonts?.addEventListener("loadingdone", schedule);
    reduce.addEventListener("change", schedule);
    return () => {
      disposed = true;
      observer.disconnect();
      fonts?.removeEventListener("loadingdone", schedule);
      reduce.removeEventListener("change", schedule);
      cancelAnimationFrame(frame);
      stop();
    };
  }, [root, routes, replay]);
}

function Reader({ data, page, included, active, close, turn, toggle }: {
  data: InklinkData;
  page: number;
  included: boolean;
  active: Set<string>;
  close: () => void;
  turn: (p: number) => void;
  toggle: (id: string) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const current = data.pages[page]!;
  const length = data.pages.length;
  useLayoutEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);
  const step = (direction: number) => turn((page + direction + length) % length);
  return <dialog ref={dialog} className="inklink-reader" aria-label={current.title}
    onCancel={e => { e.preventDefault(); close(); }}
    onClick={e => { if (e.target === e.currentTarget) close(); }}
    onKeyDown={e => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        step(e.key === "ArrowRight" ? 1 : -1);
      }
    }}>
    <div className="inklink-reading">
      <div className="inklink-reader-top">
        <span className="inklink-number">{page + 1}</span>
        <Stamp page={current} full />
        <button type="button" className="inklink-close" onClick={close} aria-label="Close source">
          <svg viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
            <path d="M4 4 20 20M20 4 4 20" />
          </svg>
        </button>
      </div>
      <div key={current.id} className="inklink-article" aria-live="polite">
        <h3>{current.title}</h3>
        <p>{current.before && <>{current.before} </>}
          <strong><Passage page={current} p={page} active={active} original /></strong>
          {current.after && <> {current.after}</>}</p>
      </div>
      <div className="inklink-reader-nav">
        <button type="button" className="inklink-include" onClick={() => { toggle(current.id); close(); }}>
          {included ? "Exclude this page" : "Include this page"}
        </button>
        {length > 1 && <>
          <button type="button" aria-label="Previous source" onClick={() => step(-1)}><Arrow back /></button>
          <button type="button" aria-label="Next source" onClick={() => step(1)}><Arrow /></button>
        </>}
      </div>
    </div>
  </dialog>;
}

/** A two-detail answer, with interactive citations and a replaceable visual subject. */
export function Inklink({ data, artwork, initialSelection, onChange, className = "", style }: InklinkProps) {
  const root = useRef<HTMLDivElement>(null);
  const [selection, select] = useState<InklinkSelection>(() => ({
    excluded: initialSelection?.excluded ?? [],
    preferLatest: initialSelection?.preferLatest ?? true,
  }));
  const [reader, setReader] = useState<string | null>(null);
  const [replay, setReplay] = useState(0);
  const [hot, setHot] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const originPage = useRef("");
  const answers = useMemo(() => reconcileInklink(data, selection), [data, selection]);
  const routes = useMemo(() => answers.flatMap((answer, f) =>
    answer.choices.flatMap((choice, c) => choice.evidence.map(item => ({
      source: item.page + "-" + item.run,
      target: f + "-" + c,
      page: item.page,
      left: f === 0,
      single: answer.choices.length === 1 && choice.evidence.length === 1 && data.pages.length <= 3,
    })))), [answers, data.pages.length]);
  const live = new Set(routes.map(route => route.source));
  const status = data.pages.length
    ? describe(answers, data.pages.filter(page => !selection.excluded.includes(page.id)))
    : "There are no pages to read.";
  const openIndex = data.pages.findIndex(page => page.id === reader);
  useLetterpress(root, routes, replay);
  useEffect(() => {
    if (openIndex < 0 && closeRef.current) {
      if (closeRef.current.isConnected) closeRef.current.focus({ preventScroll: true });
      else {
        const sources = root.current?.querySelectorAll<HTMLElement>("[data-inklink-page]");
        const source = Array.from(sources ?? []).find(el => el.dataset.inklinkPage === originPage.current);
        source?.querySelector<HTMLButtonElement>(".inklink-check")?.focus();
      }
      closeRef.current = null;
    }
  }, [openIndex]);

  function change(next: InklinkSelection) {
    select(next);
    onChange?.(next, reconcileInklink(data, next));
  }
  function toggle(id: string) {
    const before = selection.excluded;
    change({ ...selection, excluded: before.includes(id)
      ? before.filter(item => item !== id) : [...before, id] });
  }
  function open(p: number, button: HTMLButtonElement) {
    closeRef.current = button;
    originPage.current = data.pages[p]!.id;
    setReader(data.pages[p]!.id);
  }
  const hover = (page: number) => ({
    onPointerEnter: () => setHot(page), onPointerLeave: () => setHot(null),
    onFocus: () => setHot(page), onBlur: () => setHot(null),
  });
  const cycle = JSON.stringify([replay, selection.preferLatest, selection.excluded]);
  return <div ref={root} className={"inklink " + className} style={style}>
    <div className="inklink-paper">
      <header className="inklink-question">
        <svg className="inklink-burst" aria-hidden="true" viewBox="0 0 60 60" fill="currentColor">
          <path d="M26 0h8l-1 20L47 5l6 7-16 13 22-2 1 9-22 1 17 11-6 8-15-13 3 20-10 1 1-21-13 17-8-7 15-15-21 4-1-10 21-1L4 16l7-9 15 15Z"/>
        </svg>
        <h2>{data.question}</h2>
        <button type="button" className="inklink-replay" aria-label="Replay extraction"
          onClick={() => setReplay(v => v + 1)}>
          <svg viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="2" aria-hidden="true">
            <path d="M4 11a8.6 8.6 0 1 1 2.2 7M3.9 3.8 4 11l7-1" />
          </svg>
          <span>Replay</span>
        </button>
      </header>
      <div className="inklink-stage">
        <div className="inklink-art" aria-hidden="true" key={cycle}>
          {artwork ?? <span className="inklink-amp">&amp;</span>}
        </div>
        {answers.map((answer, f) => <div key={answer.field.id} className="inklink-field"
          data-side={f} data-inklink-field={answer.field.id} role="group" aria-label={answer.field.name}>
          {answer.choices.length === 0 ? <div className="inklink-line">
            <div className="inklink-composition"><span className="inklink-void" data-inklink-word={"empty-" + f}>
              No {answer.field.name}
            </span></div>
          </div> : answer.choices.map((choice, c) => {
            const first = choice.evidence[0]!.page;
            return <div className="inklink-line" key={choice.text}>
              <div className="inklink-composition">
                {c > 0 && <span className="inklink-or">or</span>}
                <button type="button" className="inklink-fact" data-inklink-cite={first + 1}
                  aria-label={choice.text + ", open " + data.pages[first]!.title}
                  aria-haspopup="dialog" {...hover(first)} onClick={e => open(first, e.currentTarget)}>
                  <span className="inklink-word" data-inklink-word={f + "-" + c}>{choice.text}</span>
                  <span className="inklink-number" data-hot={hot === first}>{first + 1}</span>
                </button>
                {choice.evidence.slice(1).map(item => <button key={item.page} type="button"
                  className="inklink-more" {...hover(item.page)} data-inklink-cite={item.page + 1}
                  aria-label={"Open " + data.pages[item.page]!.title} aria-haspopup="dialog"
                  onClick={e => open(item.page, e.currentTarget)}>
                  <span className="inklink-number" data-hot={hot === item.page}>{item.page + 1}</span>
                </button>)}
              </div>
            </div>;
          })}
        </div>)}
      </div>
      <div className="inklink-sources" role="group" aria-label="Source pages">
        {data.pages.map((page, p) => {
          const included = !selection.excluded.includes(page.id);
          return <article className="inklink-source" key={page.id} {...hover(p)}
            data-hot={hot === p} data-included={included} data-inklink-page={page.id}>
            <button type="button" className="inklink-quote" onClick={e => open(p, e.currentTarget)}
              aria-haspopup="dialog">
              <span>“<Passage page={page} p={p} active={live} />”</span>
            </button>
            <div className="inklink-credit">
              <button type="button" className="inklink-title" onClick={e => open(p, e.currentTarget)}
                aria-haspopup="dialog" aria-label={"Read " + page.title}>
                <span className="inklink-number" data-hot={hot === p}>{p + 1}</span>
                <span>{page.title}</span>
                <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" strokeWidth="1.8" stroke="currentColor">
                  <path d="M3 17 17 3M5 3h12v12"/>
                </svg>
              </button>
              <Stamp page={page} />
              <button type="button" className="inklink-check" role="checkbox" aria-checked={included}
                aria-label={"Include " + page.title} onClick={() => toggle(page.id)}
                title={(included ? "Exclude " : "Include ") + page.title}>
                <svg viewBox="0 0 24 24" aria-hidden="true" fill="none">
                  <rect x="1.5" y="1.5" width="21" height="21" rx="3" stroke="currentColor" strokeWidth="2" />
                  <path d="m6 11 4 5 8-9" strokeWidth="2.5" />
                </svg>
              </button>
            </div>
          </article>;
        })}
      </div>
      <footer className="inklink-latest">
        <button type="button" role="switch" aria-checked={selection.preferLatest}
          onClick={() => change({ ...selection, preferLatest: !selection.preferLatest })}>
          <span aria-hidden="true" />Prefer latest
        </button>
        <p role="status" aria-atomic="true">
          <span className="inklink-sr">{answers.map(answer => answer.field.name + " " +
            (answer.choices.map(c => c.text).join(" or ") || "missing")).join(". ")}. </span>
          {status}
        </p>
      </footer>
      <svg key={"pen" + cycle} className="inklink-ink" aria-hidden="true">
        {routes.map(route => <g key={route.source} data-inklink-route={route.source} data-hot={hot === route.page}>
          <path pathLength="1" /><path pathLength="1" />
        </g>)}
      </svg>
      <div className="inklink-flights" aria-hidden="true">
        {data.pages.map((page, p) => page.passage.map((run, r) => typeof run === "string" ? null :
          <span className="inklink-lift" key={page.id + "-" + r} data-inklink-lift={p + "-" + r}>
            {run.text}
          </span>))}
      </div>
      {openIndex >= 0 && <Reader data={data} page={openIndex} active={live}
        included={!selection.excluded.includes(data.pages[openIndex]!.id)}
        close={() => setReader(null)} turn={i => setReader(data.pages[i]!.id)} toggle={toggle} />}
    </div>
  </div>;
}
