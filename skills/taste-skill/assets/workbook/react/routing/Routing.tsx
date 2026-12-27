"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import type { KeyboardEvent, MouseEvent, PointerEvent } from "react";
import "./routing.css";

export type Profile = "personal" | "studio";
export type Invite = "rehearsal" | "premiere";
export type LinkId = "agenda" | "notes";
export type RoutingTab = LinkId | "home";
export type RoutingRule = "off" | "exact" | "domain";

export interface RoutingState {
  invite: Invite;
  rule: RoutingRule;
  location: Record<LinkId, Profile>;
  active: Record<Profile, RoutingTab>;
  focus: Profile;
}

export type RoutingAction =
  | { type: "rule"; rule: RoutingRule }
  | { type: "invite"; invite: Invite }
  | { type: "open"; link: LinkId }
  | { type: "move"; link: LinkId; profile: Profile; via: "drag" | "button" | "shortcut" }
  | { type: "tab"; profile: Profile; tab: RoutingTab }
  | { type: "reset" };

export interface RoutingResult {
  state: RoutingState;
  hosts: Record<LinkId, string>;
  notesAccess: "locked" | "readable";
  next: { invite: Invite; host: string; profile: Profile };
}

export interface RoutingProps {
  value?: RoutingState;
  defaultRule?: RoutingRule;
  defaultInvite?: Invite;
  onChange?: (result: RoutingResult, action: RoutingAction) => void;
  className?: string;
}

const profiles: Profile[] = ["personal", "studio"];
const links: LinkId[] = ["agenda", "notes"];
const rules: RoutingRule[] = ["off", "exact", "domain"];
const profileNames = { personal: "Personal", studio: "Studio" };
const linkNames = { agenda: "Public agenda", notes: "Client notes" };
const ruleNames = { off: "Off", exact: "docs.hum.example", domain: "*.hum.example" };
const events = {
  rehearsal: {
    title: "Rehearsal", date: "16", weekday: "Tue", time: "10:00 – 10:45",
    host: "docs.hum.example", edition: "Studio mix", version: "03",
    runningTime: "03:30", file: "Overtone_03.wav",
    slots: [["10:00", "Sound check"], ["10:15", "First listening"], ["10:30", "Open discussion"]],
    notes: [["00:21", "Bring the voice forward."], ["01:24", "Let the synth fade earlier."], ["02:48", "Keep the last chord dry."]],
    offset: [10, 40, 80],
  },
  premiere: {
    title: "Premiere", date: "19", weekday: "Fri", time: "18:00 – 18:45",
    host: "mix.hum.example", edition: "Final mix", version: "04",
    runningTime: "03:30", file: "Overtone_04.wav",
    slots: [["18:00", "Doors open"], ["18:15", "Live premiere"], ["18:30", "Artist interview"]],
    notes: [["00:42", "Hold the opening pulse."], ["01:45", "Widen the strings here."], ["02:27", "Leave room for applause."]],
    offset: [20, 50, 70],
  },
} as const;

const opposite = (profile: Profile) => profile === "personal" ? "studio" : "personal";
const otherInvite = (invite: Invite) => invite === "rehearsal" ? "premiere" : "rehearsal";

export function profileFor(host: string, rule: RoutingRule): Profile {
  const name = host.toLowerCase();
  if (rule === "exact" && name === events.rehearsal.host) return "studio";
  if (rule === "domain" && name.endsWith(".hum.example")) return "studio";
  return "personal";
}

export function resolveRouting(state: RoutingState): RoutingResult {
  const invite = otherInvite(state.invite);
  const host = events[invite].host;
  return {
    state,
    hosts: { agenda: "stage.example", notes: events[state.invite].host },
    notesAccess: state.location.notes === "studio" ? "readable" : "locked",
    next: { invite, host, profile: profileFor(host, state.rule) },
  };
}

export function initialRouting(rule: RoutingRule = "off", invite: Invite = "rehearsal"): RoutingResult {
  const notes = profileFor(events[invite].host, rule);
  return resolveRouting({
    invite, rule, focus: notes,
    location: { agenda: "personal", notes },
    active: notes === "personal" ? { personal: "notes", studio: "home" } : { personal: "agenda", studio: "notes" },
  });
}

function tabsFor(state: RoutingState, profile: Profile): RoutingTab[] {
  const open = links.filter(link => state.location[link] === profile);
  return profile === "studio" || !open.length ? ["home", ...open] : open;
}

// A move transfers the one live tab. A rule change reopens only the affected link.
export function route(state: RoutingState, action: RoutingAction): RoutingResult {
  if (action.type === "reset") return initialRouting();
  if (action.type === "invite") return initialRouting(state.rule, action.invite);
  if (action.type === "tab") {
    if (!tabsFor(state, action.profile).includes(action.tab)) return resolveRouting(state);
    return resolveRouting({ ...state, focus: action.profile, active: { ...state.active, [action.profile]: action.tab } });
  }
  const link = action.type === "rule" ? "notes" : action.link;
  const rule = action.type === "rule" ? action.rule : state.rule;
  const focus = action.type === "move" ? action.profile : profileFor(resolveRouting(state).hosts[link], rule);
  const other = opposite(focus);
  const next = {
    ...state, rule, focus,
    location: { ...state.location, [link]: focus },
    active: { ...state.active, [focus]: link },
  };
  const remaining = tabsFor(next, other);
  if (!remaining.includes(next.active[other])) next.active[other] = remaining[remaining.length - 1];
  return resolveRouting(next);
}

const glyphs = {
  personal: "M20 21v-1a6 6 0 0 0-6-6h-4a6 6 0 0 0-6 6v1M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z",
  studio: "M4 7h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V9q0-2 2-2ZM8 7V5q0-2 2-2h4q2 0 2 2v2M2 12q10 4 20 0M12 13v3",
  notes: "M5 3h10l4 4v14H5Z M14 3v5h5M8 12h8M8 16h6",
  agenda: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM2 12h20M12 2c-6 5-6 15 0 20 6-5 6-15 0-20Z",
  lock: "M7 10V7a5 5 0 0 1 10 0v3M5 10h14q1 0 1 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 1-2ZM12 14v3",
  right: "M3 12h17M13 5l7 7-7 7",
  left: "M21 12H4M11 5l-7 7 7 7",
  open: "M5 19 19 5M6 5h13v13",
  reset: "M4 9a9 9 0 1 1 0 7M4 3v6h6",
  signal: "M2 10v4m4-8v12m4-15v18m4-14v10m4-12v14m4-10v6",
  home: "M3 9 12 2l9 7v12h-7v-8h-4v8H3Z",
  drag: "M8 5h.1M8 12h.1M8 19h.1M16 5h.1M16 12h.1M16 19h.1",
  check: "m4 12 5 5L20 6",
  rule: "M3 6h7M15 6h6M3 18h12M19 18h2M12 3a3 3 0 1 0 .1 0M16 15a3 3 0 1 0 .1 0",
} as const;

function Icon({ name }: { name: keyof typeof glyphs }) {
  return (
    <svg aria-hidden="true" className="rte-icon" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth={name === "drag" ? 3.2 : 1.8}
      strokeLinecap="round" strokeLinejoin="round">
      <path d={glyphs[name]} />
    </svg>
  );
}

// The same score is typeset two ways, as an engraved concert poster and as
// the illuminated master in Studio. The two dates use different envelopes.
function Score({ invite, ink }: { invite: Invite; ink: boolean }) {
  const gradient = useId();
  return (
    <svg className="rte-score" aria-hidden="true" viewBox="0 0 600 210" preserveAspectRatio="none">
      <defs>
        <linearGradient id={gradient} x1="0%" y1="0%" x2="95%" y2="50%">
          <stop offset="0" stopColor="#6290ff"/>
          <stop offset=".25" stopColor="#c4fcff"/>
          <stop offset=".55" stopColor="#7697ff"/>
          <stop offset=".8" stopColor="#92f2ff"/>
          <stop offset="1" stopColor="#4a65fc"/>
        </linearGradient>
      </defs>
      <g fill="none" stroke={ink ? "currentColor" : `url(#${gradient})`} strokeWidth={ink ? 1.65 : 1.2}>
        {Array.from({ length: 60 }, (_, i) => {
          const t = i / 59;
          const phase = invite === "rehearsal" ? 0 : .95;
          const rise = Math.sin(t * Math.PI + phase);
          const fold = Math.cos(t * Math.PI * 1.6 + phase);
          const y = 55 + 90 * t;
          const path = `M-16 ${y} C70 ${210 - t * 170} 120 ${-25 + t * 110} 195 ${99 - 44 * rise}
            S305 ${228 - t * 170} 362 ${108 + 64 * fold}
            S468 ${5 + 150 * rise} 503 ${95 - 56 * fold}
            S570 ${215 - t * 140} 620 ${195 - y}`;
          return <path key={i} d={path} />;
        })}
      </g>
    </svg>
  );
}

function LockPrint() {
  const id = useId();
  return (
    <svg className="rte-lock-print" aria-hidden="true" viewBox="0 0 210 162">
      <defs>
        <mask id={id}>
          <path fill="white" d="M0 0h210v162H0z"/>
          <path fill="black" d="M100 113a10 10 0 1 1 10 0l3 17H97z"/>
        </mask>
      </defs>
      <g fill="none" stroke="currentColor" strokeWidth="2.6">
        {Array.from({ length: 7 }, (_, i) => {
          const r = 43 - 3.8 * i;
          return <path key={i} d={`M${105-r} 78V49a${r} ${r} 0 1 1 ${2*r} 0v29`}/>;
        })}
      </g>
      <g mask={`url(#${id})`} fill="currentColor">
        {Array.from({ length: 23 }, (_, i) => {
          const x = 33 + Math.abs(11 - i) ** 3 / 100;
          return <rect key={i} x={x} y={65 + i * 4} width={210 - 2 * x} height="3" rx="1.5" />;
        })}
      </g>
    </svg>
  );
}

function Agenda({ invite }: { invite: Invite }) {
  const event = events[invite];
  return (
    <article className="rte-document rte-poster" aria-label="Public agenda">
      <div className="rte-meta"><span>Public agenda</span><span>{event.weekday}, June {event.date}</span></div>
      <h3>Overtone</h3>
      <Score invite={invite} ink />
      <div className="rte-lines">
        {event.slots.map(([time, text]) => <div key={time}><time>{time}</time><span>{text}</span></div>)}
      </div>
    </article>
  );
}

function Session({ invite }: { invite: Invite }) {
  const event = events[invite];
  return (
    <article className="rte-document rte-session" aria-label="Studio session">
      <div className="rte-meta">
        <span className="rte-label"><Icon name="signal"/> Hum Audio</span>
        <span>Session {event.version}</span>
      </div>
      <h3>Overtone</h3>
      <Score invite={invite} ink={false}/>
      <div className="rte-master">
        <div><strong>{event.edition}</strong><span>{event.file}</span></div>
        <div><strong>{event.runningTime}</strong><span>48 kHz · Stereo</span></div>
      </div>
    </article>
  );
}

function Notes({ invite }: { invite: Invite }) {
  const event = events[invite];
  return (
    <article className="rte-document rte-notes" aria-label="Client notes">
      <div className="rte-meta">
        <span className="rte-label"><Icon name="signal"/> Hum Audio</span>
        <span className="rte-label"><Icon name="check"/> Studio access</span>
      </div>
      <h3>Client notes</h3>
      <div className="rte-waveform" aria-hidden="true">
        <svg viewBox="0 0 600 116" preserveAspectRatio="none">
          {Array.from({ length: 168 }, (_, i) => {
            const x = i * 600 / 168;
            const theta = i / 12 + (invite === "rehearsal" ? 0 : 1.6);
            const h = 3 + Math.abs(Math.sin(theta) * Math.sin(i * 1.36) + .4 * Math.cos(3 * theta)) * 35;
            return <path key={i} d={`M${x} ${58 - h}v${2*h}`} stroke="currentColor" strokeWidth="2.5"/>;
          })}
        </svg>
        {event.offset.map((offset, i) => <span key={offset} style={{ left: `${offset}%` }}>{i + 1}</span>)}
      </div>
      <div className="rte-lines">
        {event.notes.map(([time, text], i) => <div key={time}><b>{i + 1}</b><time>{time}</time><span>{text}</span></div>)}
      </div>
    </article>
  );
}

function DocumentView({ tab, profile, invite, dispatch }: {
  tab: RoutingTab;
  profile: Profile;
  invite: Invite;
  dispatch: (action: RoutingAction) => void;
}) {
  if (tab === "agenda") return <Agenda invite={invite}/>;
  if (tab === "notes") {
    if (profile === "studio") return <Notes invite={invite}/>;
    return (
      <article className="rte-document rte-denied">
        <LockPrint/>
        <h3>Studio only</h3>
        <p>Personal can’t open these client notes.</p>
        <button type="button" className="rte-primary" onClick={() =>
          dispatch({ type: "move", link: "notes", profile: "studio", via: "button" })}>
          Move tab to Studio <Icon name="right"/>
        </button>
      </article>
    );
  }
  if (profile === "studio") return <Session invite={invite}/>;
  return (
    <article className="rte-document rte-empty">
      <Icon name="personal"/>
      <h3>Personal</h3>
      <p>Both links are open in Studio.</p>
      <button type="button" className="rte-primary" onClick={() =>
        dispatch({ type: "open", link: "agenda" })}>
        Reopen agenda <Icon name="left"/>
      </button>
    </article>
  );
}

type Point = { x: number; y: number };
type Drag = {
  link: LinkId;
  pointerId: number;
  start: Point;
  active: boolean;
  source: HTMLButtonElement;
};
type Flight = { link: LinkId; from: Point };
const center = (node: Element): Point => {
  const box = node.getBoundingClientRect();
  return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
};
const locate = (root: HTMLElement, link: LinkId, kind: "ghost" | "tab" | "link") =>
  root.querySelector<HTMLElement>(`[data-rte-${kind}="${link}"]`)!;
const translation = (root: HTMLElement, ghost: HTMLElement, point: Point, scale: number, tilt: number) => {
  const rect = root.getBoundingClientRect();
  const x = (point.x - rect.left) * root.offsetWidth / rect.width - ghost.offsetWidth / 2;
  const y = (point.y - rect.top) * root.offsetHeight / rect.height - ghost.offsetHeight / 2;
  return `translate3d(${x}px, ${y}px, 0) rotate(${tilt}deg) scale(${scale})`;
};

function playFlight(root: HTMLElement, { link, from }: Flight, delay: number) {
  const tab = locate(root, link, "tab");
  const ghost = locate(root, link, "ghost");
  if (!tab || !ghost || !ghost.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const to = center(tab);
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const lift = Math.min(64, Math.hypot(dx, dy) * .17);
  const tilt = Math.sign(dx) * 3.2;
  const pose = (t: number, scale: number, angle: number, opacity: number) => ({
    transform: translation(root, ghost, {
      x: from.x + t * dx, y: from.y + t * dy - Math.sin(Math.PI * t) * lift,
    }, scale, angle),
    opacity, offset: t,
  });
  const duration = Math.max(310, Math.min(570, Math.hypot(dx, dy) * .49 + 275));
  ghost.getAnimations().forEach(animation => animation.cancel());
  ghost.animate([
    pose(0, .9, 0, .7), pose(.26, 1.03, -tilt, 1), pose(.68, 1, tilt, 1),
    pose(.91, .94, 0, .95), pose(1, .84, 0, 0),
  ], { duration, delay, easing: "cubic-bezier(.36,.03,.19,1)" });
  tab.animate([{ opacity: 0 }, { opacity: 0, offset: .62 }, { opacity: 1 }],
    { duration, delay, fill: "backwards" });
}

function hitTest(root: HTMLElement, point: Point) {
  return profiles.find(profile => {
    const rect = root.querySelector(`[data-rte-profile="${profile}"]`)!.getBoundingClientRect();
    return point.x >= rect.left && point.x <= rect.right && point.y >= rect.top && point.y <= rect.bottom;
  });
}

function announcement(result: RoutingResult, action: RoutingAction) {
  const state = result.state;
  const tab = state.active[state.focus];
  const text = tab === "home" ? state.focus === "studio" ? "Session" : "New tab" : linkNames[tab];
  const status = tab === "notes" ? ` Client notes are ${result.notesAccess}.` : "";
  const policy = action.type === "rule" ? `Studio rule updated. ${result.next.host} will open in ${profileNames[result.next.profile]}. ` : "";
  return `${policy}${text} in ${profileNames[state.focus]}.${status}`;
}

export function Routing({ value, defaultInvite, defaultRule, onChange, className }: RoutingProps) {
  const [uncontrolled, setUncontrolled] = useState(() => initialRouting(defaultRule, defaultInvite).state);
  const state = value ?? uncontrolled;
  const result = resolveRouting(state);
  const { invite, rule, focus } = state;
  const event = events[invite];
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const pending = useRef<{ flights: Flight[]; refocus: boolean } | null>(null);
  const suppressClick = useRef(false);
  const [message, setMessage] = useState("");

  useLayoutEffect(() => {
    const root = rootRef.current;
    const queued = pending.current;
    pending.current = null;
    if (!root || !queued) return;
    if (queued.refocus) {
      root.querySelector<HTMLButtonElement>(`[data-rte-profile="${focus}"] [aria-selected="true"]`)?.focus({ preventScroll: true });
    }
    queued.flights.forEach((flight, i) => playFlight(root, flight, i * 95));
  }, [state, focus]);

  function dispatch(action: RoutingAction, drop?: Point) {
    const proposed = route(state, action);
    const root = rootRef.current;
    if (root) {
      const flights: Flight[] = [];
      const fromInvite = action.type === "invite" || action.type === "open" || action.type === "reset";
      for (const link of links) {
        const manual = action.type === "move" && link === action.link;
        const reopen = action.type === "open" && link === action.link;
        if (manual || reopen || action.type === "invite" || action.type === "reset" ||
          state.location[link] !== proposed.state.location[link]) {
          const from = drop ?? center(locate(root, link, fromInvite ? "link" : "tab"));
          flights.push({ link, from });
        }
      }
      const active = root.ownerDocument.activeElement;
      const refocus = !!active && !!active.closest("[data-rte-profile]") && root.contains(active)
        && (action.type === "move" || action.type === "open");
      pending.current = { flights, refocus };
    }
    if (!value) setUncontrolled(proposed.state);
    setMessage(announcement(proposed, action));
    onChange?.(proposed, action);
  }

  function beginDrag(e: PointerEvent<HTMLButtonElement>, link: LinkId) {
    if (e.button !== 0 || !e.isPrimary || drag.current) return;
    drag.current = {
      link, pointerId: e.pointerId, active: false, source: e.currentTarget,
      start: { x: e.clientX, y: e.clientY },
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function updateDrag(e: PointerEvent<HTMLDivElement>) {
    const current = drag.current;
    const root = rootRef.current;
    if (!root || !current || current.pointerId !== e.pointerId) return;
    const point = { x: e.clientX, y: e.clientY };
    if (!current.active && Math.hypot(point.x - current.start.x, point.y - current.start.y) < 6) return;
    const ghost = locate(root, current.link, "ghost");
    if (!current.active) {
      current.active = true;
      suppressClick.current = true;
      ghost.getAnimations?.().forEach(animation => animation.cancel());
      current.source.dataset.rteDragging = "true";
    }
    root.dataset.rteDrop = hitTest(root, point) ?? "none";
    ghost.style.transform = translation(root, ghost, point, 1, 0);
    ghost.style.opacity = "1";
  }

  function finishDrag(e?: PointerEvent<HTMLDivElement>) {
    const current = drag.current;
    const root = rootRef.current;
    if (!current || !root || (e && e.pointerId !== current.pointerId)) return;
    drag.current = null;
    if (current.source.hasPointerCapture(current.pointerId)) current.source.releasePointerCapture(current.pointerId);
    if (!current.active) return;
    delete current.source.dataset.rteDragging;
    delete root.dataset.rteDrop;
    locate(root, current.link, "ghost").removeAttribute("style");
    if (e?.type !== "pointerup") return;
    const point = { x: e.clientX, y: e.clientY };
    const profile = hitTest(root, point);
    if (profile) dispatch({ type: "move", link: current.link, profile, via: "drag" }, point);
  }

  function clickLink(e: MouseEvent<HTMLButtonElement>, action: RoutingAction) {
    if (suppressClick.current && e.detail !== 0) {
      suppressClick.current = false;
      return;
    }
    dispatch(action);
  }

  function shortcut(e: KeyboardEvent<HTMLButtonElement>, link: LinkId) {
    if (!e.shiftKey || !["ArrowLeft", "ArrowRight"].includes(e.key)) return false;
    e.preventDefault();
    dispatch({ type: "move", link, profile: e.key === "ArrowLeft" ? "personal" : "studio", via: "shortcut" });
    return true;
  }

  function tabKey(e: KeyboardEvent<HTMLButtonElement>, profile: Profile, tab: RoutingTab) {
    if (tab !== "home" && shortcut(e, tab)) return;
    const open = tabsFor(state, profile);
    const index = open.indexOf(tab);
    const next = e.key === "Home" ? 0 : e.key === "End" ? open.length - 1
      : e.key === "ArrowLeft" ? (index - 1 + open.length) % open.length
      : e.key === "ArrowRight" ? (index + 1) % open.length : null;
    if (next === null) return;
    e.preventDefault();
    const group = e.currentTarget.parentElement;
    group?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
    dispatch({ type: "tab", tab: open[next], profile });
  }


  function browser(profile: Profile) {
    const active = state.active[profile];
    const open = tabsFor(state, profile);
    const home = profile === "studio" ? "Session" : "New tab";
    const host = active === "home" ? profile === "studio" ? "studio.hum.example" : "start.example" : result.hosts[active];
    const other = opposite(profile);
    const label = profileNames[profile];
    const locked = profile === "personal" && active === "notes";
    return (
      <section key={profile} className="rte-browser" aria-label={`${label} browser`}
        data-rte-profile={profile} data-rte-focused={profile === focus}>
        <div className="rte-strip">
          <button type="button" className="rte-profile" aria-label={`Show ${label} browser`}
            aria-pressed={profile === focus} onClick={() => dispatch({ type: "tab", tab: active, profile })}>
            <Icon name={profile}/>{label}
          </button>
          <div className="rte-tabs" role="tablist" aria-label={`${label} tabs`}>
            {open.map(tab => {
              const name = tab === "home" ? home : linkNames[tab];
              const icon = tab === "home" ? profile === "studio" ? "signal" : "home"
                : tab === "notes" && profile === "personal" ? "lock" : tab;
              const selected = tab === active;
              return (
                <button key={tab} type="button" role="tab" className="rte-tab"
                  data-rte-tab={tab} aria-selected={selected} tabIndex={selected ? 0 : -1}
                  id={`${id}-${profile}-${tab}`} aria-controls={`${id}-${profile}-page`}
                  aria-label={name} title={tab === "home" ? name : `${name} · Drag to a profile or use Shift + ← / →`}
                  aria-keyshortcuts={tab === "home" ? undefined : "Shift+ArrowLeft Shift+ArrowRight"}
                  onPointerDown={tab === "home" ? undefined : e => beginDrag(e, tab)}
                  onKeyDown={e => tabKey(e, profile, tab)}
                  onClick={e => clickLink(e, { type: "tab", tab, profile })}>
                  <Icon name={icon}/>
                  <span>{name}</span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="rte-body" role="tabpanel" id={`${id}-${profile}-page`}
          aria-labelledby={`${id}-${profile}-${active}`}>
          <div className="rte-toolbar">
            <div className="rte-address">
              <Icon name={locked ? "lock" : "agenda"}/>
              <span key={host} className="rte-host">{host}</span>
              <span className="rte-path">/{active === "home" ? profile === "studio" ? "session" : "tabs" : invite}</span>
            </div>
            {active !== "home" && !locked && (
              <button type="button" className="rte-transfer"
                onClick={() => dispatch({ type: "move", link: active, profile: other, via: "button" })}
                aria-label={`Move ${linkNames[active]} to ${profileNames[other]}`}>
                <Icon name={other}/>To {profileNames[other]}
              </button>
            )}
          </div>
          <div className="rte-paper" key={`${invite}-${active}`}>
            <DocumentView tab={active} profile={profile} invite={invite} dispatch={dispatch}/>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className={`rte-root${className ? ` ${className}` : ""}`} ref={rootRef}
      role="region" aria-label="Browser link routing" aria-describedby={`${id}-instructions`}
      onPointerDownCapture={e => {
        // A canceled drag may never fire a click. A new press starts clean.
        if (e.isPrimary && e.button === 0 && !drag.current) suppressClick.current = false;
      }}
      onPointerMove={updateDrag} onPointerUp={finishDrag} onPointerCancel={finishDrag}
      onLostPointerCapture={finishDrag} onKeyDownCapture={e => {
        if (e.key === "Escape" && drag.current) {
          e.preventDefault();
          finishDrag();
        }
      }}>
      <p className="rte-sr" id={`${id}-instructions`}>
        Open a calendar link or drag it to a profile. Shift and the left or right arrow
        send the focused link or tab to Personal or Studio. Escape cancels a drag.
        Choosing a rule reopens the client notes. Opening another invite routes both links.
      </p>
      <div className="rte-workspace">
        <section className="rte-invite" aria-label="Calendar invite">
          <div className="rte-date" aria-hidden="true"><span>Jun</span><strong key={event.date}>{event.date}</strong></div>
          <div className="rte-appointment">
            <h2>Overtone {event.title.toLowerCase()}</h2>
            <p>{event.weekday}, June {event.date} · {event.time}</p>
          </div>
          <div className="rte-attachments">
            {links.map(link =>
              <button type="button" className="rte-link" data-rte-link={link} key={link}
                onClick={e => clickLink(e, { type: "open", link })}
                aria-label={`Open ${linkNames[link]} from ${result.hosts[link]}`}
                title={`Open ${linkNames[link]} or drag it to a browser profile`}
                aria-keyshortcuts="Shift+ArrowLeft Shift+ArrowRight"
                onPointerDown={e => beginDrag(e, link)} onKeyDown={e => shortcut(e, link)}>
                <Icon name="drag"/>
                <span><strong>{linkNames[link]} <Icon name="open"/></strong>
                  <span className="rte-host" key={result.hosts[link]}>{result.hosts[link]}</span>
                </span>
              </button>
            )}
          </div>
          <button type="button" className="rte-reset" aria-label="Reset demo" title="Reset demo"
            onClick={() => dispatch({ type: "reset" })}><Icon name="reset"/></button>
        </section>

        <div className="rte-desktop">{profiles.map(browser)}</div>

        <div className="rte-controls">
          <section className="rte-rule" aria-label="Studio rule">
            <strong className="rte-label"><Icon name="rule"/> Open in Studio</strong>
            <div role="group" aria-label="Which hosts should always open in Studio?" className="rte-segments">
              {rules.map(option =>
                <button type="button" key={option} data-rte-rule={option} aria-pressed={rule === option}
                  title={option === "off" ? "Open links in Personal by default" : option === "exact"
                    ? "Only docs.hum.example" : "Every subdomain of hum.example"}
                  aria-label={option === "off" ? "Off" : option === "exact"
                    ? "Only docs.hum.example" : "All subdomains of hum.example"}
                  onClick={() => dispatch({ type: "rule", rule: option })}>
                  {ruleNames[option]}
                </button>
              )}
            </div>
          </section>
          <button type="button" className="rte-next" onClick={() => dispatch({ type: "invite", invite: result.next.invite })}>
            <span>
              <strong>{invite === "rehearsal" ? "Next invite" : "Previous invite"}</strong>
              <span className="rte-label">{result.next.host} <Icon name="right"/> {profileNames[result.next.profile]}</span>
            </span>
            <Icon name={invite === "rehearsal" ? "right" : "left"}/>
          </button>
        </div>
      </div>
      <div className="rte-flights" aria-hidden="true">
        {links.map(link => <div className="rte-ghost" data-rte-ghost={link} key={link}>
          <Icon name={link}/>{linkNames[link]}
        </div>)}
      </div>
      <div className="rte-sr" role="status" aria-live="polite" aria-atomic="true">{message}</div>
    </div>
  );
}
