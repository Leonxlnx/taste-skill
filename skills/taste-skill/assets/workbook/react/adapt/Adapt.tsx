"use client";

import { memo, useEffect, useId, useRef, useState } from "react";
import "./adapt.css";

export type AdaptFormat = "billboard" | "cover" | "story";
export type AdaptView = "all" | AdaptFormat;
export type AdaptProps = {
  /** Supply a value and feed onChange back into it for a controlled headline. */
  value?: string;
  defaultValue?: string;
  onChange?: (title: string) => void;
  view?: AdaptView;
  defaultView?: AdaptView;
  onViewChange?: (view: AdaptView) => void;
  /** Unfold the overview from one billboard on first mount. */
  unfold?: boolean;
};

const formats: readonly AdaptFormat[] = ["billboard", "cover", "story"];
const names = { all: "All formats", billboard: "Billboard", cover: "Book cover", story: "Story" };
const widths = { billboard: 1200, cover: 420, story: 337.5 };
const ink = "#10132e";
const iris = "#243bdd";
const cornflower = "#647bff";
const paper = "#fff4d8";
const scarlet = "#ff512e";
const palettes = {
  billboard: { stock: scarlet, headline: paper, label: ink },
  cover: { stock: paper, headline: iris, label: ink },
  story: { stock: iris, headline: paper, label: paper },
};

// Original display capitals on a 100-unit cap height. Width belongs to each die.
const letters: Record<string, [number, string]> = {
  A: [78, "M0 100 23 0H58L78 100H49L46 80H25L21 100ZM28 64H43L36 18Z"],
  B: [72, "M3 0H37Q69 0 69 25Q69 43 51 47Q72 50 72 72Q72 100 39 100H3Q7 49 3 0ZM30 15V41H34Q43 41 43 28T34 15ZM30 55V85H35Q45 85 45 70T35 55Z"],
  C: [73, "M73 33 46 37Q48 13 39 13Q29 13 29 50T39 87Q49 87 46 60L73 63Q73 102 38 102Q1 102 1 50T39 -2Q72 -2 73 33Z"],
  D: [77, "M3 0H35Q76 0 76 49Q76 100 35 100H3Q7 50 3 0ZM31 15V85H34Q47 85 47 50T34 15Z"],
  E: [63, "M3 0H62L60 23Q44 17 30 18V40L56 38V59L30 57V82Q49 82 63 76L60 100H3Q7 46 3 0Z"],
  F: [62, "M3 0H62L60 25Q47 18 30 18V43L55 40V63L30 60L33 100H3Q7 50 3 0Z"],
  G: [77, "M75 32 48 36Q49 13 39 13Q29 13 29 51Q29 87 40 87Q50 87 49 61H39V47H75V100H59L56 91Q49 102 34 102Q1 102 1 50T40 -2Q74 -2 75 32Z"],
  H: [78, "M3 0H32L30 39H48L46 0H75Q71 50 75 100H46L48 57H30L32 100H3Q7 50 3 0Z"],
  I: [35, "M3 0H32Q28 50 32 100H3Q7 50 3 0Z"],
  J: [66, "M35 0H64Q62 28 63 67Q64 102 31 102Q-2 102 1 63L26 58Q23 88 31 88Q38 88 37 66Z"],
  K: [78, "M3 0H32L30 43L50 0H77L51 44L78 100H47L30 55L32 100H3Q7 50 3 0Z"],
  L: [61, "M3 0H33Q30 46 31 81Q49 81 61 74L59 100H3Q7 50 3 0Z"],
  M: [98, "M2 100 7 0H41L50 58L60 0H92L97 100H70L69 32L56 100H39L27 32L26 100Z"],
  N: [80, "M3 0H30L54 57L50 0H77Q74 50 77 100H52L26 41L30 100H3Q6 50 3 0Z"],
  O: [79, "M39 -2Q78 -2 78 50T39 102Q1 102 1 50T39 -2ZM39 13Q29 13 29 50T39 87Q50 87 50 50T39 13Z"],
  P: [71, "M3 0H35Q71 0 71 32Q71 64 34 64H30L33 100H3Q7 50 3 0ZM30 15V49H33Q44 49 44 32T33 15Z"],
  Q: [80, "M39 -2Q78 -2 78 50Q78 82 63 94L80 108L48 112L39 102Q1 102 1 50T39 -2ZM39 13Q29 13 29 50T39 87Q50 87 50 50T39 13Z"],
  R: [76, "M3 0H37Q71 0 71 29Q71 50 54 54L76 100H45L31 59V100H3Q7 50 3 0ZM30 15V46H34Q44 46 44 30T34 15Z"],
  S: [71, "M69 27 44 32Q44 12 35 12Q28 12 28 21C28 36 70 41 70 72Q70 102 35 102Q1 102 1 70L27 66Q26 88 36 88Q44 88 44 78C44 61 2 58 2 27Q2 -2 36 -2Q67 -2 69 27Z"],
  T: [69, "M1 0H68L69 25L47 18Q46 56 50 100H19Q23 56 22 18L0 25Z"],
  U: [77, "M2 0H31Q29 36 30 72Q30 86 39 86Q48 86 48 72Q49 36 47 0H75L74 68Q74 102 38 102T3 68Z"],
  V: [79, "M0 0H30L40 79L51 0H79L57 100H22Z"],
  W: [105, "M0 0H28L36 68L45 0H64L73 68L80 0H105L88 100H60L53 45L44 100H17Z"],
  X: [75, "M0 0H31L39 29L50 0H75L52 46L75 100H44L35 68L23 100H0L23 50Z"],
  Y: [78, "M0 0H31L41 40L51 0H78L53 61L55 100H24L26 61Z"],
  Z: [66, "M3 0H65L64 15L31 82Q49 81 66 75L63 100H1V83L34 18Q13 19 1 25Z"],
  "0": [72, "M36 -2Q71 -2 71 50T36 102Q1 102 1 50T36 -2ZM36 13Q27 13 27 50T36 87Q45 87 45 50T36 13Z"],
  "1": [44, "M1 10L20 0H39Q36 50 40 100H12L14 25L1 32Z"],
  "2": [66, "M2 32Q1 -2 35 -2Q65 -2 65 26Q65 49 30 81Q49 81 65 76L63 100H1V83C10 63 39 45 39 23Q39 12 33 12Q25 12 27 36Z"],
  "3": [66, "M1 28Q2 -2 34 -2Q63 -2 63 24Q63 43 47 47Q65 51 65 72Q65 102 32 102Q1 102 1 69L26 65Q25 87 33 87Q40 87 40 70Q40 55 18 56L19 40Q39 42 39 26Q39 12 33 12Q26 12 26 32Z"],
  "4": [72, "M1 60L28 0H62L60 60H70V78H60L62 100H35L37 78H1ZM18 60H37L39 17Z"],
  "5": [68, "M7 0H64L62 22L26 18L25 39Q32 31 43 31Q66 31 66 65Q66 102 32 102Q2 102 1 72L26 68Q25 87 33 87Q41 87 41 66T33 46Q27 46 25 57L3 55Z"],
  "6": [70, "M67 24L43 28Q42 12 35 12Q26 12 26 45Q32 35 44 35Q68 35 68 67Q68 102 35 102Q1 102 1 53Q1 -2 36 -2Q66 -2 67 24ZM35 50Q26 50 26 68T35 87Q43 87 43 68T35 50Z"],
  "7": [62, "M1 0H61V17Q38 62 37 100H9Q13 54 38 20L1 23Z"],
  "8": [70, "M34 -2Q66 -2 66 24Q66 41 52 47Q69 54 69 73Q69 102 35 102T1 73Q1 54 17 47Q4 40 4 24Q4 -2 34 -2ZM35 12Q28 12 28 26T35 40Q42 40 42 26T35 12ZM35 55Q26 55 26 71T35 87Q44 87 44 71T35 55Z"],
  "9": [70, "M2 76L26 72Q27 88 34 88Q43 88 43 55Q37 65 25 65Q1 65 1 33Q1 -2 34 -2Q68 -2 68 47Q68 102 33 102Q3 102 2 76ZM34 50Q43 50 43 32T34 13Q26 13 26 32T34 50Z"],
  "&": [80, "M78 42Q78 65 69 77L80 100H53L51 95Q44 102 31 102Q1 102 1 74Q1 58 16 46Q6 35 7 22Q7 -2 35 -2Q61 -2 61 19Q61 34 43 48L57 64L59 42ZM35 34Q42 27 42 18Q42 11 35 11T28 18Q28 26 35 34ZM27 60Q23 64 23 73Q23 92 42 83Z"],
  "!": [34, "M2 0H32L26 68H8ZM4 75H30V100H4Z"],
  "'": [30, "M3 0H27L18 33H6Z"],
  ".": [31, "M3 75H28V100H3Z"],
  "-": [43, "M3 42H40V61H3Z"],
  " ": [25, ""],
};

// A banked barn swallow, seen from below. The joint is the origin of the print.
const Swallow = memo(function Swallow() {
  return (
    <g fill={ink}>
      {/* Far wing. Each primary ends at its own point. */}
      <path d="M66 -13C67 -115 -27 -238 -239 -307Q-193 -276 -148 -229L-212 -271Q-169 -224 -128 -199L-184 -234Q-161 -199 -117 -172L-155 -192Q-139 -164 -109 -147L-134 -158Q-124 -137 -101 -121L-116 -126Q-109 -110 -93 -97Q-102 -94 -83 -78Q-92 -72 -72 -59Q-81 -52 -65 -43L-80 -23Z"/>
      <path fill={iris} d="M49 -26C43 -133 -83 -236 -206 -290Q-120 -238 -84 -178Q-139 -222 -176 -247Q-112 -184 -75 -154L-127 -190Q-92 -151 -66 -135L-103 -157L-58 -110L-82 -125Q-59 -97 -41 -93Q-49 -92 -59 -99L-32 -66L-45 -72L-19 -34Z"/>
      <path fill={cornflower} d="M55 -30Q35 -160 -160 -264Q-3 -169 12 -66L-6 -86L7 -55L-9 -63L4 -35Z"/>
      <path fill={ink} d="M40 -38Q28 -131 -78 -204Q-1 -139 3 -91L-21 -114Q-5 -90 -3 -79L-20 -92L-3 -61L-30 -79L-9 -49Z"/>
      <path fill={paper} d="M-21 -132Q-37 -161 -64 -177Q-35 -165 -21 -132M-45 -145L-89 -183Q-59 -163 -45 -145M-54 -128L-101 -171Q-68 -147 -54 -128M-58 -110L-91 -141Q-67 -125 -58 -110M-56 -93L-79 -113Q-68 -109 -56 -93"/>

      {/* Fork, tail windows and the cream belly. */}
      <path d="M-56 -31C-122 -19 -231 -50 -345 -109Q-267 -51 -180 -21L-221 -30L-181 -8L-202 -10L-175 2L-191 9L-161 15L-194 30L-162 25Q-249 63 -323 146C-227 76 -132 46 -46 41Z"/>
      <path fill={iris} d="M-77 -19Q-157 -18 -287 -80Q-196 -24 -103 -4L-152 -7L-112 6Q-215 45 -296 125Q-185 43 -76 34Z"/>
      <path fill={paper} d="M-172 -26L-150 -18L-159 -16L-182 -23ZM-166 -12L-149 -9L-158 -4L-174 -6ZM-163 0L-146 1L-155 6L-169 6ZM-155 12L-143 10L-152 17L-166 20ZM-175 33L-151 23L-157 30L-186 43Z"/>
      <path d="M154 -4L126 -15C111 -38 93 -46 57 -41Q32 -42 -1 -43Q-53 -43 -134 3Q-99 31 -48 43C-9 58 43 58 70 43Q97 31 122 9Z"/>
      <path fill={paper} d="M-120 2Q-72 -16 -13 -24Q42 -37 76 -13L81 27C19 83 -82 25 -120 2Z"/>
      <path fill="#f1bb83" d="M-118 2Q-53 17 -16 6Q-68 5 -87 0Q-48 -3 -22 -12L-27 -5L18 -17Q21 2 -12 21L-5 12L-38 20L-31 13L-64 16L-56 12Z"/>
      <path fill={ink} d="M-39 -35L13 -12L1 -10L26 -4L12 -1L28 6L17 7C38 16 26 35 53 49Q90 41 118 10L128 -10Q94 -46 50 -41Z"/>

      {/* Near wing. */}
      <path d="M33 8Q53 49 37 112C16 206 -55 276 -176 327Q-121 289 -86 246L-146 286Q-129 267 -83 219L-125 251Q-110 224 -78 196L-110 216Q-94 188 -71 170L-96 182Q-90 166 -70 147L-87 152Q-80 136 -60 119Q-81 127 -58 95Q-72 92 -52 69Q-70 64 -60 54Q-80 48 -71 34L-86 26Q-11 38 10 -3Z"/>
      <path fill={iris} d="M24 7C69 144 -48 254 -152 313Q-57 234 -39 176L-102 249Q-48 179 -31 140L-92 213L-27 111L-75 166L-27 85L-64 124L-34 75L-55 94L-34 57L-50 67L-23 42L-42 52L-16 29Z"/>
      <path fill={cornflower} d="M19 11Q44 144 -91 267Q-6 164 0 80L-20 112L-3 54L-18 65Z"/>
      <path d="M14 9Q29 77 -20 144Q-11 119 -10 91L-26 112L-14 74L-33 92L-17 55L-37 71L-25 46L-40 54Q-20 26 14 9Z"/>
      <path fill={paper} d="M-76 38Q-48 37 -30 29Q-47 44 -76 38M-54 52L-33 43Q-44 53 -54 52M-45 67L-29 54Q-33 65 -45 67M-42 85L-23 67Q-31 82 -42 85M-54 121L-23 87Q-41 114 -54 121M-61 155L-26 109Q-43 139 -61 155M-75 193L-23 128Q-55 177 -75 193M-91 231L-30 156Q-65 210 -91 231M-87 245L-41 187Q-73 232 -87 245"/>

      {/* Rust throat, cap and beak. */}
      <path fill={iris} d="M29 -31Q90 -55 113 -22Q92 -34 64 -24L69 -29L47 -24L52 -29L28 -26Z"/>
      <path fill={cornflower} d="M54 -35Q86 -44 98 -34Q87 -38 54 -35Z"/>
      <path fill={scarlet} d="M58 8L75 12L71 6Q93 16 120 2Q103 22 80 28L83 25L68 30L71 24L60 21L65 19ZM123 -14L110 -16L116 -22Z"/>
      <path fill="#ffb132" d="M78 21L105 12Q96 19 78 21Z"/>
      <circle cx="102" cy="-10" r="9" fill={paper}/>
      <circle cx="103" cy="-10" r="7.5"/>
      <circle cx="105" cy="-12" r="2" fill={paper}/>
      <path fill={paper} d="M118 -4L148 -5L126 -2Z"/>
    </g>
  );
});

type Pose = [x: number, y: number, scale: number, angle?: number];
type Block = { x: number; top: number; width: number; height: number };
type Letter = { char: string; x: number; y: number; sx: number; sy: number };
type Print = {
  type: Letter[];
  bird: Pose;
  flock: Pose[];
  museum: Pose;
  subtitle: Pose;
  date: Pose;
};

function measure(text: string) {
  return Array.from(text).reduce((w, ch) => w + letters[ch][0] + 1, 0);
}

function breakTitle(text: string, format: AdaptFormat) {
  const max = { billboard: 544, cover: 560, story: 335 }[format];
  if (measure(text) < max || text.length < 4) return [text];
  // Prefer a space near the optical centre. A single word can break like a poster.
  let best = Infinity;
  let lines = [text];
  for (let i = 1; i < text.length; i++) {
    const a = text.slice(0, i).trim();
    const b = text.slice(i).trim();
    const cost = Math.abs(measure(a) - measure(b)) + (text[i] === " " ? 0 : 125);
    if (cost < best && a && b) {
      lines = [a, b];
      best = cost;
    }
  }
  return lines;
}

function compose(lines: string[], block: Block, alignment: "left" | "center"): Letter[] {
  const { x, top, width, height } = block;
  const row = height / lines.length;
  return lines.flatMap((line, index) => {
    const advance = measure(line);
    const sx = Math.min(width / (advance + 10), (row / 100) * 1.24);
    const sy = Math.min(row * .936 / 100, sx * 1.85);
    const y = top + row * index + (row - sy * 100) / 2;
    let cursor = x + sx * 10 + (alignment === "center" ? (width - sx * (advance + 10)) / 2 : 0);
    return Array.from(line, char => {
      const start = cursor;
      cursor += sx * (letters[char][0] + 1);
      return { char, x: start, y, sx, sy };
    }).filter(glyph => glyph.char !== " ");
  });
}

function design(format: AdaptFormat, title: string): Print {
  const text = title.toUpperCase().trim().replace(/ +/g, " ");
  const lines = breakTitle(text, format);
  const stacked = lines.length > 1;
  const long = Math.min(1, Math.max(0, (measure(text) - 370) / 320));
  if (format === "billboard") {
    const span = Math.max(190, Math.min(695, measure(text) * 2.1));
    const block = { x: 35, top: stacked ? 100 : 138, width: span, height: stacked ? 340 : 304 };
    return {
      type: compose(lines, block, "left"),
      bird: [938 + long * 20 - (695 - span) * .32, 287 - long * 40, 1.29 - long * .14, -14 + long * 25],
      flock: [[524, 55, .52, -11], [459, 63, .32, -24], [400, 46, .2, -4],
        [1075, 431, .74, -25], [1038, 490, .4, -41], [1090, 522, .22, -10]],
      museum: [48, 40, 1.14],
      subtitle: [45, 547, 1.36],
      date: [640, 545, 1.14],
    };
  }
  if (format === "cover") {
    const block = { x: 27, top: 76, width: 372, height: stacked ? 172 : 122 };
    return {
      type: compose(lines, block, "center"),
      bird: [231, (stacked ? 423 : 365) + long * 7, stacked ? .96 : 1.12, stacked ? -29 : -41],
      flock: [[42, 543, .46, -13], [70, 506, .29, -24], [72, 568, .16, -12]],
      museum: [32, 22, .88],
      subtitle: [238, 60, .695],
      date: [395, 37, .62],
    };
  }
  const block = { x: 20, top: stacked ? 305 : 394, width: 297.5, height: stacked ? 206 : 117 };
  return {
    type: compose(lines, block, "center"),
    bird: [201, (stacked ? 189 : 247) - long * 38, .77 + long * .05, -30 + long * 38],
    flock: [[277, 227, .38, -19], [298, 253, .24, -26], [255, 268, .16, -28]],
    museum: [206, 42, .73],
    subtitle: [24, 548, .74],
    date: [312, 548, .585],
  };
}

// Each sheet uses a fixed, centred print bed. Only the aperture changes width.
function pose([x, y, scale, angle = 0]: Pose, middle: number) {
  return `translate(${x - middle} ${y}) rotate(${angle}) scale(${scale})`;
}

const Museum = memo(function Museum() {
  return (
    <>
      <path d="M0 0H10L21 23L32 0H42V42H32V21L21 42L10 21V42H0ZM14 0L21 5L28 0L21 15Z"/>
      <g fontSize="19" fontWeight="800" letterSpacing="-.7">
        <text x="52" y="18">Northbank</text>
        <text x="52" y="38">Museum</text>
      </g>
    </>
  );
});

const specks = Array.from({ length: 242 }, (_, i) => {
  const size = .32 + i % 9 * .113;
  return `M${(i * i * 31 + i * 67) % 157} ${(i * i * i * 7 + i * 373) % 143}h${size}l-.25 ${size}h-${size}Z`;
}).join("");

function Artwork({ format, title }: { format: AdaptFormat; title: string }) {
  const pattern = `adpt-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const layout = design(format, title);
  const middle = widths[format] / 2;
  const { stock, headline, label } = palettes[format];
  return (
    <svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"
      className="adpt-art" viewBox="-600 0 1200 600" fontFamily="Arial, Helvetica, sans-serif">
      <defs>
        <pattern id={pattern} width="157" height="143" patternUnits="userSpaceOnUse">
          <path fill={paper} d={specks} opacity=".35"/>
          <path fill={ink} d={specks} opacity=".22" transform="translate(5 42) rotate(-29 70 60)"/>
        </pattern>
      </defs>
      <rect x="-600" width="1200" height="600" fill={stock} className="adpt-color"/>
      {layout.flock.map((bird, i) => (
        <g key={i} className="adpt-scout" transform={pose(bird, middle)} fill={label}>
          <path d="M29 -3 23 -6Q18 -13 10 -9Q8 -32 -37 -46Q-15 -28 -13 -6L-48 -16L-25 0L-46 17L-12 5Q-10 21 -34 48Q2 36 10 5Q21 5 29 -3Z"/>
        </g>
      ))}
      <g className="adpt-bird" transform={pose(layout.bird, middle)}><Swallow/></g>
      <g fill={headline} fillRule="evenodd" className="adpt-color">
        {layout.type.map(({ char, x, y, sx, sy }, i) => (
          <g key={i} className="adpt-letter" transform={`translate(${x - middle} ${y}) scale(${sx} ${sy}) skewX(-5)`}>
            <path key={char} className="adpt-stamp" d={letters[char][1]}/>
          </g>
        ))}
      </g>
      <g fill={label} className="adpt-color">
        <g className="adpt-detail" transform={pose(layout.museum, middle)}><Museum/></g>
        <text className="adpt-detail" transform={pose(layout.subtitle, middle)}
          fontFamily="Georgia, 'Times New Roman', serif" fontSize="30" fontStyle="italic"
          letterSpacing="-.8">Swallows in flight</text>
        <text className="adpt-detail" transform={pose(layout.date, middle)}
          textAnchor="end" fontSize="23" letterSpacing="-.7" fontWeight="700">12 Apr – 27 Aug</text>
      </g>
      <rect x="-600" width="1200" height="600" fill={`url(#${pattern})`}/>
    </svg>
  );
}

const views: readonly AdaptView[] = ["all", ...formats];
const sample = "South Bound";

function normalise(value: string) {
  return value.normalize("NFD")
    .replace(/[’‘]/g, "'").replace(/[–—]/g, "-")
    .replace(/[^a-zA-Z0-9 &'!.\-]/g, "").slice(0, 16);
}

function FormatIcon({ view }: { view: AdaptView }) {
  const paths = {
    all: "M1 5h12v6H1zM1 14h12v5H1zM16 5h7v14h-7z",
    billboard: "M1 6h22v12H1z",
    cover: "M5 2h14v20H5zM8 2v20",
    story: "M8 2h8q2 0 2 2v16q0 2-2 2H8q-2 0-2-2V4q0-2 2-2ZM10 19h4",
  };
  return (
    <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round">
      <path d={paths[view]}/>
    </svg>
  );
}

export function Adapt({
  value, defaultValue = "Flyway", onChange, view, defaultView = "all", onViewChange, unfold = false,
}: AdaptProps) {
  const [ownTitle, setOwnTitle] = useState(() => normalise(defaultValue));
  const [ownView, setOwnView] = useState<AdaptView>(defaultView);
  const selected = view ?? ownView;
  const title = value === undefined ? ownTitle : normalise(value);
  const [opening, setOpening] = useState(unfold && selected === "all");
  const [lead, setLead] = useState<AdaptFormat>(selected === "all" ? "billboard" : selected);
  const priorTitle = useRef("Flyway");
  const beforeEdit = useRef(title);
  const help = useId();
  const controls = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!opening) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setOpening(false);
      return;
    }
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setOpening(false));
    });
    return () => cancelAnimationFrame(frame);
  }, [opening]);

  const changeTitle = (next: string) => {
    const clean = normalise(next);
    if (title === clean) return;
    if (value === undefined) setOwnTitle(clean);
    onChange?.(clean);
  };

  const pick = (next: AdaptView) => {
    setOpening(false);
    if (next === selected) return;
    if (selected === "all" && next !== "all") setLead(next);
    if (view === undefined) setOwnView(next);
    onViewChange?.(next);
  };

  const visible = opening ? "billboard" : selected;
  const comparing = title === sample;
  return (
    <section className="adpt-root" data-drawn="" aria-label="Exhibition campaign"
      onKeyDown={e => {
        if (e.key === "Escape" && !e.defaultPrevented && selected !== "all") {
          e.preventDefault();
          pick("all");
        }
      }}>
      <div className="adpt-composer">
        <div className="adpt-views" role="group" aria-label="Preview format" ref={controls}
          onKeyDown={e => {
            const current = views.indexOf(selected);
            const next = {
              ArrowRight: (current + 1) % views.length, ArrowLeft: (current + views.length - 1) % views.length,
              Home: 0, End: views.length - 1,
            }[e.key];
            if (next === undefined) return;
            e.preventDefault();
            pick(views[next]);
            controls.current?.querySelectorAll("button")[next].focus();
          }}>
          {views.map(name => (
            <button type="button" key={name} onClick={() => pick(name)}
              aria-label={names[name]} aria-pressed={selected === name}>
              <FormatIcon view={name}/>
              <span className="adpt-full">{names[name]}</span>
              <span className="adpt-short">{name === "all" ? "All" : name === "cover" ? "Book" : names[name]}</span>
            </button>
          ))}
        </div>
        <div className="adpt-stage" data-view={visible} data-opening={opening || undefined}>
          {formats.map(sheet => {
            const format = visible === "all" ? sheet : visible;
            const hidden = visible !== "all" && sheet !== lead;
            return (
              <button type="button" key={sheet} className="adpt-sheet" data-sheet={sheet}
                data-format={format} data-lead={sheet === lead || undefined} inert={hidden}
                aria-label={visible === "all" ? `Preview ${names[sheet].toLowerCase()}` : "Show all formats"}
                onClick={() => pick(visible === "all" ? sheet : "all")}>
                <Artwork format={format} title={title}/>
                <span className="adpt-binding" aria-hidden="true"/>
                <span className="adpt-story" aria-hidden="true"/>
              </button>
            );
          })}
        </div>
        <div className="adpt-tools">
          <label className="adpt-title">
            <span>Campaign title</span>
            <input type="text" value={title} autoComplete="off" maxLength={16}
              spellCheck="false" aria-describedby={help} enterKeyHint="done"
              onChange={e => changeTitle(e.currentTarget.value)}
              onFocus={e => {
                beforeEdit.current = title;
                e.currentTarget.select();
              }}
              onKeyDown={e => {
                if (e.nativeEvent.isComposing) return;
                if (e.key === "Escape") {
                  e.preventDefault();
                  changeTitle(beforeEdit.current);
                }
                if (e.key === "Enter" || e.key === "Escape") {
                  e.preventDefault();
                  e.currentTarget.blur();
                }
              }}/>
          </label>
          <span className="adpt-alt" id={help}>Up to 16 Latin letters, digits, spaces or simple punctuation. Changes appear in every format.</span>
          <button type="button" className="adpt-try" onClick={() => {
            if (!comparing) priorTitle.current = title;
            changeTitle(comparing ? priorTitle.current : sample);
          }}>
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d={comparing ? "M4 10h10a6 6 0 0 1 0 12h-2M10 4l-6 6 6 6" : "M3 7h17m-5-5 5 5-5 5M21 17H4m5 5-5-5 5-5"}/>
            </svg>
            {comparing ? "Restore title" : "Try “South Bound”"}
          </button>
        </div>
        <span className="adpt-alt" role="status">{names[selected]} · {title.trim() || "Untitled"} · Northbank Museum, Swallows in flight, 12 April to 27 August</span>
      </div>
    </section>
  );
}
