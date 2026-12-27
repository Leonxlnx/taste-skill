'use client'

import { memo, useId, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent } from 'react'
import './trace.css'

type Agent = 'Kit' | 'Rio'
type Settings = {
  speedKph: number
  bridgeName: string
  allowFerry: '!avoidFerries' | 'avoidFerries'
  showDistance: boolean
}

type Change = {
  [K in keyof Settings]: {
    agent: Agent
    file: string
    line: number
    field: K
    value: Settings[K]
  }
}[keyof Settings]

const base: Settings = {
  speedKph: 12,
  bridgeName: 'Bridge',
  allowFerry: '!avoidFerries',
  showDistance: false,
}

// Each snapshot is derived from its predecessor. Source text is display-only.
const changes = [
  { agent: 'Kit', file: 'ride.ts', line: 8, field: 'speedKph', value: 16 },
  { agent: 'Rio', file: 'labels.ts', line: 5, field: 'bridgeName', value: 'High Bridge' },
  { agent: 'Kit', file: 'route.ts', line: 24, field: 'allowFerry', value: 'avoidFerries' },
  { agent: 'Rio', file: 'Summary.tsx', line: 18, field: 'showDistance', value: true },
] as const satisfies readonly Change[]

function applyChange(previous: Settings, edit: Change): Settings {
  return { ...previous, [edit.field]: edit.value }
}

const builds = changes.reduce<Settings[]>(
  (history, edit) => [...history, applyChange(history[history.length - 1], edit)],
  [base],
)

function route(settings: Settings, avoidFerries: boolean) {
  const allowFerry = settings.allowFerry === '!avoidFerries' ? !avoidFerries : avoidFerries
  const byBike = (km: number) => Math.round(60 * km / settings.speedKph)
  const bridge = {
    name: settings.bridgeName,
    ferry: false,
    minutes: byBike(6.4),
    km: 6.4,
  }
  const boat = {
    name: 'Bay Ferry',
    ferry: true,
    minutes: byBike(2.4) + 6,
    km: 3.8,
  }
  return allowFerry && boat.minutes < bridge.minutes ? boat : bridge
}

// A direct preference test and its converse catch both a reversal and a hardcoded result.
function passes(settings: Settings) {
  return !route(settings, true).ferry && route(settings, false).ferry
}

const head = changes.length
const firstFailure = builds.findIndex(config => !passes(config))
const cause = changes[firstFailure - 1]
const corrected = applyChange(builds[head], {
  ...cause, field: 'allowFerry', value: builds[firstFailure - 1].allowFerry,
})

function source(field: keyof Settings, settings: Settings): string {
  const literal = field === 'allowFerry' ? settings[field] : JSON.stringify(settings[field])
  return field + ': ' + literal + ','
}

export type TraceFix = Readonly<{
  agent: Agent
  firstBrokenEdit: number
  appliedToEdit: number
  file: string
  line: number
  before: string
  after: string
  avoidFerries: boolean
  route: Readonly<{ name: string; ferry: boolean; km: number; minutes: number }>
  checks: Readonly<{ avoidsFerries: boolean; takesFasterFerry: boolean }>
}>

export type TraceProps = {
  /** Called once on explicit acceptance. Nothing is written to a repository. */
  onFix?: (fix: TraceFix) => void
  /** Start at the baseline (0) or an edit in the replay (1–4). */
  initialEdit?: number
  className?: string
}

type IconName = 'back' | 'next' | 'jump' | 'okay' | 'fail' | 'switch' | 'reset' | 'check'
function Icon({ name }: { name: IconName }) {
  const paths = {
    back: 'M15 5l-7 7 7 7',
    next: 'M9 5l7 7-7 7',
    jump: 'M5 5v14m15-7H9m6-6-6 6 6 6',
    okay: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M8 12l3 3 5-6',
    fail: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M9 9l6 6m0-6-6 6',
    switch: 'M4 17h3c6 0 4-10 10-10h3m-4-4 4 4-4 4M4 7h3l2 1m5 8 3 1h3m-4-4 4 4-4 4',
    reset: 'M4 5v6h6M4 11a8 8 0 1 1 2 7',
    check: 'M5 12l5 5 9-10',
  }
  return <svg className="lt-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={paths[name]} />
  </svg>
}

function AgentMark({ agent }: { agent: Agent }) {
  return <svg className="lt-agent" aria-hidden="true" viewBox="0 0 40 40">
    {agent === 'Kit' ? <>
      <path d="M4 11Q4 5 10 5H30Q36 5 36 11V29Q36 35 30 35H10Q4 35 4 29Z" fill="#9cdcfe" />
      <path d="M9 19Q9 15 13 15H27Q31 15 31 19V23Q31 27 27 27H13Q9 27 9 23Z" fill="#102037" />
      <path d="M16 19v4m8-4v4" stroke="#9cdcfe" strokeWidth="3" strokeLinecap="round" />
    </> : <>
      <path d="M20 2C27 2 38 18 38 26Q38 35 29 35H11Q2 35 2 26C2 18 13 2 20 2Z" fill="#b9ccff" />
      <path d="M13 21q2-6 5 0m4 0q2-6 5 0m-10 5q3 3 6 0" fill="none" stroke="#102037" strokeWidth="2.5" strokeLinecap="round" />
    </>}
  </svg>
}

const bridgePath = 'M173 297 232 263 215 234 306 181 329 194 365 132 416 103H691L743 73 792 158 820 142 856 204'
const toBoat = 'M173 297 232 263 272 286 309 265 327 275 357 223 382 237'
const fromBoat = 'M713 224 769 192 796 239 856 204'
const crossing = 'M382 237Q551 198 713 224'
const ferryPath = toBoat + ' ' + fromBoat
const streetPlan = [
  'M-60 431 358 190 400 117 409 22 367-147',
  'M-50 386 283 194 330 113 318 37 442-37',
  'M19 567 157 328 348 218 459 137 506 103',
  'M-42 173 87 247 148 212 203 116 476-42',
  'M-20 312 77 256 193 323 362 225',
  'M-50 78 208 227 295 177 356 72 489-5',
  'M45 540 271 409 337 296 416 250',
  'M130-140 237 45 277 22 404 95',
  'M319 407 257 299 159 242 80 105-15 51',
  'M892-160 742 101 768 146 719 231 679 254',
  'M640-4 767 69 897-6 1100 111',
  'M693 76 788 21 855 60 898 36 1072 136',
  'M645 103 738 103 892 369 1048 459',
  'M688 163 847 71 945 128 1073 55',
  'M666 283 899 149 1045 233',
  'M701 390 871 292 949 337 1086 258',
  'M672 414 874 297 830 221 1035 103',
  'M786 543 970 437 880 281 1065 174',
  'M1097 359 848 215 792 118 938 34 1064-39',
  'M790 311 1013 440 1105 388',
  'M788-174 663 43 705 116 656 144',
  'M366 96 352 72 267 23 72 136',
  'M291 478 164 404 119 430-14 352',
  'M819 621 903 476 1046 558',
  'M819 155 862 130 914 220 1070 310',
  bridgePath, ferryPath,
].join(' ')

// The chart extends above and below the normal desktop crop for narrower containers.
const west = 'M-80-170H442L414-106 452-40 431-28 457 17 445 43 465 78 466 118 453 141 424 158 407 187 384 202 374 219 395 231 384 250 363 238 349 261 328 273 319 289 353 309 342 328 308 308 300 322 328 338 320 352 292 336 273 369 253 380 234 413 196 435 181 462 146 482 121 526 99 539 90 555 47 580 24 620 16 673H-80Z'
const east = 'M1104-170H717L678-103 651-87 627-45 667 25 654 48 632 61 631 117 650 150 678 166 698 201 724 216 710 224 719 240 733 232 744 251 702 275 713 294 756 269 765 285 738 301 746 315 772 300 786 324 785 352 811 397 830 408 844 432 866 445 889 486 918 503 930 524 971 548 993 587 979 611 1010 672H1104Z'

function Trees({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return <g transform={'translate(' + x + ' ' + y + ') rotate(-30)'}>
    <rect width={w} height={h} rx="7" fill="#a2e3bf" />
    <path d={'M0 ' + h/2 + 'H' + w + 'M' + w/2 + ' 0V' + h} stroke="#e8fff3" strokeWidth="3" />
    {Array.from({ length: Math.floor(w * h / 420) }, (_, i) => {
      const px = 6 + ((i + 1) * 23 % (w - 12))
      const py = 6 + ((i + 1) * 47 % (h - 12))
      if (Math.abs(px - w/2) < 6 || Math.abs(py - h/2) < 6) return null
      return <g key={i}>
        <circle cx={px + 1} cy={py + 2.5} r={3 + (i % 3)} fill="#659f98" />
        <circle cx={px} cy={py} r={3 + (i % 3)} fill={i % 2 ? '#6bc69b' : '#7bcea6'} />
      </g>
    })}
  </g>
}

function Sailboat({ x, y, turn, scale = 1 }: { x: number; y: number; turn: number; scale?: number }) {
  return <g transform={'translate(' + x + ' ' + y + ') rotate(' + turn + ') scale(' + scale + ')'}>
    <path d="M-21 0Q-25 12-32 17M21 0Q25 12 32 17" stroke="#92e5ff" fill="none" strokeWidth="1.5" />
    <path d="M-7 10Q-9-5 0-19Q9-5 7 10L0 15Z" fill="#093ca6" transform="translate(2 3)" />
    <path d="M-6 10Q-8-5 0-19Q8-5 6 10L0 14Z" fill="white" />
    <path d="M0-15 4 5-3 5Z" fill="#6693c6" />
    <path d="M-4 10Q-9 24-16 30M4 10Q9 24 16 30" stroke="#93e9ff" fill="none" strokeWidth="1.5" />
  </g>
}

const Harbor = memo(function Harbor({ uid }: { uid: string }) {
  const id = (name: string) => uid + '-' + name
  const url = (name: string) => 'url(#' + id(name) + ')'
  const coast = west + east
  return <>
    <defs>
      <clipPath id={id('land')}><path d={coast} /></clipPath>
      <linearGradient id={id('ocean')} x1="0" x2=".28" y1="0" y2="1">
        <stop stopColor="#358ad9" />
        <stop offset=".62" stopColor="#226fc6" />
        <stop offset="1" stopColor="#1c59af" />
      </linearGradient>
      <pattern id={id('water')} width="167" height="103" patternUnits="userSpaceOnUse" patternTransform="rotate(-12)">
        <path d="M5 8h13m50 0h3m12 54h24m5 0h3M20 88h13m84-51h13m0 43h8M50 38h10m3 0h4"
          stroke="#c6f4ff" strokeOpacity=".36" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M20 58h30m25-34h7m31-4h39m-6 28h9M95 92h14" stroke="#0348c7" strokeOpacity=".48" />
      </pattern>
      <pattern id={id('streets')} width="153" height="111" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)">
        <path fill="#dbe9f5" d="M0 0H153V111H0Z" />
        <path stroke="#f8fcff" strokeWidth="4" fill="none" d="M0 2H153M2 0V111M0 58H153M89 0V111M44 0V58M131 58V111" />
        <path fill="#c2d6e8" fillRule="evenodd" d="M9 10H38V27H9ZM9 34H38V51H22V44H9ZM52 11H84V51H52ZM59 19V41H76V19ZM97 10H121V29H97ZM126 10H147V29H126ZM97 36H147V51H137V46H97ZM9 67H29V83H9ZM34 67H81V77H51V82H34ZM9 88H52V105H9ZM58 83H82V105H70V97H58ZM97 66H124V104H97ZM103 73V95H117V73ZM137 66H147V105H137Z" />
        <path stroke="#eaf4fb" strokeWidth="1.4" d="M65 11V19M105 10V29M18 10V27M19 88V105M71 67V77M81 93H70M137 10V29" />
      </pattern>
      <pattern id={id('industrial')} width="140" height="90" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
        <rect width="140" height="90" fill="#dbe9f5" />
        <path stroke="#f9fdff" strokeWidth="5" fill="none" d="M0 3H140M3 0V90M0 62H140M53 0V62M102 62V90" />
        <path fill="#bed4e8" d="M12 12H46V26H12ZM12 32H41V56H12ZM62 12H136V31H62ZM62 38H136V56H62ZM10 69H97V84H10ZM111 69H136V84H111Z" />
        <path stroke="#e4eef8" strokeWidth="2" d="M83 12V31M107 12V31M25 69V84M41 69V84M57 69V84M73 69V84" />
      </pattern>
      <path id={id('sound')} d="M344 400Q534 304 729 368" />
    </defs>
    <rect x="-20" y="-150" width="1064" height="830" fill={url('ocean')} />
    <rect x="-20" y="-150" width="1064" height="830" fill={url('water')} />
    <path d={coast} fill="none" stroke="#7eeaff" strokeWidth="56" opacity=".14" strokeLinejoin="round" />
    <path d={coast} fill="none" stroke="#8fedff" strokeWidth="24" opacity=".38" strokeLinejoin="round" />
    <path d={coast} fill="none" stroke="#fafcff" strokeWidth="5" strokeLinejoin="round" />
    <g clipPath={url('land')}>
      <rect x="-20" y="-150" width="1064" height="830" fill={url('streets')} />
      <path d="M-20 369 215 234 306 181 329 194 365 132 486 158V650H-20ZM666 397 914 220 1070 310V650H666Z"
        fill={url('industrial')} />
      <g fill="#a2e3bf">
        <path d="M179 463 269 307 190 261 107 309 124 337 56 376 77 412 152 369 173 405 141 461Z" />
        <path d="M720-20 660 14 689 65 749 30ZM850 304 943 250 980 314 887 368Z" />
        <path d="M355 75 419 38 448 88 380 127Z" />
      </g>
      <Trees x={266} y={107} w={90} h={51} />
      <Trees x={62} y={330} w={105} h={75} />
      <Trees x={857} y={306} w={92} h={65} />
      <Trees x={821} y={91} w={95} h={49} />
      <Trees x={929} y={155} w={56} h={59} />
      <Trees x={661} y={15} w={84} h={42} />
      <Trees x={36} y={66} w={89} h={50} />
      <Trees x={335} y={-37} w={90} h={60} />
      <Trees x={119} y={409} w={76} h={42} />
      <path d="M-10 249 140 162Q162 151 174 129L208 69 296 18 372-117M800-148 832-86 811-51 877 63 976 120 1034 88"
        fill="none" stroke="#84c9fb" strokeWidth="13" />
      <g strokeLinejoin="round" strokeLinecap="round" fill="none">
        <path d={streetPlan} stroke="#afc7dc" strokeWidth="11" />
        <path d={streetPlan} stroke="#fff" strokeWidth="8" />
        <path d="M-25 34 170 148Q191 158 218 143L482-10M871-130 799-5Q788 13 801 36L948 290 1076 364" stroke="#fdfefe" strokeWidth="11" />
        <path d="M-25 34 170 148Q191 158 218 143L482-10M871-130 799-5Q788 13 801 36L948 290 1076 364" stroke="#94b0cb" strokeWidth="3" />
        <path d="M-25 34 170 148Q191 158 218 143L482-10M871-130 799-5Q788 13 801 36L948 290 1076 364" stroke="#fff" strokeWidth="1.7" strokeDasharray="5 6" />
      </g>
      <path d={coast} fill="none" stroke="#f7fcff" strokeWidth="7" strokeLinejoin="round" />
      <g fill="#365378" className="lt-neighborhood">
        <text transform="translate(52 232) rotate(-30)">West End</text>
        <text transform="translate(67 408) rotate(-30)">Orchard</text>
        <text transform="translate(855 104) rotate(-30)">Salt Hill</text>
        <text transform="translate(828 397) rotate(-30)">East Bank</text>
        <text x="298" y="12">Bramble</text>
        <text x="877" y="2">The Rise</text>
      </g>
      <g fill="#506d8b" className="lt-street">
        <text transform="translate(861 281) rotate(-30)">Corniche</text>
        <text transform="translate(914 152) rotate(30)">Anchor St</text>
        <text transform="translate(253 155) rotate(-30)">Ropewalk</text>
        <text transform="translate(213 410) rotate(-60)">West Pier</text>
        <text transform="translate(682 78) rotate(-30)">Harbor Rd</text>
      </g>
    </g>
    <g className="lt-sound">
      <text><textPath href={'#' + id('sound')} startOffset="50%" textAnchor="middle">Port Azure</textPath></text>
    </g>
    <g aria-hidden="true">
      <path d="M455 118H640" stroke="#15449e" strokeWidth="19" opacity=".55" />
      <path d="M458 103H640" stroke="#5d7ca4" strokeWidth="28" />
      <path d="M458 103H640" stroke="#d4e5f7" strokeWidth="24" />
      <path d="M458 103H640" stroke="#fff" strokeWidth="15" />
      {[483, 551, 619].map(x => <g key={x}>
        <rect x={x - 6} y="86" width="12" height="39" rx="3" fill="#29497c" />
        <rect x={x - 6} y="81" width="12" height="39" rx="3" fill="#fff" />
        <rect x={x - 3} y="84" width="6" height="33" rx="1" fill="#9cbbdc" />
      </g>)}
      <path d="M460 87H638M460 119H638" stroke="#fff" strokeWidth="2" />
      <path d="M384 238Q551 198 711 225" stroke="#deffff" strokeWidth="3.5"
        strokeDasharray="2 10" strokeLinecap="round" fill="none" />
      {[0, 1, 2, 3].map(i => <g key={i} transform={'translate(' + (302 + i * 11) + ' ' + (345 + i * 6.4) + ') rotate(30)'}>
        <rect x="-3" y="0" width="6" height="32" fill="#1751b3" />
        <rect x="-4" y="-2" width="6" height="32" fill="#effbff" />
      </g>)}
      <Sailboat x={509} y={-25} turn={141} scale={.8} />
      <Sailboat x={476} y={280} turn={28} scale={.72} />
      <Sailboat x={664} y={397} turn={-25} scale={.88} />
      <Sailboat x={389} y={406} turn={27} scale={.7} />
      <Sailboat x={594} y={506} turn={135} />
      <Sailboat x={312} y={487} turn={60} scale={.74} />
    </g>
  </>
})

function Track({ boat }: { boat: boolean }) {
  return <g className={boat ? 'lt-track lt-by-ferry' : 'lt-track lt-by-bridge'}
    fill="none" strokeLinecap="round" strokeLinejoin="round">
    <g className="lt-route-ink">
      <path d={boat ? ferryPath : bridgePath} stroke="#fff" strokeWidth="17" pathLength="1" />
      <path d={boat ? ferryPath : bridgePath} stroke="var(--lt-blue)" strokeWidth="10" pathLength="1" />
    </g>
    {boat && <g>
      <path d={crossing} stroke="#fff" strokeWidth="13" />
      <path d={crossing} stroke="#0c448e" strokeWidth="7" strokeDasharray="9 12" />
      {[ [382, 237], [713, 224] ].map(([x, y]) =>
        <circle key={x} cx={x} cy={y} r="8.5" fill="#fff" stroke="#0c448e" strokeWidth="4.5" />)}
    </g>}
    <g fill="#fff">
      {boat
        ? <path d="M0-4 9 0 0 4 2 0Z" transform="translate(293 274) rotate(-30)" />
        : <>
          <path d="M0-4 9 0 0 4 2 0Z" transform="translate(255 211) rotate(-30)" />
          <path d="M506 99 515 103 506 107 508 103ZM574 99 583 103 574 107 576 103Z"/>
          <path d="M0-4 9 0 0 4 2 0Z" transform="translate(766 112) rotate(60)" />
        </>}
    </g>
  </g>
}

function Boat() {
  return <g className="lt-ship">
    <g transform="rotate(-1)">
      <g fill="none" stroke="#adf5ff" strokeLinecap="round" className="lt-wake">
        <path d="M-20-10Q-34-12-52-19M-20 10Q-34 12-52 19" strokeWidth="2.5" />
        <path d="M-31-6-68-10M-36 6-62 9" strokeWidth="2" />
      </g>
      <path d="M-30-13H9Q25-13 34 0 25 13 9 13H-30L-34 0Z" fill="#083f9b" transform="translate(2 5)" />
      <path d="M-30-13H9Q25-13 34 0 25 13 9 13H-30L-34 0Z" fill="#faffff" stroke="#132b46" strokeWidth="2.5" />
      <rect x="-26" y="-8" width="41" height="16" rx="4" fill="#153969" />
      <path d="M-17-7V7M-9-7V7M-1-7V7M7-7V7" stroke="#f8fbff" strokeWidth="2" />
      <rect x="-18" y="-4.5" width="28" height="9" rx="2.5" fill="white" />
      <path d="M17-8Q21 0 17 8M23-6Q26 0 23 6" fill="none" stroke="#183451" strokeWidth="2.5" />
      <path d="M-11 0H3" stroke="#459ef9" strokeWidth="4" strokeLinecap="round" />
    </g>
  </g>
}

function at(x: number, y: number): CSSProperties {
  return { left: x / 10.24 + '%', top: (y + 120) / 7.52 + '%' }
}

function Bike() {
  return <svg viewBox="0 0 42 27" aria-hidden="true" fill="none" stroke="currentColor"
    strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="lt-bike">
    <circle cx="9" cy="17" r="7" />
    <circle cx="33" cy="17" r="7" />
    <path d="M9 17l7-10 5 10H9m12 0 8-11H16m17 11L27 2h5M14 4h5" />
  </svg>
}

function RideMap({ settings, avoid, onAvoid }: {
  settings: Settings
  avoid: boolean
  onAvoid: (value: boolean) => void
}) {
  const uid = useId().replace(/:/g, '')
  const trip = route(settings, avoid)
  return <div className="lt-planner" data-ferry={trip.ferry}>
    <div className="lt-card">
      <div className="lt-summary">
        <div className="lt-duration">
          <Bike />
          <span>{trip.minutes} min</span>
        </div>
        <div className="lt-via">via {trip.name}
          {settings.showDistance && <span> · {trip.km.toFixed(1)} km</span>}
        </div>
      </div>
      <button type="button" className="lt-switch" role="switch" aria-checked={avoid}
        onClick={() => onAvoid(!avoid)}>
        Avoid ferries
        <span aria-hidden="true"><i /></span>
      </button>
    </div>
    <div className="lt-chart" role="img"
      aria-label={'Market to Lido via ' + trip.name + (trip.ferry ? ', including a ferry crossing' : ', by bike the whole way')}>
      <div className="lt-sheet" aria-hidden="true">
        <svg className="lt-svg" viewBox="0 -120 1024 752" xmlns="http://www.w3.org/2000/svg">
          <Harbor uid={uid} />
          <Track boat={false} />
          <Track boat />
          <Boat />
        </svg>
        <div className="lt-place lt-market" style={at(173, 297)}>
          <span className="lt-origin" />
          <span className="lt-tag">Market</span>
        </div>
        <div className="lt-place lt-lido" style={at(856, 204)}>
          <svg width="35" height="43" viewBox="0 0 36 43" className="lt-pin">
            <path d="M18 42C16 39 1 25 1 18a17 17 0 1 1 34 0c0 7-15 21-17 24Z" fill="#102337" stroke="#fff" strokeWidth="2" />
            <path d="M11 10h14v14H11Z" fill="#fff" />
            <path d="M11 10h7v7h-7Zm7 7h7v7h-7Z" fill="#102337" />
          </svg>
          <span className="lt-tag">Lido</span>
        </div>
        <span className="lt-bridge-label" style={at(549, 103)}>{settings.bridgeName}</span>
        <span className="lt-boat-label" style={at(550, 216)}>Bay Ferry</span>
      </div>
    </div>
  </div>
}

function DiffLine({ sign, line, mark }: { sign?: '+' | '−'; line: string; mark?: boolean }) {
  const atBang = mark ? line.indexOf('!') : -1
  return <div className="lt-code" data-sign={sign}>
    {sign && <span className="lt-sign" aria-hidden="true">{sign}</span>}
    <span className="lt-sr">{sign === '+' ? 'Added ' : sign ? 'Removed ' : ''}</span>
    <code>{atBang < 0 ? line : <>
      {line.slice(0, atBang)}<mark>!</mark>{line.slice(atBang + 1)}
    </>}</code>
  </div>
}

type Decision = 'untried' | 'preview' | 'kept'
const fixIndex = head + 1

export function Trace({ onFix, initialEdit = head, className }: TraceProps) {
  const [index, setIndex] = useState<number>(() =>
    Number.isFinite(initialEdit) ? Math.min(head, Math.max(0, Math.round(initialEdit))) : head,
  )
  const [decision, setDecision] = useState<Decision>('untried')
  const [avoid, setAvoid] = useState(true)
  const sent = useRef(false)
  const slider = useRef<HTMLInputElement>(null)
  const primary = useRef<HTMLButtonElement>(null)
  const titleId = useId()
  const statusId = useId()
  const reviewing = index === fixIndex
  const kept = decision === 'kept'
  const first = index === firstFailure
  const selected = index === 0 ? null : reviewing ? cause : changes[index - 1]
  const last = decision === 'untried' ? head : fixIndex
  const settings = reviewing ? corrected : builds[index]
  const previous = reviewing ? builds[head] : builds[index - 1]
  const trip = route(settings, avoid)
  const passed = passes(settings)
  const expected = avoid ? settings.bridgeName : 'Bay Ferry'
  const title = reviewing
    ? kept ? 'Fix kept on edit ' + head : 'Fix preview on edit ' + head
    : first ? cause.agent + ' reversed the switch' : 'Which edit broke the route?'
  const status = (passed ? 'Passed' : 'Failed') + ' · Expected ' + expected
  const description = reviewing
    ? kept ? 'Accepted fix' : 'Proposed fix'
    : selected ? 'Edit ' + index + ' of ' + head + ' by ' + selected.agent : 'Before edits'
  const choices = [
    'Start', ...changes.map(edit => edit.agent),
    ...(last === fixIndex ? ['Fix'] : []),
  ]

  function move(to: number) {
    setIndex(Math.max(0, Math.min(last, to)))
  }

  function showFix() {
    if (decision === 'untried') setDecision('preview')
    setIndex(fixIndex)
  }

  function cancel() {
    setDecision('untried')
    setIndex(firstFailure)
    primary.current?.focus({ preventScroll: true })
  }

  function keep() {
    if (sent.current || decision !== 'preview' || !reviewing || !passed) return
    sent.current = true
    setDecision('kept')
    onFix?.({
      agent: cause.agent,
      firstBrokenEdit: firstFailure,
      appliedToEdit: head,
      file: cause.file,
      line: cause.line,
      before: source(cause.field, builds[head]),
      after: source(cause.field, corrected),
      avoidFerries: avoid,
      route: trip,
      checks: {
        avoidsFerries: !route(corrected, true).ferry,
        takesFasterFerry: route(corrected, false).ferry,
      },
    })
  }

  function keyMove(event: KeyboardEvent<HTMLInputElement>) {
    if (event.altKey || event.metaKey || event.ctrlKey) return
    const to = ({
      Home: 0, End: last, ArrowLeft: index - 1, ArrowDown: index - 1,
      ArrowRight: index + 1, ArrowUp: index + 1,
    } as Record<string, number>)[event.key]
    if (typeof to === 'number') {
      event.preventDefault()
      move(to)
    }
  }

  function mainAction() {
    if (reviewing) {
      if (kept) {
        move(head)
        slider.current?.focus({ preventScroll: true })
      } else keep()
    } else if (first || decision !== 'untried') showFix()
    else move(firstFailure)
  }

  const action = reviewing
    ? kept ? 'Review original' : 'Keep fix'
    : decision !== 'untried' ? kept ? 'View kept fix' : 'View preview'
      : first ? 'Try restoring !' : 'Find first failure'
  const actionIcon = reviewing ? kept ? 'reset' : 'check'
    : first || decision !== 'untried' ? 'next' : 'jump'

  return <section className={['lt-trace', className].filter(Boolean).join(' ')}
    aria-labelledby={titleId} data-state={decision} dir="ltr">
    <RideMap settings={settings} avoid={avoid} onAvoid={setAvoid} />
    <div className="lt-deck">
      <div className="lt-heading">
        <h2 id={titleId}>{title}</h2>
        <div className="lt-verdict" data-pass={passed} id={statusId}>
          <Icon name={passed ? 'okay' : 'fail'} />
          <span>{passed ? 'Passed' : 'Failed'}</span>
          <span className="lt-expected">Expected {expected}</span>
        </div>
      </div>
      <div className="lt-rail" role="group" aria-label="Change history">
        <button className="lt-step" type="button" aria-label="Previous edit"
          aria-disabled={index === 0} onClick={() => move(index - 1)}>
          <Icon name="back" />
        </button>
        <div className="lt-scale">
          <div className="lt-trackbar" aria-hidden="true">
            <span className="lt-progress" style={{ width: (100 * index / last) + '%' }} />
            {choices.map((label, i) => <span className="lt-tick" key={i}
              data-current={i === index} data-past={i < index} style={{ left: (100 * i / last) + '%' }}>
              <span className="lt-node" />
              <span className="lt-tick-name">{i > 0 && i <= head && <b>{i} </b>}{label}</span>
            </span>)}
            <span className="lt-thumb" style={{ left: (100 * index / last) + '%' }}>
              <i /><i />
            </span>
          </div>
          <input type="range" min={0} max={last} step={1} value={index} ref={slider}
            onChange={event => move(event.currentTarget.valueAsNumber)} onKeyDown={keyMove}
            aria-label="Scrub edits" aria-valuetext={description} aria-describedby={statusId} />
        </div>
        <button className="lt-step" type="button" aria-label="Next edit"
          aria-disabled={index === last} onClick={() => move(index + 1)}>
          <Icon name="next" />
        </button>
      </div>
      <div className="lt-review">
        <div className="lt-author">
          {selected && !reviewing ? <AgentMark agent={selected.agent} /> :
            <span className="lt-symbol"><Icon name={reviewing ? 'check' : 'switch'} /></span>}
          <div>
            <strong>{reviewing ? kept ? 'Fix kept' : 'Preview' : selected?.agent ?? 'Start'}</strong>
            <div className="lt-position">{reviewing ? 'Latest build' : first ? 'First failure' : index ? 'Edit ' + index + ' of ' + head : 'Baseline'}</div>
          </div>
        </div>
        <div className="lt-diff">
          <div className="lt-file">{selected ? selected.file + ':' + selected.line : 'ride.ts'}</div>
          {selected ? <>
            <DiffLine sign="−" line={source(selected.field, previous)} mark={first || reviewing} />
            <DiffLine sign="+" line={source(selected.field, settings)} mark={first || reviewing} />
          </> : <>
            <DiffLine line={source('speedKph', settings)} />
            <DiffLine line={source('allowFerry', settings)} />
          </>}
        </div>
        <div className="lt-actions">
          {reviewing && !kept && <button className="lt-cancel" type="button" onClick={cancel}>Cancel</button>}
          <button type="button" className="lt-primary" ref={primary} onClick={mainAction}>
            {action}<Icon name={actionIcon} />
          </button>
        </div>
      </div>
      <p className="lt-sr" role="status" aria-atomic="true">
        {description}. {title}. {status}. {trip.minutes} min via {trip.name}.
      </p>
    </div>
  </section>
}

export default Trace
