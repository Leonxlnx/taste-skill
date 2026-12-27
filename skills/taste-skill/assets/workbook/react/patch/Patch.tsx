"use client";

import {
  memo,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import "./patch.css";

export type PatchId = "fit" | "color" | "date";
export type PatchView = "original" | "all" | "kept" | PatchId;
export interface PatchDocument {
  title: string;
  /** Calendar date in YYYY-MM-DD format. */
  date: string;
  kept: readonly PatchId[];
}

/** The actual output of the kept edits, independent of the current preview. */
export interface PatchResult {
  document: PatchDocument;
  titleLayout: "fit" | "clip";
  ink: "color" | "blue";
  postmark: string;
}

export type PatchAction =
  | { type: "keep"; id: PatchId; via: "button" | "drag" }
  | { type: "remove"; id: PatchId }
  | { type: "edit"; field: "title" | "date" };

export interface PatchProps {
  value?: PatchDocument;
  defaultValue?: Partial<PatchDocument>;
  longTitle?: string;
  onChange?: (result: PatchResult, action: PatchAction) => void;
  onViewChange?: (view: PatchView, preview: PatchResult) => void;
  defaultView?: PatchView;
  defaultSeparated?: boolean;
}

const changes = [
  { id: "fit", marker: "1", kind: "Behavior", label: "Fit long titles" },
  { id: "color", marker: "2", kind: "Appearance", label: "Print in color" },
  { id: "date", marker: "!", kind: "Unexpected", label: "Postmark is a day late" },
] as const;
const ids = changes.map((item) => item.id);
const original = { title: "Copenhagen", date: "2026-06-12", kept: [] } satisfies PatchDocument;
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function dateOffset(date: string, shift: number) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return "";
  const day = new Date(date + "T00:00:00Z");
  if (Number.isNaN(day.valueOf()) || !day.toISOString().startsWith(date)) return "";
  day.setUTCDate(day.getUTCDate() + shift);
  return day.toISOString().slice(0, 10);
}

function shortDate(date: string) {
  if (!date) return "No date";
  return Number(date.slice(8)) + " " + months[Number(date.slice(5, 7)) - 1];
}

export function resolvePatch(document: PatchDocument): PatchResult {
  return {
    document,
    titleLayout: document.kept.includes("fit") ? "fit" : "clip",
    ink: document.kept.includes("color") ? "color" : "blue",
    postmark: dateOffset(document.date, document.kept.includes("date") ? 1 : 0),
  };
}

function previewIds(view: PatchView, kept: readonly PatchId[]) {
  if (view === "original") return [];
  if (view === "all") return ids;
  if (view === "kept") return kept;
  return [view];
}

type IconName = "mail" | "stack" | "flat" | "plus" | "check" | "eye" | "swap" | "back" | "move";
const Icon = memo(function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  const paths = {
    mail: <><path d="m2 6 16-4 3 12-16 4z" fill="currentColor"/><rect x="4" y="7" width="18" height="14" rx="1.7" fill="var(--pch-desk)"/><path d="M14 10v8M17 11h2M7 16h4M7 13h3"/></>,
    stack: <path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/>,
    flat: <rect x="2.5" y="5" width="19" height="14" rx="2"/>,
    plus: <path d="M5 12h14M12 5v14"/>,
    check: <path d="m4 12 5 5L20 6"/>,
    eye: <><path d="M1.8 12S5.7 5 12 5s10.2 7 10.2 7-3.9 7-10.2 7S1.8 12 1.8 12Z"/><circle cx="12" cy="12" r="3.2"/></>,
    swap: <path d="M3 8h17l-4-4M21 16H4l4 4"/>,
    back: <path d="M4 10h10a6 6 0 0 1 0 12h-2M9 5l-5 5 5 5"/>,
    move: <path d="M12 2v20M8 6l4-4 4 4M8 18l4 4 4-4M2 12h20M6 8l-4 4 4 4M18 8l4 4-4 4"/>,
  };
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  );
});

const navy = "#142f41";
const warm = "#fff1d2";
const brick = "#c54d35";
const canal = "#367f8a";
const teal = "#28616b";

// Draw a continuous street elevation. Reuse the engraved windows and roof tiles
// across buildings, varying the bays, roof profile, trim, chimneys and shopfronts.
const facades = [
  { x: -40, w: 118, y: 121, bays: 4, floors: 3, wall: "#de9260", roof: "dormer", shade: "#a7492c" },
  { x: 78, w: 102, y: 91, bays: 3, floors: 4, wall: "#b64732", roof: "gable", shade: "#853c30" },
  { x: 180, w: 136, y: 122, bays: 4, floors: 3, wall: "#efb948", roof: "dormer", shade: "#cf792b" },
  { x: 316, w: 95, y: 115, bays: 3, floors: 3, wall: "#77acaa", roof: "step", shade: teal },
  { x: 411, w: 121, y: 87, bays: 4, floors: 4, wall: "#f7e3bd", roof: "dormer", shade: "#d59e6c" },
  { x: 532, w: 122, y: 127, bays: 4, floors: 3, wall: "#d75b38", roof: "gable", shade: "#a93827" },
  { x: 654, w: 101, y: 102, bays: 3, floors: 4, wall: "#f4be49", roof: "step", shade: "#cc742e" },
  { x: 755, w: 118, y: 113, bays: 4, floors: 3, wall: "#d79079", roof: "dormer", shade: "#a64b37" },
  { x: 873, w: 88, y: 102, bays: 3, floors: 4, wall: "#94b6ae", roof: "gable", shade: teal },
] as const;

const repeat = <T,>(count: number, draw: (n: number) => T) => Array.from({ length: count }, (_, n) => draw(n));

function Townhouse({ n, prefix }: { n: number; prefix: string }) {
  const { x, w, y, bays, floors, wall, roof, shade } = facades[n]!;
  const h = 293 - y;
  const bay = (w - 14) / bays;
  const storey = (h - 39) / floors;
  const gable = roof === "step"
    ? "M0 0h9v-9h10v-10h10v-10h10v-10H" + (w - 39) + "v10h10v10h10v10h10v9h9"
    : "M0 0H9L" + w / 2 + " -45L" + (w - 9) + " 0H" + w;
  const dormers = bays - 1;
  const awning = n % 3 === 1 ? teal : n % 3 === 2 ? brick : navy;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M${w - 22} 0v-48h9v48z`} fill={brick}/>
      <path d={`M${w - 24} -46h13v-4h-13z`} fill={navy}/>
      <path d={`M${w - 14} -46v30`} stroke="#753f2e" strokeWidth="3"/>
      {roof === "dormer" && (
        <g>
          <path d={`M-2 0 6 -33H${w - 4}L${w + 1} 0Z`} fill={n % 2 ? "#35474c" : "#b64c36"}/>
          <path d={`M-2 0 6 -33H${w - 4}L${w + 1} 0Z`} fill={`url(#${prefix}-roof)`}/>
          <path d={`M5 -33h${w - 9}`} stroke={navy} strokeWidth="2.5"/>
          {repeat(dormers, (i) => (
            <g key={i} transform={`translate(${(i + 0.5) * w / dormers} -5)`}>
              <path d="M-9 0v-14L1-23l10 9V0" fill={warm}/>
              <path d="M-12-13 0-24 13-13 9-13 0-20-9-13Z" fill={navy}/>
              <path d="M-6-2v-11h5v11zm7 0v-11h5v11" fill={navy}/>
              <path d="M-8-7H8" stroke={warm}/>
            </g>
          ))}
        </g>
      )}
      <rect width={w} height={h} fill={wall}/>
      <rect width={w} height={h} fill={`url(#${prefix}-brick)`} opacity=".35"/>
      <path d={`M0 0h${w}v4H6v${h - 4}H0Z`} fill={shade}/>
      <path d={`M${w - 3} 0v${h}`} stroke={navy} strokeOpacity=".36" strokeWidth="3"/>
      <path d={`M0 1H${w}M0 ${h - 41}H${w}`} stroke={warm} strokeWidth="3"/>
      {roof !== "dormer" && (
        <g>
          <path d={gable} fill={wall} stroke={warm} strokeWidth="4"/>
          <path d={gable} transform="translate(0 -3)" fill="none" stroke={navy} strokeWidth="2"/>
          <use href={`#${prefix}-light`} transform={`translate(${w / 2 - 7} -28) scale(.8 .82)`}/>
        </g>
      )}
      {repeat(floors, (j) => (
        <g key={j}>
          {repeat(bays, (i) => {
            const px = 7 + (i + 0.5) * bay - 9;
            const py = 5 + storey * j + (storey - 29) / 2;
            return (
              <g key={i} transform={`translate(${px} ${py})`}>
                <path d="M-1 0h21v27H-1z" fill={shade}/>
                <use href={`#${prefix}-light`}/>
                {(n + j + i) % 4 === 1 && <path d="M2 4h6v5H2zm9 0h5v5h-5z" fill={warm} opacity=".7"/>}
                {(n === 1 || n === 5) && j === floors - 1 && (
                  <path d="M-2 22h22v4H-2zM1 22l1-5 3 4 3-5 3 5 3-4 2 5" fill="#355b3d"/>
                )}
              </g>
            );
          })}
          {n % 2 === 0 && j === 0 && <path d={`M5 ${storey + 1}h${w - 7}`} stroke={warm} strokeWidth="2"/>}
        </g>
      ))}
      <g transform={`translate(0 ${h - 38})`}>
        <rect x="4" width={w - 8} height="38" fill={shade}/>
        {repeat(bays, (i) => (
          <g key={i} transform={`translate(${7 + i * bay} 7)`}>
            <path d={`M2 31V6Q2 0 ${bay / 2} 0T${bay - 2} 6V31`} fill={navy} stroke={warm} strokeWidth="1.4"/>
            <path d={`M3 13h${bay - 6}M${bay / 2} 4V31`} stroke={warm} strokeWidth="1"/>
          </g>
        ))}
        <path d={`M0 0h${w}v8H0Z`} fill={awning}/>
        <path d={`M${w * .25} 4h${w * .5}`} stroke={warm} strokeDasharray="1 1 3 1 2 2 2 1" strokeWidth="2.5"/>
        {repeat(10, (i) => (
          <path
            key={i}
            d={`M${5 + i * (w - 10) / 10} 9h${(w - 10) / 10 + .5}l-3 10v4h-${(w - 10) / 10 + .5}v-4z`}
            fill={i % 2 && n % 3 !== 0 ? warm : awning}
          />
        ))}
      </g>
    </g>
  );
}

function Schooner() {
  return (
    <g>
      {/* Standing rigging and the two tapered spars. */}
      <path d="M93 336 285 22l71 303M267 322 285 22l251 68-72 243M302 323l234-233 171 218M540 333 536 90l219 206M95 339 285 51 500 324M185 340 286 89l41 234"
        fill="none" stroke={navy} strokeWidth="1.6"/>
      <path d="M289 54 100 336m188-253 247 37 215 178M250 325l36-192 33 192M506 325l30-182 30 180M129 338l158-215M393 336 535 128l94 191"
        fill="none" stroke={navy} strokeWidth="1.2"/>
      <path d="M276 332 283 16h4l-2 316zM528 333l6-252h4l-1 252Z" fill={navy}/>
      <path d="M282 327l4-228m248 226 3-192" fill="none" stroke="#c27f3c" strokeWidth="2.6"/>
      <path d="M287 21Q263 14 249 24T205 26Q224 37 245 37L223 58Q244 61 259 54T287 51Z" fill="#d53e26"/>
      <path d="M287 36Q266 31 251 40T229 43M266 20 265 52" stroke={warm} strokeWidth="4.5" fill="none"/>
      <path d="M537 83Q506 73 477 91l60-1" fill={brick}/>
      <path d="M98 316 271 168M287 181l232 105M542 223 721 295" fill="none" stroke={navy} strokeWidth="5"/>
      <path d="m99 311 166-147-4 11-27 21-4 6-14 8-20 21-23 13-37 34-18 17Zm197-125 222 101-26-4-6-4-19-3-39-21-26-8-49-25-24-9-29-18ZM547 224l172 72-22-3-16-2-29-12-43-13-41-22Z"
        fill={warm} stroke={navy} strokeWidth="1.5"/>
      <path d="M133 272l6 8m28-37 6 7m31-37 4 6m25-33 5 6m101 15-3 8m41 8-3 8m42 11-3 8m42 10-4 7m34 6-2 8m86-48-2 8m38 10-2 8m33 6-1 8m34 5-3 8"
        fill="none" stroke={navy} strokeWidth="1.8"/>
      <path d="M241 317 283 130 310 317M499 318l34-137 31 137" stroke={navy} strokeWidth="2.8" fill="none"/>
      {repeat(22, (i) => (
        <path key={i} d={`M${281 - i * 1.9} ${137 + i * 8}h${5 + i * 3.03}M${531 - i * 1.5} ${187 + i * 6}h${4 + i * 2.85}`} stroke={navy} strokeWidth=".95"/>
      ))}
      {/* The wheelhouse, saloon, railing and bowsprit. */}
      <path d="M82 338 67 276 78 273 94 331m493-13 180-29 1 5-154 32" fill={navy}/>
      <path d="M132 332v-55h92v55m86-5v-31h143v31" fill={warm} stroke={navy} strokeWidth="4"/>
      <path d="M123 276h107v6H123zM303 294h160v7H303z" fill={navy}/>
      {repeat(5, (i) => <rect key={i} x={140 + i * 16} y="287" width="12" height="17" rx="1" fill={teal}/>)}
      {repeat(7, (i) => <rect key={i} x={317 + i * 19} y="306" width="13" height="10" rx="1" fill={navy}/>)}
      <path d="M84 311Q360 323 655 298M81 316Q359 330 653 304" stroke={navy} strokeWidth="1.6" fill="none"/>
      {repeat(24, (i) => <path key={i} d={`M${88 + 24 * i} ${312 + .78 * i - .058 * i * i}v17`} stroke={navy} strokeWidth="2"/>)}
      <path d="M68 322Q401 338 679 304L636 335Q608 373 562 381H145Q100 379 77 351Z" fill={navy}/>
      <path d="M71 326Q384 346 668 310L650 322Q390 353 76 334Z" fill={warm}/>
      <path d="M108 369Q328 378 598 367L568 381H145Z" fill={brick}/>
      <path d="M91 343Q334 358 610 335" fill="none" stroke="#407384" strokeWidth="2"/>
      {repeat(14, (i) => <circle key={i} cx={127 + i * 34} cy={350 + 1.55 * i - .138 * i * i} r="3.3" fill={warm}/>)}
      <circle cx="204" cy="315" r="12" fill={navy} stroke={warm} strokeWidth="5.6"/>
      <circle cx="204" cy="315" r="12" fill="none" stroke={brick} strokeDasharray="9.42 9.42" strokeWidth="6"/>
      <path d="M643 325Q684 324 718 301M68 338Q13 328-9 298" fill="none" stroke={navy} strokeWidth="2"/>
    </g>
  );
}

// The two print impressions are instances of the same drawing. The sheet's
// ink attribute controls the wipe without reconciling the street on every edit.
const Harbor = memo(function Harbor() {
  const prefix = "pch" + useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const ref = (part: string) => `url(#${prefix}-${part})`;
  return (
    <svg className="pch-harbor" aria-hidden="true" viewBox="0 0 900 440" preserveAspectRatio="xMidYMid slice">
      <defs>
        <g id={prefix + "-light"}>
          <rect width="18" height="25" fill={warm}/>
          <path d="M2 2h6v7H2zm8 0h6v7h-6zM2 11h6v12H2zm8 0h6v12h-6z" fill={navy}/>
          <path d="M2 20 8 14v9H2zm8-5 6-4v12h-6Z" fill="#709394"/>
          <path d="M1 17h16" stroke={warm} strokeWidth="1"/>
          <path d="M-2 25h22" stroke={warm} strokeWidth="2.3"/>
        </g>
        <pattern id={prefix + "-roof"} width="7" height="6" patternUnits="userSpaceOnUse">
          <path d="M0 5h7M2 0v5" fill="none" stroke={navy} strokeWidth="1.1" opacity=".58"/>
          <path d="M4 1v3" stroke={warm} opacity=".48"/>
        </pattern>
        <pattern id={prefix + "-brick"} width="38" height="26" patternUnits="userSpaceOnUse">
          <path d="M0 6h9M4 9h11m7 10h10m-7 3h7" stroke={navy} opacity=".45"/>
          <path d="M19 11h6M5 22h8" stroke={warm}/>
        </pattern>
        <filter id={prefix + "-blue"} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values=".267 .895 .09 0 -.16  .247 .827 .084 0 -.058  .191 .639 .065 0 .11  0 0 0 1 0"/>
        </filter>
        <g id={prefix + "-quay"}>
          {facades.map((house, n) => <Townhouse key={house.x} n={n} prefix={prefix}/>)}
          <path d="M0 290H900v19H0z" fill={navy}/>
          <path d="M0 291H900M0 296H900" stroke={warm} strokeWidth="2"/>
          {repeat(27, (i) => <path key={i} d={`M${i * 34} 306v-8`} stroke={warm} opacity=".68"/>)}
          {repeat(12, (i) => {
            const x = 14 + i * 78;
            return (
              <g key={i}>
                <path d={`M${x} 288v-28`} stroke={navy} strokeWidth="2"/>
                <path d={`M${x - 26} 265l26-11 26 11v3h-52Z`} fill={i % 2 ? warm : brick}/>
                <circle cx={x - 9} cy="278" r="3.3" fill={navy}/>
                <path d={`M${x - 13} 293v-10h8v10m9-1v-8h8v8`} fill={navy}/>
              </g>
            );
          })}
        </g>
        <g id={prefix + "-scene"}>
          <rect width="900" height="440" fill="#89c3d0"/>
          <path d="M-12 41H119L91 36H53Q43 23 25 29Q17 16-12 24ZM399 28h83l-12-5-21-1-8-5-13 2-6 5ZM706 59H915V28Q891 11 875 35Q848 29 834 47L766 50Z" fill={warm}/>
          <g fill={navy}>
            <path d="M621 42q15-9 24 1 12-15 29-10-19 2-28 15-13-10-25-6ZM605 24q9-4 16 3 8-9 18-6-11 0-18 10-8-7-16-7ZM677 56q9-7 17-1 7-10 17-9-9 4-16 13-8-6-18-3Z"/>
          </g>
          <use href={"#" + prefix + "-quay"}/>
          <rect y="308" width="900" height="132" fill={canal}/>
          <use href={"#" + prefix + "-quay"} transform="translate(0 532) scale(1 -.73)" opacity=".37"/>
          {repeat(62, (i) => (
            <path key={i} d={`M${(i * 47) % 1051 - 120} ${311 + (i * 23) % 128}l${25 + (i * 41) % 180} -1 -26 ${2 + i % 5}h-48Z`}
              fill={i % 3 ? canal : teal} opacity=".88"/>
          ))}
          <path d="M108 374h526l-65 10 40 4-122 5 33 3-63 7 21 5-124-2-27 6-74-8-69 1 36-9-88-3 21-6-94-4Z" fill={navy} opacity=".9"/>
          <path d="M728 325h138v-15h-75v-13h-35v13h-22Z" fill={warm} stroke={navy} strokeWidth="2"/>
          <path d="M712 320h182l-29 20H740Z" fill={navy}/>
          <path d="M744 315h87M761 304h24" stroke={teal} strokeWidth="5" strokeDasharray="7 2"/>
          <path d="M719 325h160" stroke={brick} strokeWidth="4"/>
          <Schooner/>
          {repeat(56, (i) => {
            const x = (137 * i) % 966 - 24;
            const y = 384 + (i * 31) % 56;
            return <path key={i} d={`M${x} ${y}l${12 + (i * 17) % 73} -1-12 ${2 + i % 3}Z`} fill={[canal, warm, teal, "#7eb6b6", navy][i % 5]}/>;
          })}
          <path d="M3 334h51l-19 4H0m613 31 92-3-42 6h-61m144-12 121-4-24 5h-55l10 3-91-1m83 14 100-1-39 4h-41Z" fill={warm}/>
        </g>
      </defs>
      <use href={"#" + prefix + "-scene"} filter={ref("blue")}/>
      <use className="pch-colors" href={"#" + prefix + "-scene"}/>
    </svg>
  );
});

function Lettering({ title, fit }: { title: string; fit: boolean }) {
  const text = useRef<SVGTextElement>(null);
  const [width, setWidth] = useState(0);
  const visible = title.trim().toUpperCase();
  useLayoutEffect(() => {
    setWidth(text.current?.getComputedTextLength?.() ?? 0);
  }, [visible]);
  // Measure the actual system font. This is the behavior under review.
  const stretch = fit && width > 838 ? 838 / width : 1;
  return (
    <svg aria-hidden="true" className="pch-lettering" viewBox="0 0 854 113">
      <g transform="translate(427 56)">
        <text ref={text} y="39" textAnchor="middle" fill={navy} stroke={navy} strokeWidth="2.6"
          style={{ transform: "scaleX(" + stretch + ")" }}>{visible}</text>
      </g>
    </svg>
  );
}

function Postmark({ date }: { date: string }) {
  const id = "pch-mark-" + useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg aria-hidden="true" viewBox="0 0 180 180" className="pch-mark">
      <defs>
        <path id={id + "-top"} d="M30 90a60 60 0 1 1 120 0"/>
        <path id={id + "-bottom"} d="M17 90a73 73 0 0 0 146 0"/>
      </defs>
      <g fill="none" stroke="currentColor">
        <circle cx="90" cy="90" r="82" strokeWidth="4.5"/>
        <circle cx="90" cy="90" r="76.5" strokeWidth="1.5"/>
        <path d="M42 67a54 54 0 0 1 96 0M42 113a54 54 0 0 0 96 0M19 69h142M19 111h142" strokeWidth="3"/>
      </g>
      <g textAnchor="middle" fill="currentColor">
        <text fontSize="18" letterSpacing="2.3"><textPath href={"#" + id + "-top"} startOffset="50%">KØBENHAVN</textPath></text>
        <text fontSize="18" letterSpacing="4"><textPath href={"#" + id + "-bottom"} startOffset="50%">DANMARK</textPath></text>
        <text x="90" y="101" fontSize="32" letterSpacing="-1">{date ? shortDate(date).toUpperCase() : "—"}</text>
        <text x="90" y="133" fontSize="17" letterSpacing="2">{date.slice(0, 4)}</text>
        <path d="m90 38 3.8 8.5 9.2 1-7 6.1 2.2 9-8.2-4.9-8.2 4.9 2.2-9-7-6.1 9.2-1Z"/>
        <circle cx="35" cy="121" r="3.3"/><circle cx="145" cy="121" r="3.3"/>
      </g>
    </svg>
  );
}

interface PieceProps {
  change: (typeof changes)[number];
  raised: boolean;
  hovered: boolean;
  isolated: boolean;
  onKeep: () => void;
  onInspect: () => void;
  onHover: (over: boolean) => void;
  children: ReactNode;
}

interface Grip {
  pointer: number;
  clientX: number;
  clientY: number;
  x: number;
  y: number;
  angle: number;
  // Inverse of the postcard rotation, so dragging follows the screen axes.
  a: number;
  b: number;
  moved: boolean;
  landed: boolean;
}

function Piece({ change, raised, hovered, isolated, onKeep, onInspect, onHover, children }: PieceProps) {
  const grip = useRef<Grip | null>(null);
  const blockClick = useRef(false);
  const [motion, setMotion] = useState<{ style: CSSProperties; landed: boolean } | null>(null);

  function grab(e: ReactPointerEvent<HTMLButtonElement>) {
    if (!raised || e.button !== 0 || !e.isPrimary || grip.current) return;
    const piece = e.currentTarget;
    const sheet = piece.parentElement?.parentElement;
    if (!sheet) return;
    const transform = new DOMMatrixReadOnly(getComputedStyle(piece).transform);
    const inverse = new DOMMatrixReadOnly(getComputedStyle(sheet).transform).inverse();
    grip.current = {
      pointer: e.pointerId, clientX: e.clientX, clientY: e.clientY,
      x: transform.e, y: transform.f, angle: Math.atan2(transform.b, transform.a),
      a: inverse.a, b: inverse.b, moved: false, landed: false,
    };
    blockClick.current = false;
    piece.setPointerCapture(e.pointerId);
  }

  function drag(e: ReactPointerEvent<HTMLButtonElement>) {
    const start = grip.current;
    if (!start || e.pointerId !== start.pointer) return;
    const dx = e.clientX - start.clientX;
    const dy = e.clientY - start.clientY;
    if (!start.moved && Math.hypot(dx, dy) < 4) return;
    start.moved = true;
    blockClick.current = true;
    const x = start.x + start.a * dx - start.b * dy;
    const y = start.y + start.b * dx + start.a * dy;
    const delta = Math.hypot(x, y);
    const span = Math.max(1, Math.hypot(start.x, start.y));
    start.landed = delta < Math.max(12, span * (start.landed ? 0.67 : 0.48));
    const angle = start.angle * Math.min(delta / span, 1);
    const transform = start.landed ? "none" : `translate(${x}px, ${y}px) rotate(${angle}rad)`;
    setMotion({ style: { transform }, landed: start.landed });
  }

  function release(pointer: number, commit: boolean) {
    const start = grip.current;
    if (!start || start.pointer !== pointer) return;
    grip.current = null;
    if (!commit) blockClick.current = true;
    setMotion(null);
    if (commit && raised && start.landed) {
      onHover(false);
      onKeep();
    }
  }

  return (
    <div className={"pch-slot pch-" + change.id} data-raised={raised} data-hovered={hovered && raised}
      data-moving={!!motion} data-landed={motion?.landed ?? false}>
      <div className="pch-socket" aria-hidden="true"/>
      <button
        type="button" className="pch-piece" style={motion?.style}
        disabled={!raised} aria-hidden={!raised}
        aria-label={isolated ? "Show all changes on postcard" : "Inspect on postcard, " + change.label}
        aria-pressed={isolated}
        onPointerDown={grab} onPointerMove={drag}
        onPointerUp={(e) => release(e.pointerId, true)}
        onPointerCancel={(e) => release(e.pointerId, false)}
        onLostPointerCapture={(e) => release(e.pointerId, false)}
        onKeyDown={(e) => {
          if (e.key === "Escape" && grip.current) {
            release(grip.current.pointer, false);
            e.stopPropagation();
          }
        }}
        onClick={(e) => {
          if (e.detail !== 0 && blockClick.current) return;
          onHover(false);
          onInspect();
        }}
        onPointerEnter={() => onHover(true)} onPointerLeave={() => onHover(false)}
        onFocus={() => onHover(true)} onBlur={() => onHover(false)}
      >
        {children}
        <span className="pch-pin" aria-hidden="true">{motion?.landed ? <Icon name="check"/> : change.marker}</span>
      </button>
    </div>
  );
}

function Imprint() {
  return (
    <svg aria-hidden="true" className="pch-imprint" viewBox="0 0 850 60">
      <rect x="3" y="17" width="36" height="26" fill="#c73524"/>
      <path d="M17 17v26M3 30h36" stroke={warm} strokeWidth="4"/>
      <text x="53" y="38" fill={navy} fontSize="21" fontWeight="800" letterSpacing="4">NYHAVN, DENMARK</text>
      <g fill="none" stroke="var(--pch-red)" strokeWidth="2.2">
        {repeat(4, (i) => (
          <path key={i} d={`M433 ${17 + 9 * i}q19-9 38 0t38 0 38 0 38 0 38 0 38 0 38 0 38 0`}/>
        ))}
      </g>
    </svg>
  );
}

const viewOptions = [
  { view: "original", title: "Original" },
  { view: "all", title: "All changes" },
  { view: "kept", title: "Kept" },
] as const;

// Add local arrow navigation without trapping Tab or intercepting text editing.
function moveFocus(e: ReactKeyboardEvent<HTMLDivElement>, selector: string, across = false) {
  if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || !(e.target instanceof HTMLButtonElement)) return;
  const forward = e.key === (across ? "ArrowRight" : "ArrowDown");
  const backward = e.key === (across ? "ArrowLeft" : "ArrowUp");
  if (!forward && !backward && e.key !== "Home" && e.key !== "End") return;
  const buttons = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>(selector));
  const index = buttons.indexOf(e.target);
  if (index === -1) return;
  e.preventDefault();
  const next = e.key === "Home" ? 0 : e.key === "End" ? buttons.length - 1
    : (index + (forward ? 1 : -1) + buttons.length) % buttons.length;
  buttons[next]?.focus();
  if (across) buttons[next]?.click();
}

export function Patch({
  value, defaultValue, onChange, onViewChange, defaultView = "all", defaultSeparated = true,
  longTitle = "Visit Copenhagen",
}: PatchProps) {
  const [local, setLocal] = useState<PatchDocument>(() => ({ ...original, ...defaultValue }));
  const card = value ?? local;
  const [view, setView] = useState<PatchView>(defaultView);
  const [expanded, setExpanded] = useState(defaultSeparated);
  const [hover, setHover] = useState<PatchId | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const previousTitle = useRef(original.title);
  const titleId = useId();
  const headingId = useId();
  const visible = previewIds(view, card.kept);
  const preview = resolvePatch({ ...card, kept: visible });
  const pending = visible.filter((id) => !card.kept.includes(id));
  const separated = expanded && pending.length > 0;
  const allKept = ids.every((id) => card.kept.includes(id));
  const isolated = changes.find((item) => item.id === view);
  const date = dateOffset(card.date, 0);
  const nextDate = dateOffset(card.date, 1);
  const isLong = card.title === longTitle;

  function inspect(next: PatchView, document = card) {
    setView(next);
    setHover(null);
    const showing = previewIds(next, document.kept);
    onViewChange?.(next, resolvePatch({ ...document, kept: showing }));
  }

  function update(next: PatchDocument, action: PatchAction) {
    if (value === undefined) setLocal(next);
    onChange?.(resolvePatch(next), action);
  }

  function keep(id: PatchId, via: "drag" | "button") {
    const added = !card.kept.includes(id);
    const kept = added ? [...card.kept, id] : card.kept.filter((key) => key !== id);
    const next = { ...card, kept };
    const label = changes.find((item) => item.id === id)?.label;
    setAnnouncement((added ? "Kept. " : "Removed. ") + label + ". " + kept.length + " of 3 kept.");
    setHover(null);
    update(next, added ? { type: "keep", id, via } : { type: "remove", id });
    if (view === "original" || isolated || (view === "all" && kept.length === ids.length)) {
      inspect("kept", next);
    }
  }

  function tryTitle() {
    if (!isLong) previousTitle.current = card.title;
    update({ ...card, title: isLong ? previousTitle.current : longTitle }, { type: "edit", field: "title" });
  }

  const status = view === "kept"
    ? card.kept.length ? "Only the changes you kept are applied." : "No edits kept yet. This is the original."
    : view === "original" ? "The original postcard has no changes."
    : allKept ? "All three changes are in your postcard."
    : view === "fit" && !isLong ? "Try a longer title to see how it fits."
    : separated ? "Drag a piece into place to keep it."
    : "Select Keep to add an edit to your postcard.";

  return (
    <div className="pch-root" onKeyDown={(e) => {
      if (e.key === "Escape" && isolated && !(e.target instanceof HTMLInputElement)) inspect("all");
    }}>
      <div className="pch-work">
        <section className="pch-editor" aria-label="Postcard editor">
          <header className="pch-toolbar">
            <div className="pch-name"><Icon name="mail" size={27}/>Postcard editor</div>
            {!allKept && (
              <button type="button" className="pch-lift" onClick={() => {
                if (!pending.length) inspect("all");
                setExpanded(!separated);
              }}>
                <Icon name={separated ? "flat" : "stack"}/>{separated ? "Lay flat" : "Lift changes"}
              </button>
            )}
          </header>
          <div className="pch-stage">
            <div className="pch-sheet" data-separated={separated} data-view={view} data-ink={preview.ink}
              onKeyDown={(e) => moveFocus(e, ".pch-piece:enabled")}>
              <span className="pch-sr" role="status">
                {isolated?.label ?? viewOptions.find((v) => v.view === view)?.title}.
                {card.title}. {preview.titleLayout === "fit" ? "Title fits the paper." : "Fixed size title."}
                {preview.ink === "color" ? "Color print." : "Blue print."} Postmark {preview.postmark || "undated"}.
              </span>
              <Imprint/>
              {changes.map((change) => {
                const { id } = change;
                return (
                  <Piece key={id} change={change} raised={separated && pending.includes(id)}
                    hovered={hover === id} isolated={view === id}
                    onHover={(over) => setHover((last) => over ? id : last === id ? null : last)}
                    onKeep={() => keep(id, "drag")}
                    onInspect={() => inspect(view === id ? "all" : id)}>
                    {id === "fit" && <Lettering title={card.title} fit={preview.titleLayout === "fit"}/>}
                    {id === "color" && <Harbor/>}
                    {id === "date" && <Postmark date={preview.postmark}/>}
                  </Piece>
                );
              })}
            </div>
          </div>
          <div className="pch-fields">
            <div className="pch-field">
              <div className="pch-title-line">
                <label htmlFor={titleId}>Title</label>
                <button type="button" className="pch-try" onClick={tryTitle}>
                  <Icon name="swap" size={15}/>{isLong ? "Restore title" : "Try long title"}
                </button>
              </div>
              <input type="text" id={titleId} maxLength={28} autoComplete="off" placeholder="Add a title"
                value={card.title} onChange={(e) => update({ ...card, title: e.target.value }, { type: "edit", field: "title" })}/>
            </div>
            <label className="pch-field">
              <span>Postmark date</span>
              <input type="date" min="1900-01-01" max="2099-12-31"
                value={date} onChange={(e) => update({ ...card, date: e.target.value }, { type: "edit", field: "date" })}/>
            </label>
          </div>
        </section>
        <section className="pch-review" aria-labelledby={headingId}>
          <h2 id={headingId}>Review changes</h2>
          <div className="pch-views" role="group" aria-label="Preview version"
            onKeyDown={(e) => moveFocus(e, "button", true)}>
            {viewOptions.map((option) => (
              <button key={option.view} type="button" aria-pressed={option.view === view}
                onClick={() => inspect(option.view)}>
                {option.title}{option.view === "kept" && <span className="pch-count">{card.kept.length}</span>}
              </button>
            ))}
          </div>
          <div className="pch-changes" onKeyDown={(e) => moveFocus(e,
            e.target instanceof Element && e.target.matches(".pch-keep") ? ".pch-keep" : ".pch-isolate"
          )}>
            {changes.map((change) => {
              const { id, kind, marker, label } = change;
              const kept = card.kept.includes(id);
              const selected = id === view;
              return (
                <div key={id} className="pch-row" data-id={id} data-selected={selected}
                  data-linked={hover === id} data-kept={kept}
                  onPointerEnter={() => setHover(id)} onPointerLeave={() => setHover(null)}
                  onFocus={() => setHover(id)} onBlur={() => setHover(null)}>
                  <span className="pch-index" aria-hidden="true">{marker}</span>
                  <button type="button" className="pch-isolate" aria-pressed={selected}
                    aria-label={selected ? "Show all changes" : "View alone, " + label}
                    onClick={() => inspect(selected ? "all" : id)}>
                    <span className="pch-kind">{kind}{id === "date" ? " date" : ""}</span>
                    <strong>{id !== "date" ? label : date
                      ? <>{shortDate(date)} <span className="pch-arrow">→</span> {shortDate(nextDate)}</>
                      : "Choose a date"}</strong>
                    <span className="pch-alone">
                      <Icon name={selected ? "back" : "eye"} size={16}/>
                      {selected ? "Show all" : "View alone"}
                    </span>
                  </button>
                  <button type="button" className="pch-keep" aria-pressed={kept}
                    aria-label={(kept ? "Remove " : "Keep ") + label}
                    title={kept ? "Remove this change" : "Keep this change"}
                    onClick={() => keep(id, "button")}>
                    <Icon name={kept ? "check" : "plus"} size={16}/>
                    <span>{kept ? "Kept" : "Keep"}</span>
                  </button>
                </div>
              );
            })}
          </div>
          <div className="pch-help">
            <Icon name={separated ? "move" : "eye"} size={20}/><span>{status}</span>
          </div>
          <span className="pch-sr" role="status">{announcement}</span>
        </section>
      </div>
    </div>
  );
}
