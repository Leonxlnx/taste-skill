'use client';

import { memo, useEffect, useId, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import './sunroom.css';

export type ReadingChoice = {
  /** Minutes from midnight in local solar time. */
  minutes: number;
  time: string;
  /** Horizontal reach in metres, measured from the inside edge of the sill. */
  overhang: number;
};

export type SunroomProps = { onChoose?: (choice: ReadingChoice) => void };

// The drawing is a vertical section. One drawing unit is one centimetre.
// Y increases down the page. The equatorial window faces west at the equinox.
const PANE = 530;
const HEAD = 112;
const SILL = 317;
const FLOOR = 420;
const WALL = 1170;
const LEFT = 710;
const RIGHT = 900;
const SEAT = 374;
const ORBIT = 332;
const FIRST = 13 * 60;
const LAST = 17 * 60;
const STEP = 5;
const REACHES = [0.6, 1.2, 1.8];
const RAD = Math.PI / 180;

function timeText(minutes: number) {
  return `${Math.floor(minutes / 60) - 12}:${String(minutes % 60).padStart(2, '0')} pm`;
}

function sunPosition(minutes: number) {
  const elevation = (18 * 60 - minutes) / 4;
  return {
    elevation,
    x: PANE - ORBIT * Math.cos(elevation * RAD),
    y: SILL - ORBIT * Math.sin(elevation * RAD),
  };
}

function project(minutes: number, overhang: number) {
  const sun = sunPosition(minutes);
  const slope = Math.tan(sun.elevation * RAD);
  const edge = PANE - overhang * 100;
  const upper = (x: number) => HEAD + (x - edge) * slope;
  const lower = (x: number) => SILL + (x - PANE) * slope;
  const enters = upper(PANE) < SILL;
  // Intersect both limiting rays with the actual horizontal sitting surface.
  const from = Math.max(LEFT, PANE + (SEAT - SILL) / slope);
  const to = Math.min(RIGHT, edge + (SEAT - HEAD) / slope);
  const lit = enters ? Math.max(0, to - from) : 0;
  const width = RIGHT - LEFT;
  // A sliver of direct light must never round to "full shade".
  const percent = lit === 0 ? 0 : lit === width ? 100 :
    Math.min(99, Math.max(1, Math.round(100 * lit / width)));
  const status = percent === 0 ? 'Bench in full shade' :
    percent === 100 ? 'Whole bench in sun' : `${percent}% of the bench in sun`;
  return { sun, edge, slope, upper, lower, enters, from, to, lit, status };
}

type Light = ReturnType<typeof project>;
type Drawing = { uid: string };

// Deterministic engraving marks keep the print still while the light moves.
function grain(seed: number) {
  let state = seed;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function repeat(n: number, element: (index: number) => string) {
  return Array.from({ length: n }, (_, index) => element(index)).join(' ');
}

const Materials = memo(function Materials({ uid }: Drawing) {
  const noise = grain(419);
  return (
    <defs>
      <linearGradient id={uid + 'sky'} x2="0" y2="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(0 -50) scale(1 350)">
        <stop stopColor="#e0eef2" />
        <stop offset=".65" stopColor="#c2dfeb" />
        <stop offset="1" stopColor="#e2ece8" />
      </linearGradient>
      <linearGradient id={uid + 'water'} x2="0" y2="1">
        <stop stopColor="#bcd8dc" />
        <stop offset="1" stopColor="#74a8b7" />
      </linearGradient>
      <linearGradient id={uid + 'air'} x2="0" y2="1">
        <stop stopColor="#c0cfd2" />
        <stop offset="1" stopColor="#9eb6c4" />
      </linearGradient>
      <linearGradient id={uid + 'light'} gradientUnits="userSpaceOnUse" x1="530" x2="1170" y1="225" y2="390">
        <stop stopColor="#fff4be" stopOpacity=".95" />
        <stop offset=".52" stopColor="#ffcf8e" stopOpacity=".88" />
        <stop offset="1" stopColor="#f69256" stopOpacity=".66" />
      </linearGradient>
      <linearGradient id={uid + 'approach'} gradientUnits="userSpaceOnUse" x1="203" x2="530" y1="20" y2="220">
        <stop stopColor="#fff6c1" stopOpacity="0" />
        <stop offset="1" stopColor="#fff2b0" stopOpacity=".78" />
      </linearGradient>
      <pattern id={uid + 'cut'} width="6" height="6" patternUnits="userSpaceOnUse">
        <rect width="6" height="6" fill="#192f39" />
        <path d="M-1 1L1-1M-1 7L7-1M5 7L7 5" stroke="#68828a" strokeWidth=".8" />
      </pattern>
      <pattern id={uid + 'board'} width="22" height="73" patternUnits="userSpaceOnUse">
        <rect width="22" height="73" fill="#d2a27c" />
        <path d="M.6 0V73M18 0V73M3 0V73M6 4Q10 22 6 50L7 70M13 0Q16 16 13 32T13 73" fill="none" stroke="#583f37" strokeWidth=".75" />
        <path d="M4.6 0V73M19.5 0V73" stroke="#f4cf9b" />
      </pattern>
      <pattern id={uid + 'batt'} width="30" height="22" patternUnits="userSpaceOnUse" x="0" y="58">
        <rect width="30" height="22" fill="#edcfac" />
        <path d="M0 22L10 1L20 21L30 0M-5 11Q0-8 5 11T15 11T25 11T35 11" fill="none" stroke="#765c53" strokeWidth=".7" />
      </pattern>
      <pattern id={uid + 'slats'} width="10" height="38" patternUnits="userSpaceOnUse">
        <rect width="10" height="38" fill="#965a40" />
        <path d="M1 0V38" stroke="#402e2c" strokeWidth="2" />
        <path d="M3 0V38M7 6V23" stroke="#e0a073" />
      </pattern>
      <pattern id={uid + 'sand'} width="160" height="97" patternUnits="userSpaceOnUse">
        <rect width="160" height="97" fill="#829ba1" />
        <path d={repeat(90, () => `M${Math.round(noise() * 160)} ${Math.round(noise() * 97)}l${Math.round(1 + 4 * noise())} -1`)} stroke="#4d7178" strokeWidth=".9" />
        <path d="M2 32l14-6 7 3-4 3-12 2Zm63 29 6-7 12-1 14 6-19 6-10-1Zm77-42 5-2 4 3-7 2Z" fill="#c0c7bf" stroke="#3d5a62" strokeWidth=".8" />
        <path d={repeat(25, () => `M${Math.round(noise() * 160)} ${Math.round(noise() * 97)}l4 -1m-2 3 2 -1`)} stroke="#e2e0cd" />
      </pattern>
      <pattern id={uid + 'piles'} width="9" height="9" patternUnits="userSpaceOnUse">
        <rect width="9" height="9" fill="#b9c9c7" />
        <path d="M0 2H9M0 7H9M2 2l-1 5M6 2l3 5M4 3V5" fill="none" stroke="#48606a" strokeWidth=".7" />
      </pattern>
      <pattern id={uid + 'etch'} width="7" height="7" patternUnits="userSpaceOnUse">
        <path d="M-1 1L1-1M-1 8L8-1M6 8L8 6" stroke="#375568" strokeWidth=".8" fill="none" />
      </pattern>
      <pattern id={uid + 'print'} width="173" height="131" patternUnits="userSpaceOnUse">
        <path d={repeat(170, () => `M${Math.round(noise() * 173)} ${Math.round(noise() * 131)}h${(noise() * 2).toFixed(1)}`)} stroke="#192f39" strokeWidth=".72" opacity=".14" />
      </pattern>
    </defs>
  );
});

// Flat sprays of pine needles. Each one follows its own bent branch.
function pineSpray(width: number, height: number, seed: number) {
  const noise = grain(seed);
  const n = Math.round(width * 1.5);
  let contour = '';
  let needles = '';
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const span = Math.sin(t * Math.PI) ** 0.62;
    const x = Math.round(width * (t - 0.5));
    const y = Math.round(-height * span * (.78 + .13 * Math.sin(t * 18) + noise() * .28) - noise() * 5);
    contour += `${i === 0 ? 'M' : 'L'}${x} ${y}`;
    if (i % 3 === 0) {
      const start = y + Math.round(noise() * height * .48 + 5);
      needles += `M${x} ${start}l-4 -5m4 5 1-7m-1 7 5-5`;
    }
  }
  for (let i = n; i >= 0; i -= 2) {
    const t = i / n;
    contour += `L${Math.round(width * (t - .5))} ${Math.round(Math.sin(t * Math.PI) * height * .18 + noise() * 4)}`;
  }
  return { contour: contour + 'Z', needles };
}

const branches = [
  [-28, 230, 160, 38], [126, 201, 88, 27], [83, 176, 89, 36],
  [-15, 138, 179, 36], [128, 120, 122, 28], [61, 102, 117, 42],
  [15, 77, 99, 29], [142, 59, 108, 25], [84, 36, 140, 39],
  [37, 14, 89, 29], [110, -5, 97, 19], [-65, 274, 177, 42],
].map(([x, y, w, h], i) => ({ x, y, ...pineSpray(w!, h!, 71 * (i + 1)) }));

function Pine({ mirrored = false }: { mirrored?: boolean }) {
  return (
    <g stroke="#243e40" strokeLinejoin="round">
      <path d="M-23 504Q21 476 26 438L34 368Q44 321 26 263Q19 210 45 172Q69 140 64 105Q62 76 81 48L85-4L92 0L91 51Q76 74 77 103Q85 138 60 178Q35 215 46 258Q66 323 51 385L49 438Q48 468 72 493L48 482L31 470L17 499Z" fill="#836957" strokeWidth="2.8" />
      <path d="M6 483Q38 459 34 431Q54 335 36 266Q29 209 58 167Q80 136 71 102M21 473Q44 466 41 414T47 309M38 270Q31 228 49 188M44 430Q38 454 51 472" stroke="#ddba89" strokeWidth="2" fill="none" />
      <path d="M2 498Q43 463 39 424T41 355M41 259Q24 200 65 159M55 465Q38 439 48 407M35 360l-1 49-9 28" fill="none" strokeWidth="1.4" />
      <path d="M47 302Q14 292-3 238M36 257Q67 226 106 222L149 199M42 216Q5 204-16 150M52 181L75 191Q91 193 109 173M69 145Q26 149-1 131M72 128Q112 148 161 110M70 97Q36 92 14 62M74 89L116 64L156 56M81 57L55 29L15 10M90 41L109 4" strokeWidth="5.6" fill="none" />
      <path d="M64 237L72 202L89 171M76 230l56-21 7-25M53 241l-8-17M44 220L22 187 4 184M35 211L5 201-20 174M78 132L109 122L126 92M109 133L148 131L182 117M112 132L77 101M62 145L44 108M48 143L16 116M73 109L86 90L142 87M71 99L44 82 35 58M73 66L41 58 25 36M105 69L120 38M139 60L187 40M85 56L87 29 48 7M98 25L158 5M39 285L22 269-43 266" strokeWidth="2" fill="none" />
      {branches.map(({ x, y, contour, needles }, index) => (
        <g key={index} transform={`translate(${x} ${y})`}>
          <path d={contour} fill={index % 3 === 0 ? '#466d5b' : mirrored ? '#315951' : '#28534e'} strokeWidth="1.1" />
          <path d={needles} stroke={mirrored ? '#98a882' : '#b4bd88'} strokeWidth=".78" fill="none" opacity=".8" />
        </g>
      ))}
    </g>
  );
}

function lakeshore() {
  const noise = grain(201);
  let d = 'M-900 310';
  for (let x = -900; x <= 2400; x += 3) {
    const y = Math.round(282 + 5 * Math.sin(x / 45) - 8 * Math.cos(x / 144) + noise() * 3);
    d += `L${x} ${y}l1 -${Math.round(noise() * 10 + 3)}`;
  }
  return d + 'V310Z';
}

const Lake = memo(function Lake({ uid }: Drawing) {
  const noise = grain(74);
  return (
    <g>
      <rect x="-1100" y="-1800" width="3600" height="2250" fill={`url(#${uid}sky)`} />
      <g fill="#f3f5ec" opacity=".62">
        <path d="M-810 71H-106L-11 65L101 71H195L189 75H-810ZM760-4H896L966-8H1163L1184-2H1847V0H777Z" />
        <path d="M-177 240H226L277 236H372L411 230H804V244H-177ZM927 149H1375L1418 143H1781V155H961Z" />
      </g>
      <path d="M-1100 255L-124 186L-21 228L119 249L170 261L298 252L350 229L381 224L425 199L447 202L489 186L696 233L967 219L1168 181L1247 219L1321 237L1498 174L1658 248L2500 176V312H-1100Z" fill="#b0c7d1" />
      <path d="M-1100 265L-84 201L92 257L168 272L331 263L381 224L365 252L427 231L446 203L421 251L495 215L789 244L1168 181L1213 239L1266 226L1321 237L1498 174L1393 258L2500 219V322H-1100Z" fill={`url(#${uid}etch)`} opacity=".55" />
      <path d="M-1100 234L66 268L221 282L278 271L358 267L404 258L440 253L537 265L826 265L1102 190L1255 256L1325 247L1474 274L2500 251V311H-1100Z" fill="#91b1bf" />
      <path d={lakeshore()} fill="#698e99" />
      <rect x="-1100" y="301" width="3600" height="268" fill={`url(#${uid}water)`} />
      <path d="M-1100 301H2500M-1100 305H180M194 305H498M1184 307H1770" stroke="#edf0de" strokeWidth="1.6" />
      <path d={repeat(610, () => `M${Math.round(noise() * 2050 - 350)} ${Math.round(noise() * 188 + 309)}h${Math.round(noise() * 57 + 3)}`)} stroke="#e2efeb" strokeWidth="1.1" opacity=".76" />
      <path d={repeat(420, () => `M${Math.round(noise() * 2100 - 350)} ${Math.round(noise() * 176 + 317)}h${Math.round(noise() * 38 + 2)}`)} stroke="#497b89" strokeWidth=".9" opacity=".66" />
      <path d="M-400 339L-30 320L18 327L154 343H-400ZM1216 350L1304 323L1380 335L1681 280L2500 308V374H1216Z" fill="#50777b" />
      <g fill="none" stroke="#264955" strokeWidth="1.6" strokeLinecap="round">
        <path d="M300 176q9-2 13 4 2-6 12-7M335 159q6-1 9 4 3-5 9-5M288 195q5-1 9 3 2-4 8-5" />
      </g>
      <g transform="translate(-274 99) scale(1.05 .81)" opacity=".84"><Pine mirrored /></g>
      <g transform="translate(1504 18) scale(1.13 .97)" opacity=".79"><Pine /></g>
      <g transform="translate(1361 55) scale(-.84 .9)"><Pine mirrored /></g>
      <Pine />
    </g>
  );
});

function beachGrass(at: number, base: number, width: number, count: number) {
  const noise = grain(at + 451);
  return repeat(count, () => {
    const x = Math.round((noise() - .5) * width);
    const h = Math.round(noise() * 26 + 8);
    const lean = Math.round(noise() * 21 - 8 + x / width * 19);
    return `M${at + x} ${base}q${Math.round(lean / 5)} -${Math.round(h * .74)} ${lean} -${h}q${-Math.round(lean * .63)} ${Math.round(h / 5)} ${3 - lean} ${h}Z`;
  });
}

const Site = memo(function Site({ uid }: Drawing) {
  const ground = 'M-1100 494L-234 489L-95 481L15 472L104 485L195 482L225 488L326 488L422 496L547 496L651 509L742 517L918 510L1039 502L1162 490L1239 484L1341 472L1443 483L1669 475L2500 480V1800H-1100Z';
  return (
    <g stroke="#19343e" strokeLinejoin="round">
      <path d={ground} fill={`url(#${uid}sand)`} strokeWidth="3" />
      <path d="M-1100 557L-60 530L26 527L64 536L195 523L324 544L434 528L501 542L713 537L804 562L1034 524L1206 519L1434 509L2500 527V1900H-1100Z" fill="#617f87" strokeWidth="1.6" />
      <path d="M-1100 591L32 542L107 555L181 538L258 553L312 548L342 556L507 579L705 553L817 576L963 559L1078 567L1134 553L1377 529L2500 575V1900H-1100Z" fill={`url(#${uid}etch)`} opacity=".85" stroke="none" />
      <path d="M-1100 494L-234 489L-95 481L15 472L104 485L195 482L225 488L326 488L422 496L547 496L651 509L742 517L918 510L1039 502L1162 490L1239 484L1341 472L1443 483L1669 475L2500 480" stroke="#314846" strokeWidth="8" fill="none" />
      <g fill="#385956" strokeWidth="1.6">
        <path d="M-236 484l32-32 48-6 24 11 8 25ZM24 476l32-34 34 3 29 22 8 18ZM95 484l39-31 31 4 24 25ZM1242 483l26-18 17-11 30 9 27 16Z" />
        <path d="M24 476l32-34 34 3-25 16Zm71 8 39-31 31 4-28 9Zm1147-1 26-18 17-11-8 18Z" fill="#8da799" />
      </g>
      <g fill="#3c6357" strokeWidth=".65">
        <path d={beachGrass(12, 476, 116, 55) + beachGrass(201, 488, 106, 52) + beachGrass(1316, 477, 113, 44)} />
        <path d={beachGrass(173, 484, 41, 27) + beachGrass(1269, 483, 82, 44)} fill="#83956a" />
      </g>
      <g fill="#2a4145" strokeWidth="1.8">
        <path d="M490 455L712 506L720 511L486 462ZM776 454L1002 500L1009 506L775 461Z" />
        {[504, 788, 1189].map((x) => (
          <g key={x} transform={`translate(${x} 0)`}>
            <path d="M-24 459H24V471H12V527H-12V471H-24Z" />
            <path d="M-4 473H4V533H-4Z" fill="#a2b3ad" />
            <path d="M-28 486H28V526H46V546H-46V526H-28Z" fill={`url(#${uid}piles)`} />
            <path d="M-22 487H22M-23 492H23M-36 538H36" strokeWidth="2.3" />
            <path d="M-13 492V535M13 492V535" strokeWidth="1" strokeDasharray="3 2" />
            <circle cy="464" r="3" fill="#dfc5a1" />
          </g>
        ))}
      </g>
      <path d="M427 419H488V432H432L321 492H305Z" fill="#21373e" strokeWidth="2" />
      <path d="M317 484L431 424" stroke="#d4ab81" strokeWidth="1.4" />
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i} transform={`translate(${420 - i * 32} ${420 + i * 17})`}>
          <rect y="0" width={i === 0 ? 74 : 40} height="6" fill="#d6a77a" strokeWidth="1.8" />
          <path d="M4 2.5H36M6 5V17H11V5" fill="#ae7350" />
          <path d="M14 6v5l11-5Z" fill="#384746" />
        </g>
      ))}
      <path d="M487 420H1219V459H487Z" fill={`url(#${uid}cut)`} strokeWidth="2.8" />
      <rect x="488" y="431" width="725" height="19" fill="#d2a27c" strokeWidth="2" />
      <path d={repeat(27, i => `M${489 + 27 * i} 433l24 15m-24 0 24-15`)} strokeWidth=".9" />
      <path d="M488 425H1215M489 453H1216M518 457H1202" stroke="#d2ab89" strokeWidth="1.4" />
      <path d="M530 420H1170" stroke="#142934" strokeWidth="4" />
      <path d={repeat(38, i => `M${533 + i * 17} 421v5`)} stroke="#101f2a" strokeWidth="1.7" />
    </g>
  );
});

const bindings = ['#d3d5c7', '#a35440', '#427679', '#9caca8', '#e7bf82', '#ece7d7', '#637b8d'];

function volumes(x: number, y: number, count: number) {
  const noise = grain(x * y);
  let spine = x;
  return Array.from({ length: count }, (_, i) => {
    const height = 22 + Math.floor(noise() * 22);
    const width = 5 + Math.floor(noise() * 6);
    const left = spine;
    spine += width;
    return (
      <g key={left} transform={`translate(${left} ${y - height})`} strokeWidth=".85">
        <rect width={width} height={height} rx=".85" fill={bindings[Math.floor(noise() * bindings.length)]} />
        <path d={`M1 3H${width - 1}M1 ${height - 5}H${width - 1}M${width * .5} 6v${i % 3 === 0 ? 9 : 5}`} opacity=".9" />
        <path d={`M1.2 2v${height - 3}`} stroke="#fff5da" opacity=".52" />
      </g>
    );
  });
}

function Bookcase() {
  return (
    <g stroke="#162d36">
      <path d="M990 104H1170V419H990Z" fill="#795847" strokeWidth="2.6" />
      <path d="M995 109H1164V411H995Z" fill="#344c56" />
      <path d="M1079 111V410M998 110V407" stroke="#182f39" strokeWidth="5" />
      <path d="M1075 110V410M996 110V409" stroke="#cf9769" strokeWidth="4" />
      {[157, 208, 259, 310, 361, 412].map((y) => (
        <g key={y}>
          <path d={`M995 ${y - 43}H1164`} stroke="#213946" strokeWidth="7" />
          <rect x="994" y={y} width="172" height="5" fill="#bd895f" strokeWidth="1.2" />
          <path d={`M994 ${y + 1.5}H1164`} stroke="#f4d0a6" />
        </g>
      ))}
      {volumes(1000, 157, 6)}
      {volumes(1083, 157, 5)}
      {volumes(1001, 259, 7)}
      {volumes(1083, 208, 7)}
      {volumes(1083, 310, 6)}
      {volumes(1001, 361, 5)}
      {volumes(1083, 412, 8)}
      <g transform="translate(1048 157) rotate(15)">
        <rect y="-31" width="7" height="31" fill="#e1cfaa" />
        <path d="M1-27H6M1-24H6M1-4H6" />
      </g>
      <path d="M1013 185Q1013 206 1030 207H1046Q1061 204 1061 185Z" fill="#a5bec5" strokeWidth="1.5" />
      <path d="M1014 189H1060M1017 196H1057M1022 202H1052" fill="none" stroke="#486c7e" />
      <path d="M1133 141Q1140 136 1138 125H1148Q1146 136 1153 141Q1162 150 1150 157H1136Q1125 151 1133 141Z" fill="#bc7051" />
      {[0, 1, 2, 3].map((n) => (
        <g key={n} transform={`translate(${1002 + n % 2 * 4} ${303 - n * 7})`}>
          <rect width={57 - n * 2} height="7" fill={bindings[n + 1]} />
          <path d="M4 3H44" stroke="#e9dcc6" />
        </g>
      ))}
    </g>
  );
}

// Petiole origin, leaf tip, width, colour.
const leaves: [number, number, number, number, number, string][] = [
  [1074, 223, 1098, 131, 43, '#427365'],
  [1058, 249, 970, 177, 52, '#366658'],
  [1101, 236, 1158, 166, 42, '#5a8567'],
  [1034, 290, 947, 252, 45, '#244f49'],
  [1098, 281, 1167, 243, 43, '#7b9668'],
  [1067, 277, 1055, 194, 43, '#6d976e'],
  [1046, 319, 970, 326, 35, '#497d65'],
  [1104, 325, 1170, 302, 37, '#2b5c53'],
  [1080, 333, 1026, 268, 35, '#7b9f70'],
  [1091, 343, 1137, 266, 39, '#5d8966'],
];

function Strelitzia() {
  return (
    <g className="sr26-plant" stroke="#182f34">
      {leaves.map(([x, y, tipX, tipY, width, color]) => {
        const dx = tipX - x;
        const dy = tipY - y;
        const length = Math.hypot(dx, dy);
        const degrees = Math.atan2(dx, -dy) / RAD;
        return (
          <g key={tipX + '-' + y}>
            <path d={`M1082 389 Q${1082 + (x - 1082) * .35} ${y + 24} ${x} ${y}`} fill="none" strokeWidth="4" />
            <path d={`M1081 389 Q${1081 + (x - 1082) * .35} ${y + 24} ${x - 1} ${y}`} fill="none" stroke="#9eab70" strokeWidth="1.4" />
            <g transform={`translate(${x} ${y}) rotate(${degrees}) scale(${width / 42} ${length / 100})`}>
              <path d="M0 0C-26-8-27-48-18-66L-7-72L-16-71Q-13-83 0-100C17-87 24-62 19-44L12-39L19-40C18-27 12-10 0 0Z" fill={color} strokeWidth="1.45" strokeLinejoin="round" />
              <path d="M0 0C-22-9-24-51-17-66L-7-72L-15-71Q-10-87 0-99Q-6-52 0 0Z" fill="#132f34" opacity=".28" stroke="none" />
              <path d="M0 2Q-8-46 0-99M-1-12L10-21M-2-26Q9-31 16-39M-3-39L16-55M-3-51L15-67M-3-67L9-79M-2-80L3-88M-2-17L-13-26M-3-31L-18-44M-3-45L-19-60M-3-59L-13-69M-2-74L-10-82" fill="none" stroke="#b3bf83" strokeWidth="1.05" />
            </g>
          </g>
        );
      })}
      <path d="M1046 365H1118L1109 414H1055Z" fill="#d7ccb2" strokeWidth="2.1" />
      <path d="M1047 369H1117L1115 384L1080 414H1055Z" fill="#9aa7a1" stroke="none" />
      <path d={repeat(17, i => `M${1051 + i * 3.9} 373l${(8 - i) * .7} 40`)} fill="none" stroke="#526963" strokeWidth=".85" />
      <path d="M1044 365H1120V372H1044ZM1050 414H1114V419H1050Z" fill="#e0dac4" strokeWidth="2" />
    </g>
  );
}

function Pendant() {
  return (
    <g transform="translate(781 0)" stroke="#192e36">
      <path d="M-14 102H14L11 109H-11Z" fill="#293d42" strokeWidth="2" />
      <path d="M0 105V176" strokeWidth="2.1" />
      <rect x="-7" y="167" width="14" height="17" rx="3" fill="#947a52" strokeWidth="1.8" />
      <path d="M-7 171H7M-7 174H7M-7 177H7" strokeWidth=".8" />
      <ellipse cy="208" rx="20" ry="12" fill="#f3eee1" strokeWidth="1.8" />
      <path d="M-45 210Q-39 202-12 198H12Q39 202 45 210Z" fill="#c1c9c4" strokeWidth="2" />
      <path d="M-61 201C-48 188-20 188-12 182H12C20 188 48 188 61 201Z" fill="#f5eee0" strokeWidth="2" />
      <path d="M-35 186Q-25 178-12 178H12Q25 178 35 186Z" fill="#e6e2d3" strokeWidth="1.9" />
      <path d="M-55 198H47M-37 207H36M-17 215H17M-27 183H21" stroke="#607278" fill="none" />
    </g>
  );
}

function Furniture({ uid }: Drawing) {
  return (
    <g stroke="#192f37" strokeLinejoin="round">
      <path d="M916 364H981V370H916ZM922 370L916 419H921L928 370ZM971 370L978 419H983L977 370Z" fill="#925e47" strokeWidth="1.8" />
      <path d="M922 398H975M924 375L971 397M974 375L924 397" fill="none" strokeWidth="1.25" />
      <path d="M925 359H969V364H925ZM930 353H973V359H930Z" fill="#efe5c3" strokeWidth="1.5" />
      <path d="M931 356H971M926 361H967" stroke="#aa5848" />
      <path d="M949 353Q939 346 921 348L916 335Q937 334 949 348Q959 334 977 335L974 348Q961 347 949 353Z" fill="#f7eed9" strokeWidth="1.5" />
      <path d="M918 340Q937 339 949 351Q961 338 976 340M921 344Q936 342 949 352Q960 342 974 344" stroke="#827967" strokeWidth=".8" fill="none" />
      <path d="M710 386H900V419H710Z" fill="#273737" strokeWidth="2" />
      <rect x="711" y="388" width="188" height="25" fill={`url(#${uid}slats)`} strokeWidth="1.75" />
      <path d="M712 390H898M715 414H895" stroke="#d19a6f" />
      <path d="M774 389V413M836 389V413M712 388H899" strokeWidth="2" />
      <path d="M735 395H750M796 395H812M858 395H873" stroke="#212e2e" strokeWidth="3" />
      <path d="M735 394H750M796 394H812M858 394H873" stroke="#eec78d" />
      <rect x="710" y="374" width="190" height="13" fill="#bb4736" strokeWidth="2.2" />
      <path d="M712 376H898" stroke="#ff9e74" strokeWidth="1.7" />
      <path d="M712 384H897" stroke="#852e2c" strokeWidth="1.4" />
      <path d={repeat(12, i => `M${718 + i * 15} 377v2m1 1v2`)} stroke="#812f25" strokeWidth="1" />
      <path d="M837 377H871Q875 392 871 406L858 407L837 405Q841 393 837 377Z" fill="#efe2c7" strokeWidth="1.5" />
      <path d={repeat(9, i => `M${840 + i * 3.55} 378q${i % 2 + 1} 15 0 27m0 1v4`)} stroke="#7d918d" strokeWidth=".95" fill="none" />
      <path d="M838 399L872 400M838 402L872 403" stroke="#243e46" strokeWidth="1.6" />
    </g>
  );
}

const Interior = memo(function Interior({ uid }: Drawing) {
  return (
    <g>
      <rect x="530" y="88" width="640" height="330" fill={`url(#${uid}air)`} />
      <path d="M530 97H1170V168L530 125Z" fill="#618091" opacity=".28" />
      <path d={repeat(8, i => `M${562 + i * 60} 104V418`)} stroke="#799097" strokeWidth=".95" />
      <path d={repeat(8, i => `M${564 + i * 60} 104V418`)} stroke="#e6eddf" opacity=".76" />
      <path d="M530 334H990V419H530Z" fill="#7d98a7" />
      <path d={repeat(42, i => `M${533 + i * 11} 338V411`)} stroke="#435e6c" strokeWidth="1.05" />
      <path d={repeat(42, i => `M${535 + i * 11} 338V411`)} stroke="#bdd0cd" strokeWidth="1" />
      <path d="M530 333H994V339H530ZM530 412H991V419H530Z" fill="#9dabb1" stroke="#3f5b69" strokeWidth="1.4" />
      <path d="M532 334H992M531 413H982" stroke="#e4e6d9" />
      <rect x="530" y="104" width="32" height="314" fill={`url(#${uid}etch)`} opacity=".48" />
      <g transform="translate(866 178)">
        <rect x="5" y="6" width="91" height="125" fill="#253d4a" opacity=".23" />
        <rect width="91" height="125" fill="#c6a889" stroke="#19303a" strokeWidth="2" />
        <rect x="4" y="4" width="83" height="117" fill="#e7e5d7" stroke="#31444a" />
        <rect x="15" y="15" width="61" height="90" fill="#e0b188" />
        <circle cx="55" cy="37" r="13" fill="#c8563f" />
        <path d="M15 88V28L33 33L44 46L48 55L65 67L76 69V105H15Z" fill="#406575" />
        <path d={repeat(13, i => `M15 ${31 + i * 5}q16 0 20 9t14 ${8 + i % 3}l27 ${22 - i * 1.55}`)} fill="none" stroke="#abc2bd" strokeWidth="1.1" />
        <path d="M51 111h11m3 0h9" stroke="#837767" />
      </g>
      <Bookcase />
      <Pendant />
      <Furniture uid={uid} />
      <Strelitzia />
    </g>
  );
});

const Structure = memo(function Structure({ uid }: Drawing) {
  return (
    <g stroke="#162f3a" strokeLinejoin="round">
      <path d="M489 43H1217V91H489Z" fill={`url(#${uid}cut)`} strokeWidth="3.1" />
      <rect x="498" y="58" width="709" height="22" fill={`url(#${uid}batt)`} strokeWidth="2" />
      <path d={repeat(13, i => `M${499 + i * 58} 55V82`)} strokeWidth="4" />
      <path d="M483 39H1226V45H483ZM487 82H1216V88H487Z" fill="#4a666f" strokeWidth="1.9" />
      <path d="M488 41H1222M491 47H1216M494 54H1212M492 84H1214" stroke="#adc2bc" strokeWidth="1.25" />
      <path d={repeat(15, i => `M${495 + 51 * i} 39V35h4v4`)} strokeWidth="1.8" fill="#40606c" />
      <path d="M530 92H1170V104H530Z" fill="#c69a77" strokeWidth="2.3" />
      <path d="M530 95H1170M530 101H1170" stroke="#f2ca97" />
      <path d={repeat(35, i => `M${540 + 18 * i} 92v12m2-10v7`)} stroke="#593f36" strokeWidth="1.1" />
      <path d="M490 88H530V112H490ZM490 317H530V420H490ZM1170 89H1210V420H1170Z" fill={`url(#${uid}cut)`} strokeWidth="2.6" />
      <path d="M1181 92H1200V416H1181Z" fill={`url(#${uid}board)`} strokeWidth="1.6" />
      <path d="M1210 89H1216V418H1210ZM484 319H491V419H484Z" fill="#a0745e" strokeWidth="1.6" />
      <path d={repeat(21, i => `M1210 ${96 + 16 * i}h8l-1 3h-6`)} strokeWidth="1.35" fill="#ceb396" />
      <path d={repeat(6, i => `M482 ${326 + 16 * i}h9v3h-8`)} strokeWidth="1.5" fill="#ceb396" />
      <rect x="498" y="324" width="22" height="90" fill={`url(#${uid}board)`} strokeWidth="2" />
      <path d="M485 317H530V323H485ZM504 112H517V117H504ZM504 311H517V317H504Z" strokeWidth="1.5" fill="#9e8065" />
      <rect x="506" y="117" width="8" height="194" fill="#98ced9" fillOpacity=".33" strokeWidth="1.1" />
      <path d="M508 117V311" stroke="#ecf8f6" strokeWidth="2.1" />
      <path d="M512 118V310" stroke="#304958" strokeWidth=".75" />
      <path d="M1217 45H1239L1235 58H1223L1217 53Z" fill="#779199" strokeWidth="1.6" />
      <path d="M1229 58V474" stroke="#384c4e" strokeWidth=".95" />
      <path d={repeat(31, i => `M1229 ${58 + 13.25 * i}c5 0 5 16 0 16s-5-16 0-16Z`)} fill="none" strokeWidth="1.25" />
      <path d="M1208 468H1250L1243 481H1216Z" fill="#87999a" strokeWidth="2" />
    </g>
  );
});

function Canopy({ uid, reach }: Drawing & { reach: number }) {
  const edge = PANE - reach * 100;
  const middle = (PANE + edge) / 2;
  return (
    <g stroke="#172c35" strokeLinejoin="round">
      <rect x={edge} y="86" width={PANE - edge} height="26" fill={`url(#${uid}cut)`} strokeWidth="2.4" />
      <rect x={edge + 4} y="91" width={PANE - edge - 8} height="15" fill="#c68e66" strokeWidth="1.55" />
      <path d={`M${edge + 7} 94H525M${edge + 6} 99Q${middle} 102 525 98M${edge + 5} 104H522`} stroke="#77513f" strokeWidth="1.05" fill="none" />
      <path d={`M${edge + 8} 97H525M${edge + 3} 109H525`} stroke="#f6c391" strokeWidth="1.15" />
      <path d={`M${edge} 112V85H488V89H${edge + 5}V112Z`} fill="#4b6269" strokeWidth="1.8" />
      <circle cx={edge + 13} cy="98" r="2.8" fill="#f9d1a1" strokeWidth="1.35" />
      <circle cx="517" cy="98" r="3" fill="#f9d1a1" strokeWidth="1.4" />
      <g className="sr26-dimension">
        <path d={`M${edge} 118V144M530 118V144M${edge - 5} 137H${middle - 22}M${middle + 22} 137H535M${edge - 3} 140l6-6M527 140l6-6`} strokeWidth="1.05" fill="none" />
        <rect x={middle - 22} y="128" width="44" height="18" stroke="none" fill="#e1eee9" fillOpacity=".87" />
        <text x={middle} y="141" textAnchor="middle" fill="#152d3a" stroke="none" fontSize="13.5" fontWeight="500">{reach.toFixed(1)} m</text>
      </g>
    </g>
  );
}

function OutsideLight({ uid, light }: Drawing & { light: Light }) {
  const { sun, upper, lower, enters, slope, edge } = light;
  // When the gap closes, even the lowest ray hits the cap or the leading edge.
  const stop = enters ? PANE : Math.max(edge, PANE + (85 - SILL) / slope);
  const high = enters ? PANE : Math.min(edge + (FLOOR - HEAD) / slope, Math.max(490, edge + (SILL - HEAD) / slope));
  return (
    <g>
      {enters && (
        <path d={`M30 ${upper(30)}L530 ${upper(PANE)}V317L30 ${lower(30)}Z`} fill={`url(#${uid}approach)`} />
      )}
      <path d={`M${sun.x} ${sun.y}L${stop} ${lower(stop)}M${edge - 264} ${upper(edge - 264)}L${high} ${upper(high)}`} fill="none" stroke="#c0522d" strokeWidth="1.25" strokeDasharray="7 5" />
    </g>
  );
}

function InsideLight({ uid, light }: Drawing & { light: Light }) {
  if (!light.enters) return null;
  const { upper, lower, from, to, lit, slope } = light;
  // The seat also blocks rays headed for the floor behind it. The far corner
  // casts its shadow until the ray from that corner meets the floor.
  const shadowEnd = RIGHT + (FLOOR - SEAT) / slope;
  const faceStart = Math.max(SEAT, upper(LEFT));
  const faceEnd = Math.min(FLOOR, lower(LEFT));
  return (
    <g>
      <defs>
        <clipPath id={uid + 'volume'}>
          <path d={`M530 112H1170V420H${shadowEnd}L900 374H710V420H530Z`} />
        </clipPath>
        <clipPath id={uid + 'beam'}>
          <path d={`M530 ${upper(PANE)}L1170 ${upper(WALL)}V${lower(WALL)}L530 317Z`} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${uid}volume)`}>
        <g clipPath={`url(#${uid}beam)`}>
          <rect x="530" y="112" width="640" height="308" fill={`url(#${uid}light)`} />
          <path d={`M530 ${upper(PANE)}L1170 ${upper(WALL)}M530 317L1170 ${lower(WALL)}`} stroke="#ffefb9" strokeWidth="4" />
          <path d="M530 420H1170V112" fill="none" stroke="#ffe0a2" strokeWidth="12" />
        </g>
      </g>
      {faceEnd > faceStart && <path d={`M710 ${faceStart}V${faceEnd}`} stroke="#ffc875" strokeWidth="4.3" />}
      {lit > 0 && (
        <g>
          <path d={`M${from} 375H${to}`} stroke="#f9a35a" strokeWidth="7" />
          <path data-light="seat" d={`M${from} 373H${to}`} stroke="#fff2b6" strokeWidth="3.6" />
        </g>
      )}
    </g>
  );
}

const startSun = sunPosition(FIRST);
const endSun = sunPosition(LAST);
const orbit = `M${startSun.x} ${startSun.y}A${ORBIT} ${ORBIT} 0 0 0 ${endSun.x} ${endSun.y}`;
const hourMarks = repeat(17, i => {
  const { x, y } = sunPosition(FIRST + i * 15);
  const scale = (i % 4 === 0 ? 9 : 4) / ORBIT;
  const dx = (x - PANE) * scale;
  const dy = (y - SILL) * scale;
  return `M${x - dx} ${y - dy}l${dx * 2} ${dy * 2}`;
});

type Scrub = { onTime: (minutes: number) => void };

function Sun({ sun, onTime }: Scrub & { sun: Light['sun'] }) {
  function scrub(event: ReactPointerEvent<SVGGElement>) {
    const matrix = event.currentTarget.ownerSVGElement?.getScreenCTM();
    if (!matrix) return;
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    const angle = Math.atan2(SILL - point.y, PANE - point.x) / RAD;
    const at = Math.round((18 * 60 - 4 * angle) / STEP) * STEP;
    onTime(Math.max(FIRST, Math.min(LAST, at)));
  }

  // This is a pointer shortcut for the labelled native slider below the scene.
  return (
    <g
      className="sr26-sun"
      aria-hidden="true"
      onPointerDown={(event) => {
        if (!event.isPrimary || event.button !== 0) return;
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        scrub(event);
      }}
      onPointerMove={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) scrub(event);
      }}
      onPointerUp={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          scrub(event);
          event.currentTarget.releasePointerCapture(event.pointerId);
        }
      }}
    >
      <title>Drag the sun along the arc to change the time</title>
      <path d={orbit} fill="none" stroke="#516f7b" strokeWidth="1.15" strokeDasharray="2 4" />
      <path d={hourMarks} fill="none" stroke="#35545f" strokeWidth="1.3" />
      <path d={orbit} fill="none" stroke="transparent" strokeWidth="46" vectorEffect="non-scaling-stroke" />
      <g transform={`translate(${sun.x} ${sun.y})`}>
        <circle className="sr26-sun-ring" r="44" stroke="#da5b35" strokeWidth="1.1" fill="#f3f0ce" fillOpacity=".42" />
        <circle r="38" stroke="#ffedd1" strokeWidth="2" fill="#ee5e39" />
      </g>
    </g>
  );
}

function Section({ uid, minutes, reach, light, onTime }: Drawing & Scrub & {
  minutes: number;
  reach: number;
  light: Light;
}) {
  return (
    <div className="sr26-stage">
      <svg className="sr26-art" viewBox="0 -68 1320 618" role="img" aria-labelledby={uid + 'scene'} aria-describedby={uid + 'description'} focusable="false">
        <title id={uid + 'scene'}>Section through a lakeside reading room</title>
        <desc id={uid + 'description'}>
          The afternoon sun is to the left of the west window. A timber roof projects {reach.toFixed(1)} metres over the glass.
          {' '}{timeText(minutes)}. {light.enters ? 'Light passes between the overhang and the sill.' : 'The roof shades the entire window.'}
          {' '}{light.status}.
        </desc>
        <Materials uid={uid} />
        <Lake uid={uid} />
        <OutsideLight uid={uid} light={light} />
        <Site uid={uid} />
        <Interior uid={uid} />
        <InsideLight uid={uid} light={light} />
        <Structure uid={uid} />
        <Canopy uid={uid} reach={reach} />
        <Sun sun={light.sun} onTime={onTime} />
        <rect x="-1100" y="-1800" width="3600" height="3700" fill={`url(#${uid}print)`} pointerEvents="none" />
      </svg>
    </div>
  );
}

function Elevation({ angle }: { angle: number }) {
  const a = angle * RAD;
  const x = 26 - 23 * Math.cos(a);
  const y = 24 - 23 * Math.sin(a);
  return (
    <span className="sr26-altitude">
      <svg viewBox="0 0 30 28" aria-hidden="true">
        <path d={`M1 24H26L${x} ${y}M16 24A10 10 0 0 1 ${26 - 10 * Math.cos(a)} ${24 - 10 * Math.sin(a)}`} stroke="currentColor" fill="none" strokeWidth="1.4" />
        <circle cx={x} cy={y} r="3" fill="#db4a27" />
      </svg>
      Sun elevation {Math.round(angle)}°
    </span>
  );
}

function Bookmark({ done = false }: { done?: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
      <path d={done ? 'M4 13L9 18L20 6' : 'M5.5 3.5H18.5V21L12 16L5.5 21Z'} />
    </svg>
  );
}

function SeatMark({ light }: { light: Light }) {
  const start = 2 + 24 * (light.from - LEFT) / (RIGHT - LEFT);
  const end = start + 24 * light.lit / (RIGHT - LEFT);
  return (
    <svg className="sr26-seatmark" aria-hidden="true" viewBox="0 0 28 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round">
      <path d="M2 8H26V12H2ZM5 12V18M23 12V18M5 15H23" />
      {light.lit > 0 && <path d={`M${start} 4H${end}`} stroke="#dc4f2e" strokeWidth="3.3" />}
    </svg>
  );
}

function Clock({ minutes }: { minutes: number }) {
  return (
    <span className="sr26-time">
      {timeText(minutes).slice(0, -3)} <span>pm</span>
    </span>
  );
}

function TimeControl({ uid, minutes, onTime, recall, saved }: Drawing & Scrub & {
  minutes: number;
  recall: () => void;
  saved: ReadingChoice | null;
}) {
  return (
    <div className="sr26-slider">
      <div className="sr26-slider-title">
        <label htmlFor={uid + 'time'}>Time of day</label>
        {saved ? (
          <button type="button" className="sr26-recall" onClick={recall} aria-label={`Recall ${saved.time} with a ${saved.overhang.toFixed(1)} m overhang`}>
            <Bookmark /> Recall {saved.time}
          </button>
        ) : (
          <Elevation angle={sunPosition(minutes).elevation} />
        )}
      </div>
      <div className="sr26-axis">
        <div className="sr26-scale" aria-hidden="true">
          {Array.from({ length: 17 }, (_, i) => <i key={i} />)}
        </div>
        <input
          type="range"
          min={FIRST}
          max={LAST}
          step={STEP}
          value={minutes}
          id={uid + 'time'}
          aria-valuetext={timeText(minutes)}
          onChange={event => onTime(event.currentTarget.valueAsNumber)}
        />
        <div className="sr26-numbers" aria-hidden="true">
          {[1, 2, 3, 4, 5].map(hour => <span key={hour}>{hour} pm</span>)}
        </div>
      </div>
    </div>
  );
}

function OverhangControl({ uid, reach, onReach }: Drawing & { reach: number; onReach: (value: number) => void }) {
  return (
    <fieldset className="sr26-overhang">
      <legend>Roof overhang</legend>
      <div className="sr26-options">
        {REACHES.map(value => (
          <label key={value}>
            <input type="radio" name={uid + 'reach'} value={value} checked={value === reach} onChange={() => onReach(value)} />
            <span>{value.toFixed(1)} m</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

const SLOT = 'sunroom.reading.v1';

function lastChoice(): ReadingChoice | null {
  try {
    const value = window.localStorage.getItem(SLOT);
    if (!value) return null;
    const { minutes, overhang } = JSON.parse(value) as ReadingChoice;
    if (!Number.isInteger(minutes) || minutes < FIRST || minutes > LAST || minutes % STEP !== 0 ||
      !REACHES.includes(overhang) || project(minutes, overhang).lit > 0) return null;
    return { minutes, overhang, time: timeText(minutes) };
  } catch {
    return null;
  }
}

export function Sunroom({ onChoose }: SunroomProps) {
  const uid = 'sr26-' + useId().replace(/[^a-zA-Z0-9_-]/g, '') + '-';
  const [minutes, setMinutes] = useState(15 * 60 + 45);
  const [reach, setReach] = useState(1.2);
  const [drawn, setDrawn] = useState(1.2);
  const [saved, setSaved] = useState<ReadingChoice | null>(null);
  const frame = useRef<number | null>(null);
  const light = project(minutes, drawn);
  const changing = drawn !== reach;
  const isSaved = saved !== null && saved.minutes === minutes && saved.overhang === reach && !changing;
  const canChoose = !changing && !isSaved && light.lit === 0;

  useEffect(() => {
    setSaved(lastChoice());
    return () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current);
    };
  }, []);

  function moveRoof(next: number) {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
    setReach(next);
    if (next === drawn || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setDrawn(next);
      return;
    }
    const start = performance.now();
    function advance(now: number) {
      const t = Math.min(1, Math.max(0, (now - start) / 280));
      const progress = t * t * (3 - 2 * t);
      setDrawn(t === 1 ? next : drawn + (next - drawn) * progress);
      frame.current = t < 1 ? requestAnimationFrame(advance) : null;
    }
    frame.current = requestAnimationFrame(advance);
  }

  function choose() {
    if (!canChoose) return;
    const choice = { minutes, time: timeText(minutes), overhang: reach };
    setSaved(choice);
    try {
      window.localStorage.setItem(SLOT, JSON.stringify(choice));
    } catch {
      // Saving and recalling the in-memory choice still work on private hosts.
    }
    onChoose?.({ ...choice });
  }

  function recall() {
    if (!saved) return;
    setMinutes(saved.minutes);
    moveRoof(saved.overhang);
  }

  return (
    <section className="sr26" aria-labelledby={uid + 'heading'}>
      <header className="sr26-mast">
        <h1 id={uid + 'heading'}>Reading room</h1>
        <Clock minutes={minutes} />
        <p>Choose a time when the whole bench is in shade.</p>
        <Elevation angle={light.sun.elevation} />
      </header>
      <Section uid={uid} minutes={minutes} reach={drawn} light={light} onTime={setMinutes} />
      <div className="sr26-controls">
        <TimeControl uid={uid} minutes={minutes} onTime={setMinutes} recall={recall} saved={isSaved ? null : saved} />
        <OverhangControl uid={uid} reach={reach} onReach={moveRoof} />
        <div className="sr26-action">
          <div className="sr26-status" role="status" aria-atomic="true" aria-busy={changing} id={uid + 'status'}>
            <SeatMark light={light} />
            <span>{light.status}</span>
          </div>
          <button
            type="button"
            className={isSaved ? 'sr26-save sr26-saved' : 'sr26-save'}
            disabled={!canChoose}
            aria-live="polite"
            aria-describedby={uid + 'status'}
            onClick={choose}
          >
            <Bookmark done={isSaved} />
            {isSaved ? `Saved for ${timeText(minutes)}` : 'Save reading time'}
          </button>
        </div>
      </div>
    </section>
  );
}
