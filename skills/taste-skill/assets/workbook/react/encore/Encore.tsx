"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import "./encore.css";

const licenses = {
  "CC BY 3.0": "https://creativecommons.org/licenses/by/3.0/",
  "CC BY 4.0": "https://creativecommons.org/licenses/by/4.0/",
  "CC BY-SA 3.0": "https://creativecommons.org/licenses/by-sa/3.0/",
  "CC BY-SA 4.0": "https://creativecommons.org/licenses/by-sa/4.0/",
};

export type EncorePhoto = Readonly<{
  id: string;
  cue: string;
  shortCue: string;
  title: string;
  place: string;
  venue: string;
  date: string;
  note: string;
  src: string;
  alt: string;
  focus?: string;
  author: string;
  source: string;
  credit?: { title: string; url: string };
  license: keyof typeof licenses;
  resized?: boolean;
}>;

export interface EncoreProps {
  photos: readonly EncorePhoto[];
  initialPhoto?: string;
  selection: readonly string[];
  onSelectionChange: (selection: readonly string[]) => void;
}

const symbols = {
  add: "M12 4v16M4 12h16",
  check: "m3.5 12.5 5.3 5.3L20 6",
  close: "M5 5l14 14M5 19 19 5",
  left: "M20 12H4m7 7-7-7 7-7",
  right: "M4 12h16m-7 7 7-7-7-7",
  open: "M5 19 19 5M6 5h13v13",
  expand: "M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6",
  drag: "M8 6h.1M8 12h.1M8 18h.1M16 6h.1M16 12h.1M16 18h.1",
};

function Icon({ name }: { name: keyof typeof symbols }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={name === "drag" ? 3.6 : 1.7} strokeLinecap="round" strokeLinejoin="round">
      <path d={symbols[name]} />
    </svg>
  );
}

function RepeatBar() {
  return (
    <svg viewBox="0 0 16 36" aria-hidden="true" fill="currentColor">
      <path d="M0 0h4v36H0zM6.5 0H8v36H6.5z" />
      <circle cx="13" cy="13.5" r="2.4" />
      <circle cx="13" cy="22.5" r="2.4" />
    </svg>
  );
}

function Signature() {
  return (
    <div className="ecr-signature">
      <RepeatBar />Encore<RepeatBar />
      <span>Live music photography</span>
    </div>
  );
}

// Two fixed photographs share a sightline. The dark foreground covers the cut
// all the way from the top of the frame down to the audience.
function Foreground() {
  const id = useId();
  return (
    <svg aria-hidden="true" className="ecr-foreground" viewBox="0 0 680 1060" preserveAspectRatio="none">
      <defs>
        <linearGradient id={id} x2="1" y2=".12">
          <stop stopColor="#24231f" />
          <stop offset=".09" stopColor="#070809" />
          <stop offset=".29" stopColor="#020305" />
          <stop offset=".83" stopColor="#030407" />
          <stop offset="1" stopColor="#142021" />
        </linearGradient>
      </defs>
      <path fill={`url(#${id})`} d="M167-20C133 51 142 90 132 127Q128 146 140 161L133 184Q105 213 89 248Q86 260 121 269L124 297Q115 302 133 316Q124 322 139 335L145 356Q143 390 176 399L231 401Q252 462 224 514L175 544Q161 547 160 574L134 590C86 660 20 712 13 782L-10 1080H690L684 793Q681 719 624 683L515 590L497 556L471 551Q433 472 469 401C498 346 547 286 554 215Q567 192 559 157Q573 97 551 51L549 37L542 47L536-20Z" />
      <path fill="#080a0c" d="M146 583L216 521Q319 544 465 532L507 579Q236 557 82 749Z" />
      <path fill="#030406" d="M-5 834Q26 669 192 589Q279 555 462 557Q596 685 679 727L694 1080H-5Z" />
      <path fill="#101315" opacity=".65" d="M474 553Q653 693 667 718Q569 640 474 599L367 569Z" />
    </svg>
  );
}

type Pass = { from: number; to: number; amount: number };
const still = (index: number): Pass => ({ from: index, to: index, amount: 0 });
const visible = (pass: Pass) => pass.amount < 0.5 ? pass.from : pass.to;
const clamp = (value: number, max: number) => Math.max(0, Math.min(value, max));
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Gesture = {
  id: number;
  start: number;
  x: number;
  y: number;
  width: number;
  left: number;
  track: boolean;
  moving: boolean;
  startedAt: number;
};

function useSightline(count: number, first: number) {
  const [pass, setPass] = useState(() => still(first));
  const frame = useRef(pass);
  const target = useRef(first);
  const animation = useRef(0);
  const drag = useRef<Gesture | null>(null);
  const suppressClick = useRef(false);
  const hover = useRef<number | null>(null);
  const [used, setUsed] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finish = () => {
      if (!media.matches) return;
      cancelAnimationFrame(animation.current);
      frame.current = still(target.current);
      setPass(frame.current);
    };
    media.addEventListener("change", finish);
    return () => {
      cancelAnimationFrame(animation.current);
      media.removeEventListener("change", finish);
    };
  }, []);

  function paint(next: Pass) {
    frame.current = next;
    setPass(next);
  }

  function go(index: number, anticipate = false) {
    const destination = clamp(index, count - 1);
    const prev = frame.current;
    const origin = visible(prev);
    if (anticipate && (reduced() || drag.current || target.current !== origin || destination === origin)) return;
    if (!anticipate) {
      hover.current = null;
      target.current = destination;
      setUsed(true);
    }
    cancelAnimationFrame(animation.current);
    const reverse = destination === prev.from && prev.amount > 0;
    const start = reverse || prev.to === destination ? prev : { from: origin, to: destination, amount: 0 };
    if (reduced() || start.from === start.to) {
      paint(still(destination));
      return;
    }
    const finish = anticipate ? 0.073 : reverse ? 0 : 1;
    const duration = anticipate ? 215 : Math.max(120, (reverse ? 470 : 705) * Math.sqrt(Math.abs(finish - start.amount)));
    const at = performance.now();
    function step(now: number) {
      const t = clamp((now - at) / duration, 1);
      const ease = start.amount > .08 || reverse || anticipate ? 1 - (1 - t) ** 2 : t * t * (3 - 2 * t);
      if (t >= 1 && !anticipate) {
        paint(still(destination));
        return;
      }
      paint({ ...start, amount: start.amount + (finish - start.amount) * ease });
      if (t < 1) animation.current = requestAnimationFrame(step);
    }
    animation.current = requestAnimationFrame(step);
  }

  function preview(event: PointerEvent, index: number) {
    if (event.pointerType !== "mouse" || event.buttons || drag.current || reduced()) return;
    if (frame.current.amount > .09 || target.current === index) return;
    hover.current = index;
    go(index, true);
  }

  function unpreview(index: number) {
    if (hover.current !== index || drag.current) return;
    hover.current = null;
    go(target.current);
  }

  function startDrag(event: PointerEvent<HTMLElement>, track: boolean) {
    if (event.button !== 0 || !event.isPrimary) return;
    const box = event.currentTarget.getBoundingClientRect();
    suppressClick.current = false;
    drag.current = {
      id: event.pointerId, start: visible(frame.current),
      x: event.clientX, y: event.clientY, width: box.width, left: box.left,
      track, moving: false, startedAt: performance.now(),
    };
    // Capture on the button so taps and native keyboard clicks share one path.
    const control = (event.target as Element).closest("button") ?? event.currentTarget;
    control.setPointerCapture(event.pointerId);
  }

  function moveDrag(event: PointerEvent<HTMLElement>) {
    const axis = drag.current;
    if (!axis || event.pointerId !== axis.id) return;
    const dx = event.clientX - axis.x;
    if (!axis.moving) {
      if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(event.clientY - axis.y)) return;
      axis.moving = true;
      suppressClick.current = true;
      hover.current = null;
      cancelAnimationFrame(animation.current);
      setUsed(true);
    }
    if (axis.track) {
      const position = clamp((event.clientX - axis.left) / axis.width * count - .5, count - 1);
      target.current = Math.round(position);
      paint(reduced() ? still(target.current) : {
        from: Math.floor(position), to: Math.ceil(position), amount: position % 1,
      });
    } else {
      const to = clamp(axis.start - Math.sign(dx), count - 1);
      const amount = clamp(Math.abs(dx) / (axis.width * .72), 1);
      target.current = Math.abs(dx) >= Math.min(axis.width * .2, 175) ? to : axis.start;
      paint(reduced() ? still(target.current) : { from: axis.start, to, amount });
    }
  }

  function focusCue(region: HTMLElement, index: number) {
    region.querySelector<HTMLButtonElement>(`[data-cue="${index}"]`)?.focus({ preventScroll: true });
  }

  function endDrag(event: PointerEvent<HTMLElement>) {
    const axis = drag.current;
    if (!axis || event.pointerId !== axis.id) return;
    drag.current = null;
    if (!axis.moving) return;
    const dx = event.clientX - axis.x;
    const flick = !axis.track && Math.abs(dx) > 25 && performance.now() - axis.startedAt < 280;
    const cancelled = event.type === "pointercancel" || event.type === "lostpointercapture";
    const destination = cancelled ? axis.start : flick ? axis.start - Math.sign(dx) : target.current;
    go(destination);
    if (axis.track) focusCue(event.currentTarget, destination);
  }

  function clicked(event: MouseEvent, action: () => void) {
    if (!suppressClick.current || event.detail === 0) action();
    suppressClick.current = false;
  }

  function keys(event: KeyboardEvent<HTMLElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const focused = (event.target as HTMLElement).dataset.cue;
    const cursor = focused === undefined ? target.current : Number(focused);
    const actions: Record<string, number> = {
      ArrowRight: cursor + 1,
      ArrowLeft: cursor - 1,
      Home: 0,
      End: count - 1,
    };
    if (!(event.key in actions)) return;
    event.preventDefault();
    const index = clamp(actions[event.key], count - 1);
    go(index);
    focusCue(event.currentTarget, index);
  }

  function gestureHandlers(track: boolean) {
    return {
      onPointerDown: (event: PointerEvent<HTMLElement>) => startDrag(event, track),
      onPointerMove: moveDrag,
      onPointerUp: endDrag,
      onPointerCancel: endDrag,
      onLostPointerCapture: endDrag,
    };
  }

  return { pass, used, go, keys, preview, unpreview, clicked, gestureHandlers };
}

function Credit({ photo }: { photo: EncorePhoto }) {
  return (
    <p className="ecr-credit">
      © <a href={photo.source} target="_blank" rel="noreferrer">{photo.author}</a>
      {photo.credit && <> · <a href={photo.credit.url} target="_blank" rel="noreferrer">{photo.credit.title}</a></>}
      {" · "}<a href={licenses[photo.license]} target="_blank" rel="noreferrer">{photo.license}</a>
      {photo.resized && " · Resized"}
    </p>
  );
}

function Overlay({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const panel = useRef<HTMLDialogElement>(null);
  const back = useRef<HTMLButtonElement>(null);

  function dismiss() {
    // Release native modal focus containment before restoring the scene trigger.
    panel.current?.close();
    close();
  }

  useLayoutEffect(() => {
    const node = panel.current;
    node?.showModal();
    return () => node?.close();
  }, []);

  useLayoutEffect(() => {
    // Opening the edit from Photo notes removes the focused action. Keep focus
    // inside the same dialog, at the beginning of the newly displayed view.
    if (!panel.current) return;
    panel.current.scrollTop = 0;
    panel.current.scrollLeft = 0;
    back.current?.focus({ preventScroll: true });
  }, [title]);
  return (
    <dialog
      className="ecr-overlay"
      ref={panel}
      aria-label={title}
      onCancel={(event) => { event.preventDefault(); dismiss(); }}
      onClick={(event) => { if (event.target === event.currentTarget) dismiss(); }}
    >
      <div className="ecr-overlay-inner">
        <div className="ecr-overlay-head">
          <h2>{title}</h2>
          <button ref={back} type="button" className="ecr-back" onClick={dismiss}>
            Back to photos <Icon name="close" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

type BoardProps = {
  photos: readonly EncorePhoto[];
  selected: readonly EncorePhoto[];
  limit: number;
  toggle: (photo: EncorePhoto) => void;
  reorder: (from: number, to: number) => void;
};

function Board({ photos, selected, limit, toggle, reorder }: BoardProps) {
  const container = useRef<HTMLOListElement>(null);
  const [moving, setMoving] = useState<{ from: number; to: number } | null>(null);
  const origin = useRef<{ id: number; x: number; y: number; from: number; to: number } | null>(null);
  const [notice, setNotice] = useState("");
  const board = useRef<HTMLDivElement>(null);
  const pendingFocus = useRef<{ group: "choice" | "remove" | "move"; index: number; later?: boolean } | null>(null);
  const other = photos.filter((photo) => !selected.includes(photo));
  const full = selected.length === limit;

  useEffect(() => {
    const next = pendingFocus.current;
    if (!next || !board.current) return;
    pendingFocus.current = null;
    const scope = next.group === "move" ? container.current?.children[next.index] : board.current;
    if (!scope) return;
    const buttons = scope.querySelectorAll<HTMLButtonElement>(`[data-action="${next.group}"]:enabled`);
    const at = next.group === "move" ? (next.later ? buttons.length - 1 : 0) : next.index;
    buttons[Math.min(at, buttons.length - 1)]?.focus();
  }, [selected]);

  function move(from: number, to: number, focus = false) {
    if (from === to || to < 0 || to >= selected.length) return;
    if (focus) pendingFocus.current = { group: "move", index: to, later: to > from };
    reorder(from, to);
    setNotice(`${selected[from]!.title} moved to position ${to + 1}.`);
  }

  function begin(event: PointerEvent<HTMLElement>, from: number) {
    if (event.button !== 0 || !event.isPrimary || selected.length < 2) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    origin.current = { id: event.pointerId, x: event.clientX, y: event.clientY, from, to: from };
  }

  function drag(event: PointerEvent<HTMLElement>) {
    const start = origin.current;
    const tray = container.current;
    if (!start || start.id !== event.pointerId || !tray) return;
    const x = event.clientX - start.x;
    const y = event.clientY - start.y;
    if (Math.abs(x) + Math.abs(y) < 4 && !moving) return;
    const places = Array.from(tray.children).slice(0, selected.length);
    let distance = Number.POSITIVE_INFINITY;
    places.forEach((place, index) => {
      const box = place.getBoundingClientRect();
      const d = Math.hypot(box.x + box.width / 2 - event.clientX, box.y + box.height / 2 - event.clientY);
      if (d < distance) {
        start.to = index;
        distance = d;
      }
    });
    event.currentTarget.style.transform = `translate(${x}px,${y}px)`;
    setMoving({ from: start.from, to: start.to });
  }

  function drop(event: PointerEvent<HTMLElement>) {
    const start = origin.current;
    if (!start || start.id !== event.pointerId) return;
    origin.current = null;
    setMoving(null);
    event.currentTarget.style.transform = "";
    if (event.type === "pointerup") move(start.from, start.to);
  }

  function choose(photo: EncorePhoto) {
    const removed = selected.indexOf(photo);
    if (removed >= 0) {
      pendingFocus.current = { group: selected.length === 1 ? "choice" : "remove", index: removed };
    } else {
      pendingFocus.current = selected.length + 1 === limit
        ? { group: "remove", index: selected.length }
        : { group: "choice", index: other.indexOf(photo) };
    }
    setNotice(`${photo.title} ${removed >= 0 ? "removed from" : "added to"} the edit.`);
    toggle(photo);
  }

  return (
    <div className="ecr-board" ref={board}>
      <p className="ecr-advice">
        {full
          ? "Drag the photos or use the arrows to change the order. Remove one to make a swap."
          : "Pick up to three photos to show a venue the moments you want covered."}
      </p>
      <ol className="ecr-tray" ref={container} data-size={limit} aria-label="Chosen order" hidden={!selected.length}>
        {selected.map((photo, index) => (
          <li key={photo.id}
            className={`ecr-place${moving?.to === index ? " ecr-target" : ""}${moving?.from === index ? " ecr-moving" : ""}`}>
            <div className="ecr-print" onPointerDown={(event) => begin(event, index)}
              onPointerMove={drag} onPointerUp={drop} onPointerCancel={drop} onLostPointerCapture={drop}>
              <img src={photo.src} alt={photo.alt} draggable={false} />
              {selected.length > 1 && <Icon name="drag" />}
            </div>
            <div className="ecr-print-info">
              <h3><span>{index + 1}</span> {photo.title}</h3>
              <div className="ecr-directions">
                <button type="button" data-action="move" aria-label={`Move ${photo.title} earlier`} disabled={index === 0}
                  onClick={() => move(index, index - 1, true)}><Icon name="left" /></button>
                <button type="button" data-action="move" aria-label={`Move ${photo.title} later`} disabled={index === selected.length - 1}
                  onClick={() => move(index, index + 1, true)}><Icon name="right" /></button>
                <button type="button" data-action="remove" aria-label={`Remove ${photo.title}`}
                  onClick={() => choose(photo)}><Icon name="close" /></button>
              </div>
            </div>
            <Credit photo={photo} />
          </li>
        ))}
        {Array.from({ length: limit - selected.length }, (_, i) => (
          <li key={`slot-${i}`} className="ecr-slot">{selected.length + i + 1}</li>
        ))}
      </ol>
      {selected.length > 0 && other.length > 0 && <h3 className="ecr-remaining">Other photographs</h3>}
      <div className={selected.length ? "ecr-choices" : "ecr-choices ecr-all"}>
        {other.map((photo) => (
          <div className="ecr-choice" key={photo.id}>
            <button type="button" data-action="choice" disabled={full} onClick={() => choose(photo)}
              aria-label={`Add ${photo.title} to venue edit`}>
              <img src={photo.src} alt={photo.alt} draggable={false} />
              <span>{photo.cue}{!full && <Icon name="add" />}</span>
            </button>
            <Credit photo={photo} />
          </div>
        ))}
      </div>
      <span className="ecr-sr" role="status">{notice}</span>
    </div>
  );
}

export function Encore(props: EncoreProps) {
  if (!props.photos.length) return <p className="ecr-empty">No photographs available.</p>;
  // Reinitialize gesture coordinates if a host supplies a different story.
  return <Story key={JSON.stringify(props.photos.map((photo) => photo.id))} {...props} />;
}

function Story({ photos, initialPhoto, selection, onSelectionChange }: EncoreProps) {
  const first = Math.max(0, photos.findIndex((photo) => photo.id === initialPhoto));
  const { pass, used, go, keys, preview, unpreview, clicked, gestureHandlers } = useSightline(photos.length, first);
  const [open, setOpen] = useState<"photo" | "edit" | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const hint = useId();
  const [message, setMessage] = useState("");
  const limit = Math.min(3, photos.length);
  const selected = Array.from(new Set(selection)).flatMap((key) => {
    const match = photos.find((photo) => photo.id === key);
    return match ? [match] : [];
  }).slice(0, limit);
  const index = visible(pass);
  const photo = photos[index]!;
  const place = selected.indexOf(photo);
  const full = selected.length === limit;
  const forward = pass.to > pass.from;
  const moving = pass.from !== pass.to && pass.amount > 0;
  const cut = forward ? 1 - pass.amount : pass.amount;
  const playhead = (pass.from + (pass.to - pass.from) * pass.amount + .5) / photos.length;
  const style = {
    "--ecr-cut": `calc(${cut * 100}% + ${cut - .5} * var(--ecr-width))`,
    "--ecr-head": `${playhead * 100}%`,
    "--ecr-count": photos.length,
  } as CSSProperties;

  function show(view: "photo" | "edit", from: HTMLElement) {
    opener.current = from;
    go(index);
    setOpen(view);
  }

  function close() {
    setOpen(null);
    opener.current?.focus({ preventScroll: true });
  }

  function toggle(entry: EncorePhoto) {
    if (selected.includes(entry)) {
      onSelectionChange(selected.filter((item) => item !== entry).map((item) => item.id));
      setMessage(`${entry.title} removed from the venue edit.`);
    } else if (!full) {
      onSelectionChange([...selected.map((item) => item.id), entry.id]);
      setMessage(`${entry.title} added to the venue edit in position ${selected.length + 1}.`);
    }
  }

  function reorder(from: number, to: number) {
    const next = selected.map((item) => item.id);
    next.splice(to, 0, ...next.splice(from, 1));
    onSelectionChange(next);
  }

  const pick = (
    <button type="button" className={`ecr-pick${place >= 0 ? " ecr-picked" : ""}`}
      aria-label={place >= 0 ? `Remove ${photo.title} from venue edit` : full ? "Change venue edit" : `Add ${photo.title} to venue edit`}
      onClick={(event) => {
        if (place < 0 && full) {
          if (open) setOpen("edit");
          else show("edit", event.currentTarget);
        } else toggle(photo);
      }}>
      <Icon name={place >= 0 ? "check" : full ? "open" : "add"} />
      {place >= 0 ? `In edit · ${place + 1}` : full ? "Change edit" : "Add to edit"}
    </button>
  );

  return (
    <section className="ecr-root" aria-label="Encore live music photography">
      <div className="ecr-scene" style={style} onKeyDown={keys}>
        <button type="button" className="ecr-sightline" aria-label={`View full photograph. ${photo.alt}`}
          aria-describedby={hint} {...gestureHandlers(false)}
          onClick={(event) => {
            const button = event.currentTarget;
            clicked(event, () => show("photo", button));
          }}>
          {photos.map((item, i) => (
            <img key={item.id} alt="" draggable={false} src={item.src}
              fetchPriority={i === first ? "high" : "auto"}
              style={{ objectPosition: item.focus }}
              className={i === pass.from ? "ecr-base" : i === pass.to ? (forward ? "ecr-from-right" : "ecr-from-left") : "ecr-off"} />
          ))}
          {moving && <Foreground />}
        </button>
        <div className="ecr-mast">
          <Signature />
          <button type="button" className="ecr-edit" onClick={(event) => show("edit", event.currentTarget)}
            aria-label={`Venue edit, ${selected.length} of ${limit} photos`} aria-haspopup="dialog">
            <span className="ecr-marks" aria-hidden="true">
              {Array.from({ length: limit }, (_, i) => <span className={i < selected.length ? "ecr-marked" : ""} key={i} />)}
            </span>
            Venue edit <span className="ecr-total">{selected.length}/{limit}</span>
          </button>
        </div>
        <div className="ecr-bottom">
          <div className="ecr-caption">
            <div className="ecr-heading" aria-live="polite" aria-atomic="true">
              <h1 className={photo.title.length > 15 ? "ecr-long" : ""}>{photo.title}</h1>
              <p>{photo.place}, {photo.date} <span>·</span> © <a href={photo.source} target="_blank" rel="noreferrer">{photo.author}</a></p>
            </div>
            <div className="ecr-tools">
              <button type="button" className="ecr-notes" aria-haspopup="dialog" onClick={(event) => show("photo", event.currentTarget)}>
                <Icon name="expand" /> Photo notes
              </button>
              {pick}
            </div>
          </div>
          <nav className="ecr-track" aria-label="Moments of the night" {...gestureHandlers(true)}>
            <span className="ecr-rule" aria-hidden="true" />
            <span className="ecr-head" aria-hidden="true" />
            {photos.map((item, i) => (
              <button type="button" key={item.id} data-cue={i} tabIndex={i === index ? 0 : -1}
                aria-current={i === index ? "step" : undefined}
                onPointerEnter={(event) => preview(event, i)} onPointerLeave={() => unpreview(i)}
                onClick={(event) => clicked(event, () => go(i))}>
                <span className="ecr-cue">{item.cue}</span><span className="ecr-short">{item.shortCue}</span>
              </button>
            ))}
          </nav>
        </div>
        <span className={used ? "ecr-sr" : "ecr-hint"} id={hint}>
          <svg aria-hidden="true" viewBox="0 0 42 14" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M1 7h40M7 1 1 7l6 6M35 1l6 6-6 6" />
          </svg>
          Drag to explore
          <span className="ecr-sr"> or use the left and right arrow keys.</span>
        </span>
        <span className="ecr-sr" role="status">{message}</span>
      </div>
      {open && (
        <Overlay title={open === "edit" ? "Venue edit" : "Photo notes"} close={close}>
          {open === "edit" ? (
            <Board photos={photos} selected={selected} limit={limit} toggle={toggle} reorder={reorder} />
          ) : (
            <div className="ecr-story">
              <img src={photo.src} alt={photo.alt} />
              <div className="ecr-details">
                <h3>{photo.title}</h3>
                <p>{photo.venue}, {photo.place}<br />{photo.date}</p>
                <p className="ecr-observation">{photo.note}</p>
                <Credit photo={photo} />
                {pick}
                <p className="ecr-context">These photographs come from separate places and performances. The sequence imagines one night.</p>
              </div>
            </div>
          )}
        </Overlay>
      )}
    </section>
  );
}
