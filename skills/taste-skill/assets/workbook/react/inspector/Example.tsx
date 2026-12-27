"use client";

import { useId, useState, type ReactNode } from "react";
import { Inspector, type InspectorEdit, type InspectorProps, type InspectorTarget } from "./Inspector";

// Soundline is a fictional service, frozen at 14:00 for repeatable edits.
const specs = {
  header: {
    name: "Masthead", label: "Port header", prop: "detail",
    options: [
      ["clock", "Show the local time"],
      ["wind", "Show wind conditions"],
      ["date", "Show the sailing date"],
    ],
  },
  harbor: {
    name: "Harbor", label: "Harbor artwork", prop: "view",
    options: [
      ["poster", "Use a coastal illustration"],
      ["map", "Plot all three routes"],
      ["next", "Feature the next sailing"],
    ],
  },
  stops: {
    name: "Destinations", label: "Destinations", prop: "labels",
    options: [
      ["names", "List destinations"],
      ["routes", "Add route numbers"],
      ["ships", "Include ferry names"],
    ],
  },
  departures: {
    name: "Departures", label: "Departure times", prop: "format",
    options: [
      ["24h", "Use a 24-hour clock"],
      ["relative", "Count down to departure"],
      ["12h", "Use a 12-hour clock"],
    ],
  },
  crossing: {
    name: "Crossing", label: "Crossing details", prop: "show",
    options: [
      ["duration", "Show crossing times"],
      ["arrival", "Show arrival times"],
      ["pier", "List boarding piers"],
    ],
  },
} as const;

const sailings = [
  { route: 1, name: "Gull Island", ship: "Petrel", pier: 2, wait: 8, duration: 35 },
  { route: 2, name: "Silver Bay", ship: "Scout", pier: 4, wait: 22, duration: 20 },
  { route: 3, name: "West Cape", ship: "Zephyr", pier: 1, wait: 45, duration: 55 },
] as const;

const origin = 14 * 60;
function clock(offset: number, twelve = false) {
  const total = origin + offset;
  const hour = Math.floor(total / 60) % 24;
  const minutes = String(total % 60).padStart(2, "0");
  return twelve
    ? `${hour % 12 || 12}:${minutes} ${hour < 12 ? "am" : "pm"}`
    : `${String(hour).padStart(2, "0")}:${minutes}`;
}

function Masthead({ detail }: { detail: typeof specs.header.options[number][0] }) {
  return (
    <>
      <span className="fi-brand">
        <svg viewBox="0 0 43 29" fill="currentColor" aria-hidden="true">
          <path d="M0 13 10 2h13l-9 10H7l-4 4zm13 3L26 2h14L27 16zm-9 3h35l-5 6H14L0 19z"/>
        </svg>
        Soundline
      </span>
      <span className="fi-local">
        <span>Port Alder</span>
        <span key={detail} className="fi-detail">
          <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
            {detail === "clock" && <><circle cx="10" cy="10" r="8" /><path d="M10 5v5l4 2"/></>}
            {detail === "wind" && <path d="M1 7h8a2.5 2.5 0 1 0-2.5-2.5M1 10h15a2.5 2.5 0 1 0-2.5-2.5M3 13h8a2.5 2.5 0 1 1-2.5 2.5" />}
            {detail === "date" && <><rect x="2.5" y="4" width="15" height="13" rx="2"/><path d="M3 8h14M6 2v4m8-4v4"/></>}
          </svg>
          {detail === "clock" ? clock(0) : detail === "wind" ? "NW 12 kt" : "Sat 13 Jun"}
        </span>
      </span>
    </>
  );
}

function Harbor({ view }: { view: typeof specs.harbor.options[number][0] }) {
  const next = sailings[0];
  return (
    <span className="fi-art" data-view={view}>
      <Coast />
      <span className="fi-mapLabels" aria-hidden={view !== "map"}>
        <span>Port Alder</span>
        {sailings.map(({ name }) => <span key={name}>{name}</span>)}
      </span>
      <span className="fi-next" aria-hidden={view !== "next"}>
        <span>Next sailing</span>
        <strong>{next.name}</strong>
        <span>{clock(next.wait)} · Pier {next.pier}</span>
      </span>
    </span>
  );
}

function Column({ heading, value, children }: {
  heading: string; value: string; children: (trip: typeof sailings[number]) => ReactNode;
}) {
  return (
    <>
      <span className="fi-colTitle">{heading}</span>
      {sailings.map(trip => (
        <span className="fi-row" key={trip.route}>
          <span className="fi-change" key={value}>{children(trip)}</span>
        </span>
      ))}
    </>
  );
}

function Destinations({ labels }: { labels: typeof specs.stops.options[number][0] }) {
  return (
    <Column heading="Destination" value={labels}>
      {trip => <>
        <span className="fi-route" data-route={trip.route} data-number={labels === "routes"}>{labels === "routes" && trip.route}</span>
        <span>{trip.name}{labels === "ships" && <span className="fi-ship">MV {trip.ship}</span>}</span>
      </>}
    </Column>
  );
}

function Departures({ format }: { format: typeof specs.departures.options[number][0] }) {
  return (
    <Column heading={format === "relative" ? "Leaves in" : "Departs"} value={format}>
      {trip => format === "relative" ? `${trip.wait} min` : clock(trip.wait, format === "12h")}
    </Column>
  );
}

function Crossing({ show }: { show: typeof specs.crossing.options[number][0] }) {
  return (
    <Column heading={show === "duration" ? "Crossing" : show === "arrival" ? "Arrives" : "Board at"} value={show}>
      {trip => show === "duration" ? `${trip.duration} min` : show === "arrival" ? clock(trip.wait + trip.duration) : `Pier ${trip.pier}`}
    </Column>
  );
}

// Small, deterministic cuts in the ink. Joining them into paths keeps the
// illustration inexpensive to mount, even on a page with several examples.
function cuts(seed: number, count: number, y: number, height: number, length: number) {
  const sample = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  let d = "";
  for (let i = 0; i < count; i++) {
    const x = Math.floor(sample() * 720);
    const top = y + Math.floor(sample() * height);
    const width = Math.ceil(sample() * length);
    d += `M${x} ${top}l${width} -.7 -${Math.ceil(width / 2)} 1.8z`;
  }
  return d;
}

function pines(x: number, end: number, base: (n: number) => number) {
  let d = "";
  for (let i = x; i < end; i += 5) {
    const y = Math.floor(base(i));
    const h = Math.round(14 + 8 * Math.cos(i * 0.5) + 10 * Math.cos(i * 1.1) + 6 * Math.sin(i * 0.2));
    d += `M${i - 7} ${y + 6}l5 -${Math.abs(h) + 9} 2 7 2 -4 5 ${Math.abs(h) + 6}z`;
  }
  return d;
}

const flecks = cuts(9, 800, 0, 300, 3);
const light = cuts(10, 178, 181, 119, 41);
const water = cuts(15, 110, 211, 89, 49);
const forest = pines(-3, 140, x => 115 + x * 0.38) + pines(644, 730, x => 146 - (x - 641) * 0.5);

function Ferry() {
  return (
    <g className="fi-ferry">
      <path fill="#fff4cc" d="M-45 234q63-8 156-2l-29 3 102-1-18 3 69 1-3 15-89 2 48-5H90l26-4H-45zM427 237l56-3 13-4-10 5 31 1-15 3 71 3-81 4-16-2-70 5z"/>
      <path fill="#042f3e" d="m168 219 30-10 43-2 2-26 20-12h114l43 15 13 32 40-2-26 22-13 6H198l-19-5z"/>
      <path fill="#fff6d8" d="M185 199h246l22 18-3 6H185zm38-17h180l18 13H214zm43-19h101l9 15H251z"/>
      <path fill="#ff522c" d="M180 217h289l-7 6H183zm51-38h165l10 5H222zm47-31h23v15h-23z"/>
      <path fill="#042f3e" d="M275 144h28v6h-28zm-28 33 16-21h56v4h-53l-11 17zm59-22v-20h3v20zm-3-18 23-5v11zm28 21 5-12h38l5 14-50 1zm-8 3h61v4h-61zm11 6h8v8h-8zm12 0h8v8h-8zm12 0h8l2 8h-10zm-166 37h15v9h-15zm215 0h16l10 9h-26z"/>
      <path stroke="#042f3e" strokeWidth="7" strokeDasharray="9 4" d="M227 190h173m-187 19h187m-128-38h45"/>
      <path fill="#ff522c" d="M333 143h44v4h-44zM193 236h258l-22 8H208z"/>
      <path fill="none" stroke="#042f3e" strokeWidth="2" d="M351 148v-30m-10 11h20m-16-6h13m-10 7-22 28m28-28 28 29m41 44v-18l14 19m6 11v-14l26-4v17m-22-7 21-4m-284 17v-34l38-5m-38 12 35-5"/>
      <g fill="#fff6d8">
        <circle cx="221" cy="229" r="2"/><circle cx="232" cy="229" r="2"/><circle cx="243" cy="229" r="2"/>
        <circle cx="430" cy="229" r="2"/><circle cx="441" cy="229" r="2"/>
        <path d="M88 241h86l-13-5 23 3 13 4h226q22 0 41-13l-9 10 18-5-6 7 20 1-24 2-12 5H317l44-3H167l-25-3z"/>
      </g>
    </g>
  );
}

function Chart() {
  const islands = "M0 0h118l9 17-11 18 23 16-3 18 30 18-13 13 15 19-17 19-9 22-20 1-7 15 18 8-9 14 14 14-22 6-4 18-29 11-2 28-29 25H0zM218 0l32 21 13-8 17 20 27-9 24 31 25-2 12 34 31-4 21-17 15 7 6-13 31 1 11-13-5-27 21-8 5-13zM720 0H611l6 19-13 4 11 19-12 19-17-2-19 18 24 19-19 15 4 16 21 4 9 23 22 17-1 22 19 14-21 25 13 16 23-10 13 18 46 7zM144 300l10-25 16 8 15-15-9-19 34-7 8-23 27 10 24-19 12 15 18-9 17 18 21-14 20 7 7-19 24 6 8 17 42-5 12 7 4 16 25 3 31 22-14 26z";
  return (
    <g className="fi-chart">
      <path fill="#a2d5d4" d="M0 0h720v300H0z"/>
      <path d={islands} fill="none" stroke="#e1f3eb" strokeWidth="25" strokeLinejoin="round"/>
      <path d={islands} fill="#fdf2d4" stroke="#153c48" strokeWidth="2" strokeLinejoin="round"/>
      <path fill="#fdf2d4" stroke="#153c48" strokeWidth="2" d="m241 80 7-13 10-1 9 8-3 14-14 1zm249 117 20-25 27 8-8 21-27 10zm26-85 8-4 5 5-2 8-10 2z"/>
      <path fill="none" stroke="#679c9f" strokeWidth="1.5" opacity=".58" d="m167-2-2 33 17 20-9 13 27 14-6 21m95-39 47 28m105 2 38-4 15-14 28-30 14-30 16-14M98 302l27-37 20-28 16-10m305-14 18 2 15 16 26 6 36 42-11 21m151-13-34-4-26-14-26 2-17-20 1-28 11-19-9-24-17-7"/>
      <g fill="none" strokeLinecap="round" strokeWidth="6">
        <path d="M143 147C218 109 286 100 377 78" pathLength="1" stroke="var(--fi-red)" />
        <path d="M143 147C270 163 454 128 606 150" pathLength="1" stroke="var(--fi-blue)" />
        <path d="M143 147C228 191 305 183 375 217" pathLength="1" stroke="var(--fi-green)" />
      </g>
      <g fill="#fff8e6" strokeWidth="6">
        <circle cx="377" cy="78" r="9" stroke="var(--fi-red)"/>
        <circle cx="606" cy="150" r="9" stroke="var(--fi-blue)"/>
        <circle cx="375" cy="217" r="9" stroke="var(--fi-green)"/>
        <circle cx="143" cy="147" r="12" stroke="#153c48"/>
      </g>
    </g>
  );
}

function Coast() {
  const ink = useId();
  return (
    <svg className="fi-coast" viewBox="0 0 720 300" width="720" height="300" aria-hidden="true">
      <defs>
        <pattern id={ink} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
          <path stroke="#fff4cb" strokeWidth="2" d="M0 0v6"/>
        </pattern>
      </defs>
      <g className="fi-print">
        <path fill="#ffdfaa" d="M-80-20h940v350H-80z"/>
        <circle className="fi-sun" cx="201" cy="105" r="81" fill="#ff562d" />
        <path fill="#fff2cb" d="M0 46h29l8-6 32-1 11-9 24 1 11 8 12 2 10 6 42 1-13 4H0zm289-17h34l13-8 29 2 8-4 18 2 14 9 46 2-93 3-64-2zm135 43 44-6 27 1 15-12 23-3 21 10 11 1 14 6 31 2-4 3H420z"/>
        <path fill="#eaa072" d="m-20 99 50-37 23 6 24-9 35 18 11-5 55 36 51 9 109-33 42 9 30-17 46 30 17 2 13-2 27 14 23 7 64-34 40-4 52-28 62 21v95H-20z"/>
        <path fill="#78aca9" d="M-50 128 48 73l41 18 38-2 35 28 35 5 52-17 19-15 24-2 13-17 23-2 21-23 43 28 18 3 13 10 12-1 54 28 38 3 37 10 76-42 45-5 66 44v66H-50z"/>
        <path fill="#fff2cb" d="m242 108 34-25 21 1 13-16 17-2 22-20 43 28 18 3 13 10-19-5-11 2-25-11 8 13-31-20-20 22 4-13-43 26 8-12zm176-14 17-8 44 24-23-4-26-13z"/>
        <path fill={`url(#${ink})`} opacity=".55" d="m276 126 80-50 32 16 37 35 42 10-73 7-41-34 5 14-18-8-34 10 13-14z"/>
        <path fill="#348c8e" d="m-20 91 56 3 85 31 53 4 65-10 88 17 76-32 19 3 17 12 31 2 48 21 96-42 106-11v109H-20z"/>
        <path fill="#19566a" d="m-20 93 86 5 69 49 75-15 73 18 70-12 27 6 48-14 82 20 80-12 105-44 56 28v69H-20z"/>
        <path fill="#168598" d="M-50 171h830v160H-50z"/>
        <path fill="#e4d692" d="m33 172 273 4-82 3 81 2-70 3 6 4-89-1 28-4-102-2 42-4H21zm116 22h97l-38 3 7 3-118-1zm5 12 50 2-59 2-30 3-40-1zM33 223h147l-79 4z"/>
        <path d={light} fill="#a3d8cd"/>
        <path d={water} fill="#064d66"/>
        <path fill="#073643" d="M-20 78 3 91l22 14 31 19 54 19 4 13 21 5 9 7 32 5-88 4-47-5-61 3zm465 99 31-5 41-4 17-11 27-2 14-8 36 2 87-48 61-6v90l-139-6-40 3-76-3z"/>
        <path d={forest} fill="#073643"/>
        <path fill="#ffbb76" d="m543 158 25-11 36-9 30 6-54 9-17 7-36 4z"/>
        <g fill="#fff4ce" stroke="#073643" strokeWidth="2.4">
          <path d="m571 146 6-48h18l5 44zm4-51V83h22v12zm-11 57v-17h-16v21zm38-11v-12h23v10z"/>
          <path fill="#ff522c" d="m571 84 15-13 15 13zm1 10h28v7h-28zm-30 41 13-12 17 12zm55-6 11-10h16l10 10z"/>
          <path d="M586 71v-9m-4 22v10m8-10v10m-5 16v8m0 12v15m-33-4v4m59-11v5"/>
        </g>
        <path stroke="#073643" fill="none" strokeWidth="4" strokeLinecap="round" d="M54 57q11-3 20 6 3-8 16-12m342-15q9-2 19 7 4-10 17-13m10 15q8 0 12 6 4-8 14-8m-115 8q6-1 12 5 5-6 11-6"/>
        <path fill="#0b526a" d="M-60 247h115l-25 6 171 2-80 5 43 2L4 273l148 1 132-11 113-2-19-3 154-7-27-3 132-2 123-33v124H-60z"/>
        <path fill="#0d364a" d="m-80 295 183-11-7 4 206-11-66 10 127 4-45 7 118-10 52-11-41-2 90-7 48 1-33 4 100-11-12-5 121-11v83H-80z"/>
        <path fill="#77c2c1" d="m169 273 64-3-12 2 106-4-38 4-115 3zm273-6 162-15-28 7-51 3-23 3zm-47 20 62-4-68 9-50 1zM0 281l111-6-89 8zm549 2 157-12-18 6-98 5-33 3zm54-46 125-18-23 8-39 4z"/>
        <Ferry/>
      </g>
      <Chart/>
      <path d={flecks} fill="#fff7df" opacity=".32"/>
    </svg>
  );
}

// Lines refer to the editable props in the sample Sailings.tsx document.
const targets = [
  { id: "header", ...specs.header, line: 5, element: <Masthead detail="clock" /> },
  { id: "harbor", ...specs.harbor, line: 8, element: <Harbor view="poster" /> },
  { id: "stops", ...specs.stops, line: 12, weight: 44, element: <Destinations labels="names" /> },
  { id: "departures", ...specs.departures, line: 15, weight: 28, element: <Departures format="24h" /> },
  { id: "crossing", ...specs.crossing, line: 18, weight: 28, element: <Crossing show="duration" /> },
] as const satisfies readonly InspectorTarget[];

const soundline = {
  file: "Sailings.tsx", targets, initialTarget: "harbor",
  label: "Ferry timetable code inspector", previewLabel: "Soundline preview",
  suggestionsLabel: "AI suggestions", className: "fi-soundline",
} satisfies InspectorProps;

export default function Example() {
  return <Inspector {...soundline} />;
}

// The review list belongs to the host. A restored property leaves the list.
export function WithResult() {
  const [last, setLast] = useState<InspectorEdit>();
  const changed = last ? targets.filter(t => last.values[t.id] !== t.options[0][0]) : [];
  return (
    <>
      <Inspector {...soundline} onEdit={setLast} />
      <section className="fi-review" aria-label="Pending source changes" aria-live="polite">
        <strong>{changed.length ? `${changed.length} pending ${changed.length === 1 ? "edit" : "edits"} in ${soundline.file}` : "No pending edits"}</strong>
        {last && changed.map(t => (
          <code key={t.id}>Line {t.line} · {t.name}.{t.prop} <del>{t.options[0][0]}</del> <ins>{last.values[t.id]}</ins></code>
        ))}
      </section>
    </>
  );
}
