'use client';

import { useId } from 'react';
import { Cascade, type CascadeContext, type CascadeLayer } from './Cascade';

interface FestivalDay {
  id: string;
  label: string;
  weekday: string;
  day: number;
  lineup: readonly (readonly [string, string])[];
}

const days: readonly FestivalDay[] = [
  { id: 'thu', label: 'Thu 17', weekday: 'Thu', day: 17,
    lineup: [['18:00', 'Pale Lake'], ['19:30', 'June Vale'], ['21:00', 'Meridian']] },
  { id: 'fri', label: 'Fri 18', weekday: 'Fri', day: 18,
    lineup: [['18:30', 'Elin Park'], ['20:00', 'Kite Room'], ['21:30', 'Mono Club']] },
  { id: 'sat', label: 'Sat 19', weekday: 'Sat', day: 19,
    lineup: [['17:30', 'Mira Sol'], ['19:00', 'Glass Trio'], ['20:30', 'North Loop']] },
  { id: 'sun', label: 'Sun 20', weekday: 'Sun', day: 20,
    lineup: [['16:00', 'Onda'], ['17:30', 'Noa Fields'], ['19:00', 'Echo Vale']] },
];

function Venue() {
  return (
    <div className="loopfest__venue">
      <svg viewBox="0 0 42 32" fill="none" stroke="currentColor" strokeWidth="4.6" aria-hidden="true">
        <path d="M3 30v-9a18 18 0 0 1 36 0v9M10 30v-9a11 11 0 0 1 22 0v9M17 30v-9a4 4 0 0 1 8 0v9" />
      </svg>
      Arc Hall
      <span className="loopfest__location">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" aria-hidden="true">
          <path d="M20 10c0 5.2-8 12-8 12S4 15.2 4 10a8 8 0 0 1 16 0Z" />
          <circle cx="12" cy="10" r="2.8" />
        </svg>
        Leeds, UK
      </span>
    </div>
  );
}

// Each pair of faces shares a curved ridge. The inner and outer contours
// twist at different rates, like a pleated sheet turned through itself.
const pleats = 38;
const step = (Math.PI * 2) / pleats;
const fixed = (value: number) => Number(value.toFixed(2));
function foldPoint(turn: number, u: number, high: boolean) {
  const angle = turn + 1.12 * (u - .5) + .18 * Math.sin(Math.PI * u);
  const inner = 44 + 9 * Math.sin(2 * angle - .9) - (high ? 5 : 0);
  const outer = 151 + 20 * Math.sin(3 * angle + .2) + 13 * Math.cos(2 * angle + .7) - (high ? 0 : 17);
  const radius = inner + (outer - inner) * u;
  const x = 393 + radius * Math.cos(angle) - 13 * (1 - u);
  const y = 124 + radius * Math.sin(angle) * .94 + 21 * Math.cos(2 * angle + .35) * u;
  return [fixed(x), fixed(y)] as const;
}

function curve(turn: number, high: boolean) {
  return Array.from({ length: 19 }, (_, j) => foldPoint(turn, j / 18, high).join(','));
}

const folds = Array.from({ length: pleats }, (_, i) => {
  const a = i * step;
  const ridge = curve(a + step / 2, true);
  const first = curve(a, false);
  const last = curve(a + step, false);
  const back = ridge.slice().reverse().join('L');
  const [x1, y1] = foldPoint(a, 0, true);
  const [x2, y2] = foldPoint(a + step / 2, 1, true);
  const light = (1 + Math.cos(a * 2 + .75)) * .5;
  return {
    x1, y1, x2, y2, light,
    face: 'M' + first.join('L') + 'L' + back + 'Z',
    shade: 'M' + last.join('L') + 'L' + back + 'Z',
    edge: 'M' + ridge.join('L'),
  };
});

function Poster() {
  const prefix = 'loopfest-' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
  return (
    <div className="loopfest__poster">
      <svg viewBox="0 0 512 248" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          {folds.map(({ x1, y1, x2, y2, light }, i) => (
            <linearGradient key={i} id={prefix + i} gradientUnits="userSpaceOnUse" x1={x1} y1={y1} x2={x2} y2={y2}>
              <stop stopColor="#0d2943" />
              <stop offset=".18" stopColor="#2b824c" />
              <stop offset={.42 - .13 * light} stopColor="#82e643" />
              <stop offset={.74 - .22 * light} stopColor="#edff70" />
              <stop offset=".92" stopColor="#bbfc36" />
              <stop offset="1" stopColor="#e9ff89" />
            </linearGradient>
          ))}
        </defs>
        {folds.map(({ face, shade, edge, light }, i) => (
          <g key={i} fill={'url(#' + prefix + i + ')'}>
            <path d={face} />
            <path d={shade} />
            <path d={shade} fill="#002b41" opacity={.35 + light * .38} />
            <path d={edge} stroke="#f4ff99" fill="none" strokeOpacity=".8" strokeWidth=".66" />
          </g>
        ))}
      </svg>
      <h3>Loop<br />Fest</h3>
    </div>
  );
}

function DayPicker({ choice, choices, choose }: CascadeContext<FestivalDay>) {
  return (
    <div className="loopfest__days" role="group" aria-label="Festival day" data-cascade-options="">
      <div className="loopfest__month">June<span>2027</span></div>
      {choices.map(option => (
        <button type="button" className="loopfest__day" key={option.id}
          aria-pressed={option.id === choice.id}
          aria-label={option.label + ' June 2027'} onClick={() => choose(option.id)}>
          <span>{option.weekday}</span>{option.day}
        </button>
      ))}
    </div>
  );
}

function Lineup({ day }: { day: FestivalDay }) {
  return (
    <ol className="loopfest__lineup" aria-label={'Lineup for ' + day.label + ' June'} aria-live="polite" aria-atomic="true">
      {day.lineup.map(([time, artist]) => (
        <li key={artist}><time dateTime={time}>{time}</time><strong>{artist}</strong></li>
      ))}
    </ol>
  );
}

const layers: readonly CascadeLayer<FestivalDay>[] = [
  { id: 'venue', name: 'Venue', render: () => <Venue /> },
  { id: 'poster', name: 'Poster', render: () => <Poster /> },
  { id: 'days', name: 'DayPicker', select: choice => choice.id, render: context => <DayPicker {...context} /> },
  { id: 'lineup', name: 'Lineup', select: choice => choice, render: ({ choice }) => <Lineup day={choice} /> },
];

export default function Example() {
  return (
    <Cascade
      className="cascade--demo"
      choices={days}
      layers={layers}
      initialEdit={['fri', 'sat']}
      appLabel="Loop Fest programme"
      instruction="Pick a festival day to simulate a React update."
    />
  );
}
