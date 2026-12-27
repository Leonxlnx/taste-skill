"use client";

import { memo, useEffect, useId, useReducer, useRef, useState } from "react";
import "./replay.css";

export type RetryPolicy = "new" | "reuse";

export interface Delivery {
  readonly key: string;
  readonly jobId: string;
  readonly response: "timeout" | "created" | "reused";
}

export interface ReplayResult {
  readonly policy: RetryPolicy;
  readonly deliveries: readonly [Delivery, Delivery];
  readonly jobIds: readonly string[];
}

export interface ReplayProps {
  initialPolicy?: RetryPolicy;
  headingAs?: "h1" | "h2" | "h3";
  onHandoff?: (result: ReplayResult) => void;
}

// The photo and account stay fixed. A job and its key are saved together,
// even if the caller never receives the response.
function deliver(history: readonly Delivery[], key: string): Delivery {
  const prior = history.find((delivery) => delivery.key === key);
  if (prior) return { key, jobId: prior.jobId, response: "reused" };
  const jobId = "job_" + (718 + new Set(history.map((item) => item.jobId)).size);
  return { key, jobId, response: history.length ? "created" : "timeout" };
}

const retryKeys = { new: "press-42", reuse: "press-41" } as const;
const original = deliver([], retryKeys.reuse);

function replay(policy: RetryPolicy): ReplayResult {
  const next = deliver([original], retryKeys[policy]);
  return {
    policy,
    deliveries: [original, next],
    jobIds: Array.from(new Set([original.jobId, next.jobId])),
  };
}

type Phase = "sending" | "printing" | "timeout" | "retrying" | "matching" | "duplicate" | "done";
interface Scene {
  phase: Phase;
  run: number;
  selected: RetryPolicy;
  result: ReplayResult | null;
}

type Action =
  | { type: "choose"; policy: RetryPolicy }
  | { type: "retry" | "startOver" | "advance" };

function initialScene(selected: RetryPolicy): Scene {
  return { selected, phase: "timeout", run: 0, result: null };
}

function isPlaying(scene: Scene) {
  return scene.phase !== "done" && (scene.phase !== "timeout" || scene.result !== null);
}

function change(scene: Scene, action: Action): Scene {
  if (action.type === "advance") {
    switch (scene.phase) {
      case "sending": return { ...scene, phase: "printing" };
      case "printing": return { ...scene, phase: "timeout" };
      case "timeout": return scene.result ? { ...scene, phase: "retrying" } : scene;
      case "retrying": return { ...scene, phase: scene.result?.jobIds.length === 2 ? "duplicate" : "matching" };
      case "matching":
      case "duplicate": return { ...scene, phase: "done" };
      case "done": return scene;
    }
  }
  if (isPlaying(scene)) return scene;
  if (action.type === "choose") return { ...scene, selected: action.policy };
  const retry = action.type === "retry";
  return {
    ...scene,
    run: scene.run + 1,
    phase: retry && scene.phase === "timeout" ? "retrying" : "sending",
    result: retry ? replay(scene.selected) : null,
  };
}

const dwell: Record<Phase, number> = {
  sending: 300, printing: 1240, timeout: 850, retrying: 370,
  matching: 620, duplicate: 1320, done: 0,
};

function narrative({ phase, result }: Scene): [string, string] {
  switch (phase) {
    case "sending": return ["Sending the photo", "Your app asks the print server for one copy."];
    case "printing": return ["The server saved the job", "The printer starts while your app waits for a reply."];
    case "timeout": return ["The request timed out", "The server saved your print job under key " + original.key + ". Your app got no reply."];
    case "retrying": return ["Retrying the request", result?.policy === "reuse"
      ? "Your app sends the same photo with the original idempotency key."
      : "Your app sends the same photo with a new idempotency key."];
    case "matching": return ["The key matches", "The server finds the original job and returns its saved result."];
    case "duplicate": return ["A second job starts", "The server sees a new key and prints another copy."];
    case "done": return result?.jobIds.length === 2
      ? ["The photo printed twice", "The new key made the retry look like a separate print job."]
      : ["The photo printed once", "The server recognized the key and returned the original job."];
  }
}

function Glyph({ kind }: { kind: "restart" | "retry" | "log" | "request" | "photo" | "arrow" }) {
  const paths = {
    restart: "M3 11a9 9 0 1 1 2.4 7M3 4v7h7",
    retry: "M3 17h11.5a6 6 0 0 0 0-12H12M8 12l-5 5 5 5",
    log: "m7 6-6 6 6 6m10-12 6 6-6 6m-3-15-4 18",
    request: "M12 2v13m-5-5 5 5 5-5M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4",
    photo: "M4 3.5h16a1.5 1.5 0 0 1 1.5 1.5v14a1.5 1.5 0 0 1-1.5 1.5H4A1.5 1.5 0 0 1 2.5 19V5A1.5 1.5 0 0 1 4 3.5ZM3 17l5-5 4 4 4.5-5 5 5M12.5 8a1 1 0 1 1-2 0 1 1 0 0 1 2 0",
    arrow: "m6 9 6 6 6-6",
  };
  return (
    <svg className="rpy-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[kind]} />
    </svg>
  );
}

function Trace({ scene, deliveries }: { scene: Scene; deliveries: readonly Delivery[] }) {
  return (
    <div className="rpy-trace">
      <div className="rpy-endpoint"><code>POST /print-jobs</code><span>regatta.jpg</span></div>
      {deliveries.map((item, index) => (
        <div className="rpy-entry" key={index}>
          <div className="rpy-sent">
            <strong>{index === 0 ? "Original" : "Retry"}</strong>
            <code>Idempotency-Key: {item.key}</code>
          </div>
          <div className="rpy-received">
            {item.response === "reused" ? "Found" : "Saved"} <code>{item.jobId}</code>
            {" · "}
            {index === 0
              ? scene.phase === "printing" ? "Waiting for reply" : "Client timed out"
              : scene.phase !== "done" ? "Reply in transit" : <>Client received <code>{item.jobId}</code></>}
          </div>
        </div>
      ))}
      {scene.phase === "sending" || scene.phase === "retrying" ? <div className="rpy-entry">Sending request…</div> : null}
    </div>
  );
}

export function Replay({ initialPolicy = "new", headingAs: Title = "h2", onHandoff }: ReplayProps) {
  const [scene, dispatch] = useReducer(change, initialPolicy, initialScene);
  const [expanded, setExpanded] = useState(false);
  const deliveredRun = useRef(0);
  const id = useId();
  const playing = isPlaying(scene);
  const { phase, result } = scene;

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => dispatch({ type: "advance" }), dwell[phase]);
    return () => clearTimeout(timer);
  }, [phase, playing]);

  useEffect(() => {
    if (phase !== "done" || !result || deliveredRun.current === scene.run) return;
    deliveredRun.current = scene.run;
    onHandoff?.(result);
  }, [phase, result, scene.run, onHandoff]);

  const received = phase === "duplicate" || phase === "matching" || phase === "done" ? result : null;
  const deliveries = received?.deliveries ?? (phase === "sending" ? [] : [original]);
  const jobs = received?.jobIds.length ?? deliveries.length;
  const [title, caption] = narrative(scene);
  const [beforeKey, afterKey] = caption.split(original.key);
  const summary = deliveries.length + (deliveries.length === 1 ? " request delivered" : " requests delivered")
    + ", " + jobs + (jobs === 1 ? " print job" : " print jobs");

  return (
    <section className="rpy-root" aria-labelledby={id + "-title"} data-phase={phase}
      data-double={jobs === 2} data-playing={playing}>
      <div className="rpy-composition">
        <header className="rpy-head">
          <Title id={id + "-title"} className="rpy-title">{title}</Title>
          <p className="rpy-caption" key={phase}>
            {beforeKey}{afterKey !== undefined && <><code>{original.key}</code>{afterKey}</>}
          </p>
        </header>
        <div className="rpy-stage" aria-hidden="true">
          <Printer />
        </div>
        <div className="rpy-stats" aria-hidden="true">
          <span><Glyph kind="request" /><b key={deliveries.length}>{deliveries.length}</b> {deliveries.length === 1 ? "request delivered" : "requests delivered"}</span>
          <span><Glyph kind="photo" /><b key={jobs}>{jobs}</b> {jobs === 1 ? "print job" : "print jobs"}</span>
        </div>
        <span className="rpy-sr" role="status" aria-atomic="true">
          {playing ? phase === "timeout" ? "First request timed out. Retrying." : "Running the simulation." : title + ". " + caption + " " + summary + "."}
        </span>
        <div className="rpy-controls">
          <fieldset className="rpy-picker" disabled={playing}>
            <legend className="rpy-sr">Idempotency key for the retry</legend>
            {(["new", "reuse"] as const).map((policy) => (
              <label key={policy} className="rpy-option">
                <input type="radio" name={id + "-policy"} value={policy}
                  aria-label={policy === "new" ? "New key" : "Same key"}
                  aria-describedby={id + "-" + policy}
                  checked={scene.selected === policy}
                  onChange={() => dispatch({ type: "choose", policy })} />
                <span>
                  {policy === "new" ? "New key" : "Same key"}
                  <code id={id + "-" + policy}>{retryKeys[policy]}</code>
                </span>
              </label>
            ))}
          </fieldset>
          <button type="button" className="rpy-action" aria-disabled={playing}
            onClick={() => dispatch({ type: "retry" })}>
            <Glyph kind={phase === "done" ? "restart" : "retry"} />
            {playing ? "Running…" : phase === "done" ? "Run again" : "Retry request"}
          </button>
        </div>
        <div className="rpy-secondary">
          <button type="button" className="rpy-text" aria-disabled={playing}
            onClick={() => dispatch({ type: "startOver" })}>
            <Glyph kind="restart" />Replay timeout
          </button>
          <button type="button" className="rpy-text" aria-expanded={expanded}
            aria-controls={id + "-log"} onClick={() => setExpanded(!expanded)}>
            <Glyph kind="log" />Request log<Glyph kind="arrow" />
          </button>
        </div>
        <div id={id + "-log"} hidden={!expanded}>
          {expanded && <Trace scene={scene} deliveries={deliveries} />}
        </div>
      </div>
    </section>
  );
}

// Fixed screen-print marks keep both impressions and the server markup identical.
function makeMarks() {
  let n = 541;
  const unit = () => {
    n = (n * 16807) % 2147483647;
    return n / 2147483647;
  };
  const decimal = (x: number) => x.toFixed(1);
  function stroke(x: number, y: number, dx: number, dy: number, w: number) {
    return "M" + decimal(x) + " " + decimal(y) + "l" + decimal(dx) + " " + decimal(dy)
      + "l" + decimal(-dx * 0.62) + " " + decimal(-dy * 0.6 + w) + "Z";
  }
  let foam = "";
  let spray = "";
  let ripples = "";
  let deck = "";
  for (let i = 0; i < 430; i++) {
    const x = unit() * 420 - 20;
    const h = unit() * 140;
    const l = 1.5 + (4 + h * 0.15) * unit();
    ripples += stroke(x, 153 - x * 0.16 + h, l, l * (-0.12 - 0.22 * unit()), 0.35 + unit());
  }
  for (let i = 0; i < 210; i++) {
    const x = unit() * 294;
    const y = 189 - x * 0.15 + Math.sin(x / 33) * 4 + unit() * 22;
    const l = 1.8 + unit() * 24;
    foam += stroke(x, y, l, -l * (0.12 + unit() * 0.31), 0.55 + unit() * 1.5);
  }
  for (let i = 0; i < 280; i++) {
    const u = unit();
    const x = 278 + u * 119;
    const y = 168 - Math.sqrt(u) * 47 + u * u * 21 - unit() * unit() * 45;
    const l = 0.8 + 5.3 * unit();
    spray += stroke(x, y, l, l * (u * 1.2 - 0.95), 0.55 + unit() * 1.6);
  }
  for (let i = 0; i < 140; i++) {
    const x = unit() * 170;
    const y = 181 - x * 0.085 - unit() * unit() * 28;
    deck += stroke(x, y, 0.6 + unit() * 5, unit() * 2.4 - 1.7, 0.4 + unit() * 1.3);
  }
  return { foam, ripples, spray, deck };
}

const marks = makeMarks();

function RegattaPrint({ prefix }: { prefix: string }) {
  const name = (part: string) => prefix + "-" + part;
  const url = (part: string) => "url(#" + name(part) + ")";
  const main = "M148 4C106 31 50 36 23 115Q93 109 193 128Q166 68 148 4Z";
  const kite = "M159 4C236 8 372 0 324 122Q270 113 211 135Q224 92 159 4Z";
  return (
    <g>
      <defs>
        <linearGradient id={name("sky")} x2=".28" y2="1">
          <stop stopColor="#0d3bd0" />
          <stop offset=".6" stopColor="#3979ee" />
          <stop offset="1" stopColor="#b0d7ff" />
        </linearGradient>
        <linearGradient id={name("sea")} x2=".12" y2=".88">
          <stop stopColor="#386fe6" />
          <stop offset=".35" stopColor="#0b45d4" />
          <stop offset="1" stopColor="#041c76" />
        </linearGradient>
        <linearGradient id={name("silk")} x2=".89" y2=".43">
          <stop stopColor="#b5d3ff" />
          <stop offset=".34" stopColor="#fffef4" />
          <stop offset=".8" stopColor="#fdfcf3" />
          <stop offset="1" stopColor="#afccfb" />
        </linearGradient>
        <radialGradient id={name("sail")} cx=".68" cy=".35" r=".72">
          <stop stopColor="#5f96ff" />
          <stop offset=".56" stopColor="#164ae3" />
          <stop offset="1" stopColor="#021c82" />
        </radialGradient>
        <clipPath id={name("main")}><path d={main} /></clipPath>
        <clipPath id={name("kite")}><path d={kite} /></clipPath>
        <clipPath id={name("frame")}><rect width="400" height="226" rx=".8" /></clipPath>
      </defs>
      <g clipPath={url("frame")}>
        <rect width="400" height="157" fill={url("sky")} />
        <path fill="#dbefff" opacity=".56" d="M-1 48 81 15 0 42ZM-1 78l68-26-41 19 23-5L0 82ZM266 47 406 11l-20 8 22-4-7 6ZM307 71l100-32-54 21 21-4-63 25ZM0 96l35-10L0 101Z" />
        <path fill="#fcfcf3" d="M0 56 50 38 0 58ZM335 32l62-22-35 15 20-6ZM338 91l63-17v3Z" />
        <path fill="none" stroke="#abd4ff" d="M0 33 104 0M0 73 64 51M0 112 36 99M314 33 400 5M356 44l48-15" />
        <path fill={url("sea")} d="M-1 152 400 87v140H-1Z" />
        <path fill="#accfff" d="M0 152l400-65-77 15 6 1-52 8L0 156ZM340 112l40-9 22-2-10 3Z" />
        <path fill="#f3f5ff" d="M364 96l-5-25q-5 5-11 27ZM361 74l7 21 9-2Z" />
        <path fill="#001b72" d="M345 99l36-6-3 3-27 4Z" />
        <path fill="#b5d8ff" opacity=".68" d={marks.ripples} />

        {/* Mast, forestay and a loose pennant. */}
        <path d="M149 4 113 167M156 5 331 127M153 6 268 145" fill="none" stroke="#0a2371" strokeWidth="1.25" />
        <path d="M147 1Q163 68 204 157" stroke="#041647" fill="none" strokeWidth="4.3" />
        <path d="M147 2Q163 69 204 154" stroke="#f4f3df" fill="none" strokeWidth="1.1" />
        <path fill="#fffdf3" d="M143 5Q126 2 116 10L90 8q18 8 30 5Z" />

        {/* The seams fan out from the head across the curved mainsail. */}
        <path d={main} fill={url("silk")} />
        <g clipPath={url("main")}>
          <path fill="#87aff8" d="M149 2Q114 55 194 135L152 113Q103 61 149 2ZM18 123Q49 50 139 12L75 41Z" />
          <path fill="#123cc2" d="M17 98Q90 73 192 110L200 135H0Z" />
          <path fill="#07207f" d="M18 106Q85 87 198 125L200 138H0Z" />
          <path fill="none" stroke="#7595ce" strokeWidth=".8" d="M149 2Q46 66 64 119M149 2Q92 45 97 120M149 2Q114 37 141 121M47 61Q102 27 166 48M27 86Q70 58 180 78" />
          <path fill="none" stroke="#eff4ff" strokeWidth="1.3" d="M28 103Q83 81 185 115M43 105Q112 60 150 1" />
          <g transform="translate(88 54) rotate(-8) skewX(-10)">
            <path fill="#072687" fillRule="evenodd" d="M0 18 15 0h8v18h5v6h-5v7h-7v-7H0ZM8 18h8V8ZM31 6 40 0h6v31h-8V8l-7 4Z" />
          </g>
          <path fill="#2144bb" d="M105 44q6-10 15-12l-7 9 10-6-5 8Z" />
        </g>
        <path d="M24 113Q96 108 195 129" fill="none" stroke="#031853" strokeWidth="4" />
        <path d="M23 111Q96 106 195 127" fill="none" stroke="#fff9df" strokeWidth="1.25" />

        {/* A full asymmetric spinnaker turns from white into deep blue. */}
        <path d={kite} fill={url("sail")} />
        <g clipPath={url("kite")}>
          <path fill="#fafbef" d="M158 3C267 12 300 18 296 72Q294 94 269 126L325 131Q376 7 158 3Z" />
          <path fill="#a2c6ff" d="M302 125Q369 18 222 10Q389 14 329 126Z" />
          <path fill="#f9f9ee" d="M157 1Q320 24 245 126L222 135Q309 43 157 1Z" />
          <path fill="#173ed1" d="M245 5Q353 29 289 126L305 126Q365 19 245 5Z" />
          <path fill="#001a7b" opacity=".5" d="M202 140Q243 112 324 119L336 110Q258 107 202 140Z" />
          <path d="M158 3Q324 2 324 122M158 3Q322 38 324 122M158 3Q265 70 324 122M158 3Q202 49 324 122M158 3Q205 88 324 122M204 80Q256 61 332 66" fill="none" stroke="#082ba1" strokeOpacity=".36" strokeWidth=".85" />
          <path fill="none" stroke="#c1d9ff" strokeWidth=".8" d="M160 4Q250 54 211 130M160 4Q279 29 213 130M174 7Q285 38 313 119" opacity=".69" />
        </g>
        <path d={kite} fill="none" stroke="#f5f8fa" strokeWidth=".9" />
        <path d="M212 135 141 153M325 122l9 7M74 113l51 43M124 119l-10 41" fill="none" stroke="#041854" strokeWidth="1.2" />
        <path d="M212 135 86 165M25 114l102 40" fill="none" stroke="#e6f4ff" strokeWidth=".9" />

        {/* Two sailors hike out over the rail, pulling the boat level. */}
        <path fill="#021047" d="M46 164l5-24-9-9 14-7 9 7-1 11 11 9 28 5 21-9 17 10-15 12-28 2Z" />
        <path fill="#fff9e8" d="M41 131q-2-10 10-12 8 0 12 8l-12-1-3 6ZM51 141l13-3 11 12-3 7-16-3Z" />
        <path fill="#215aec" d="M48 143l16-5 5 5-16 5ZM55 153l20-4 3 6-16 5Z" />
        <path fill="#021248" d="M99 143l-5-9 5-8 12-1 5 7-1 7 14 7 14-4 6 5-19 9 22 6-6 10-38-4-16-14Z" />
        <path fill="#fbf8eb" d="M93 134q-2-13 12-13 8 1 11 9l-13-1-5 6ZM98 143l15-4 10 5-19 8Z" />
        <path d="M64 142l17 8 12-8M115 143l16 7 18-9" fill="none" stroke="#001249" strokeLinecap="round" strokeWidth="5" />
        <path d="M72 166Q206 148 340 122L315 160Q209 194 99 182Z" fill="#062375" />
        <path d="M76 164Q206 150 338 122L320 145Q208 173 98 175Z" fill="#fffdf0" />
        <path d="M90 168Q230 153 337 126L328 137Q192 169 90 170Z" fill="#2965ee" />
        <path d="M152 170Q260 149 308 131L317 134Q238 165 152 170Z" fill="#d7edff" />
        <path d="M79 164Q210 151 343 121" fill="none" stroke="#00164f" strokeWidth="2.1" />
        <path d="M91 166 8 160m61 5-1 14" stroke="#00144a" strokeWidth="4" />

        <path fill="#7cabff" d="M-1 166Q85 194 198 163L65 198H-1ZM119 202Q215 163 273 164L134 216ZM218 215Q309 137 417 129L377 172Z" />
        <path fill="#f7fcfc" d="M-1 151Q29 164 93 171L60 172Q123 187 237 160L192 173Q61 204 5 190L47 182Q14 183-1 175ZM61 216Q148 172 290 160Q161 185 61 216Z" />
        <path fill="#f5fbff" d={marks.deck} />
        <path fill="#061e8d" d="M-1 202Q138 186 233 165L71 216 5 216ZM128 228Q202 185 320 157L282 181 174 228Z" />
        <path fill="#fbfdf8" d="M166 213Q219 174 267 154Q283 145 292 130L290 143Q310 111 345 106Q322 114 312 133Q351 113 376 128L354 126Q379 133 401 128L401 138Q363 137 343 147Q316 161 284 164Q246 164 166 213Z" />
        <path fill="#b4d7ff" d="M278 168Q303 133 351 128L327 139Q351 131 385 135L363 140 332 151Z" />
        <path fill="#0a43de" d="M148 227Q290 148 415 131L406 166Q295 159 243 192Z" />
        <path fill="#fffef8" d={marks.spray} />
        <path fill="#fffef7" d={marks.foam} opacity=".82" />
        <path fill="#f1f8ff" d="M183 227Q249 182 344 167L298 179Q356 164 402 152V157L312 183Q260 199 223 227Z" />
        <path fill="#3268ed" d="M54 227Q111 203 161 197L97 227ZM249 227Q307 182 411 168V181Q346 186 285 227ZM308 225Q366 193 410 197L352 213Z" />
        <path fill="none" stroke="#a2ceff" strokeWidth="1.2" d="M0 207Q134 201 239 168M101 227Q201 182 256 178M158 226Q264 165 371 145M272 228Q318 191 398 179M342 224l49-14" />
        <rect width="400" height="226" fill={url("grain")} opacity=".32" />
      </g>
    </g>
  );
}

// The SVG is mounted once. A duplicate uses the same plate and the same
// clipping plane so each sheet comes through the actual mouth of the printer.
const Printer = memo(function Printer() {
  const prefix = "rpy-" + useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const name = (part: string) => prefix + "-" + part;
  const href = (part: string) => "#" + name(part);
  const url = (part: string) => "url(" + href(part) + ")";
  const body = "M181 134Q181 121 190 108L230 50Q244 30 274 30H726Q756 30 770 50L810 108Q819 121 819 134V204Q819 247 774 247H226Q181 247 181 204Z";
  const mouth = "M235 241v-60q0-24 26-24h478q26 0 26 24v60Z";
  return (
    <svg viewBox="0 0 1000 536" className="rpy-machine" focusable="false" aria-hidden="true">
      <defs>
        <filter id={name("noise")} x="0%" y="0%" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="3" seed="12" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <pattern id={name("grain")} width="130" height="130" patternUnits="userSpaceOnUse">
          <rect width="130" height="130" filter={url("noise")} />
        </pattern>
        {[2, 6, 16].map((blur) => (
          <filter key={blur} id={name("blur" + blur)} x="-50%" y="-200%" width="200%" height="500%">
            <feGaussianBlur stdDeviation={blur} />
          </filter>
        ))}
        <linearGradient id={name("shell")} x2="0" y2="1">
          <stop stopColor="#d2d3d0" />
          <stop offset=".025" stopColor="#fff" />
          <stop offset=".19" stopColor="#f4f4f0" />
          <stop offset=".34" stopColor="#ebece8" />
          <stop offset=".41" stopColor="#fafbf8" />
          <stop offset=".445" stopColor="#fff" />
          <stop offset=".49" stopColor="#e9e9e6" />
          <stop offset=".66" stopColor="#e1e2df" />
          <stop offset=".88" stopColor="#d6d7d4" />
          <stop offset=".955" stopColor="#c0c1bf" />
          <stop offset="1" stopColor="#8c8d8a" />
        </linearGradient>
        <linearGradient id={name("round")}>
          <stop stopColor="#494949" stopOpacity=".4" />
          <stop offset=".014" stopColor="#949694" stopOpacity=".22" />
          <stop offset=".041" stopColor="#fff" stopOpacity=".26" />
          <stop offset=".105" stopColor="#fff" stopOpacity="0" />
          <stop offset=".82" stopColor="#656b73" stopOpacity=".016" />
          <stop offset=".94" stopColor="#656b73" stopOpacity=".07" />
          <stop offset=".975" stopColor="#585f64" stopOpacity=".21" />
          <stop offset="1" stopColor="#42464a" stopOpacity=".46" />
        </linearGradient>
        <linearGradient id={name("top")} x2=".21" y2="1">
          <stop stopColor="#fafaf9" />
          <stop offset=".8" stopColor="#edeeeb" />
          <stop offset="1" stopColor="#f3f4f1" />
        </linearGradient>
        <linearGradient id={name("rim")} x2="0" y2="1">
          <stop stopColor="#8d8e8d" />
          <stop offset=".5" stopColor="#d0d1cf" />
          <stop offset="1" stopColor="#fafafa" />
        </linearGradient>
        <linearGradient id={name("inset")} x2="0" y2="1">
          <stop stopColor="#53565b" />
          <stop offset=".08" stopColor="#303236" />
          <stop offset=".45" stopColor="#121417" />
          <stop offset=".85" stopColor="#232528" />
          <stop offset="1" stopColor="#3b3e40" />
        </linearGradient>
        <linearGradient id={name("roller")} x2="0" y2="1">
          <stop stopColor="#101114" />
          <stop offset=".33" stopColor="#323335" />
          <stop offset=".52" stopColor="#515255" />
          <stop offset=".68" stopColor="#3d3f41" />
          <stop offset="1" stopColor="#101113" />
        </linearGradient>
        <linearGradient id={name("metal")} x2="0" y2="1">
          <stop stopColor="#383a3a" />
          <stop offset=".33" stopColor="#c8cacc" />
          <stop offset=".51" stopColor="#8b8d8d" />
          <stop offset="1" stopColor="#252629" />
        </linearGradient>
        <linearGradient id={name("paper")} x1=".2" y1="0" x2=".27" y2="1">
          <stop stopColor="#e6e5e0" />
          <stop offset=".1" stopColor="#fafaf7" />
          <stop offset=".7" stopColor="#fff" />
          <stop offset=".97" stopColor="#fcfbf7" />
          <stop offset="1" stopColor="#f3f3ef" />
        </linearGradient>
        <linearGradient id={name("shine")} x1="0" x2=".94" y2=".31">
          <stop stopColor="#fff" stopOpacity=".21" />
          <stop offset=".28" stopColor="#fff" stopOpacity=".01" />
          <stop offset=".85" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#b3d2ff" stopOpacity=".065" />
        </linearGradient>
        <linearGradient id={name("cast")} x2="0" y2="1">
          <stop stopColor="#101220" stopOpacity=".61" />
          <stop offset=".24" stopColor="#101220" stopOpacity=".25" />
          <stop offset="1" stopColor="#101220" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={name("signal")} x2="0" y2="1">
          <stop stopColor="#003afa" stopOpacity=".37" />
          <stop offset="1" stopColor="#2654ff" stopOpacity="0" />
        </linearGradient>
        <clipPath id={name("feed")}><path d="M0 193H1000V560H0Z" /></clipPath>
        <clipPath id={name("opening")}><path d={mouth} /></clipPath>
        <g id={name("foot")}>
          <rect x="215" y="221" width="70" height="33" rx="8" fill={url("inset")} />
          <rect x="219" y="248" width="61" height="7" rx="3" fill="#232428" />
        </g>
        <g id={name("wheel")}>
          <rect width="39" height="24" rx="4" fill="#0b0c0e" />
          <rect x="3" y="1" width="33" height="22" rx="3" fill={url("roller")} />
          {Array.from({ length: 10 }, (_, i) => <path key={i} d={"M" + (6 + i * 3) + " 3v18"} stroke="#090a0d" strokeOpacity=".44" />)}
          <path className="rpy-tread" d="M4 10h31" stroke="#babec3" strokeOpacity=".23" strokeWidth="1.5" />
        </g>
        <g id={name("vents")}>
          {Array.from({ length: 11 }, (_, i) => (
            <g key={i} transform={"translate(" + (-i * 2.45) + " " + (i * 3.9) + ")"}>
              <path d="M0 1.1h23" stroke="#fff" strokeWidth="2.3" strokeLinecap="round" />
              <path d="M0 0h23" stroke="#a3a5a4" strokeWidth="1.85" strokeLinecap="round" />
              <path d="M.8-.2h21" stroke="#666868" strokeWidth=".8" strokeLinecap="round" />
            </g>
          ))}
        </g>
        <g id={name("plate")}>
          <path d="M-216 0H216V260Q216 264 212 264H-213Q-216 264-216 261Z" fill="#b5b6b3" />
          <rect x="-216" y="-1" width="432" height="263" rx="2" fill={url("paper")} stroke="#cdceca" strokeWidth=".75" />
          <g transform="translate(-200 13)">
            <RegattaPrint prefix={prefix} />
            <rect width="400" height="226" fill={url("shine")} />
          </g>
          <path d="M-215 259Q-95 262 35 260T215 256V261H-215Z" fill="white" opacity=".71" />
        </g>
        <g id={name("paperShadow")}>
          <path d="M-211 4H214L224 267Q90 276-200 271Z" fill="#222831" opacity=".11" filter={url("blur16")} />
          <rect x="-213" y="10" width="431" height="259" rx="6" fill="#25272d" opacity=".2" filter={url("blur6")} />
          <rect x="-214" y="9" width="429" height="256" rx="3" fill="#25272d" opacity=".19" filter={url("blur2")} />
        </g>
      </defs>

      <g fill="#292e36">
        <ellipse cx="507" cy="248" rx="346" ry="32" opacity=".16" filter={url("blur16")} />
        <rect x="201" y="236" width="607" height="27" rx="15" opacity=".18" filter={url("blur6")} />
        <rect x="214" y="249" width="573" height="9" rx="4" opacity=".31" filter={url("blur2")} />
      </g>
      <use href={href("foot")} />
      <use href={href("foot")} transform="translate(500 0)" />
      <path d={body} fill={url("shell")} stroke="#c1c3c0" strokeWidth="1" />
      <path d={body} fill={url("round")} />
      <path d="M183 131Q185 114 207 114H793Q815 114 817 131" fill="none" stroke="#fff" strokeOpacity=".88" strokeWidth="2" />
      <path d="M230 50Q246 31 274 31H726Q754 31 770 50" fill="none" stroke="#fff" strokeWidth="1.3" />

      <g>
        <path d="M247 110l27-60q3-8 15-8h422q12 0 15 8l27 60Z" fill="#fff" stroke="#fff" strokeWidth="2" />
        <path d="M247 109l27-60q3-8 15-8h422q12 0 15 8l27 60Z" fill={url("top")} stroke="#b5b7b6" strokeWidth="1.2" />
        <path d="M264 103l15-33q2-4 9-4h424q7 0 9 4l15 33Z" fill="#cfd0cc" opacity=".32" />
        <path d="M276 66l5-13q2-5 9-5h420q7 0 9 5l5 13Z" fill={url("inset")} stroke="#d3d4d0" strokeWidth="1.3" />
        <path d="M280 64l3-7h434l3 7Z" fill={url("roller")} />
        <path d="M286 52h428" stroke="#65676a" strokeOpacity=".5" />
        <path d="M284 56h432" stroke="#111214" strokeWidth="2" />
        <path d="M289 63l3-10h18l-3 10m386 0-3-10h18l3 10" fill="none" stroke="#999b9b" strokeWidth="2" />
        <path d="M258 102l15-34q2-5 11-5h432q9 0 11 5l15 34Z" fill={url("top")} stroke="#d3d5d4" strokeWidth=".9" />
        <path d="M260 101l15-33q2-3 9-3h432q7 0 9 3l15 33" fill="none" stroke="#fff" strokeWidth="1.5" />
        <use href={href("vents")} transform="translate(242 57)" />
        <use href={href("vents")} transform="translate(758 57) scale(-1 1)" />
        <path d="M183 141Q186 133 205 133H795Q814 133 817 141" fill="none" stroke="#fff" strokeWidth="1.8" />
        <path d="M182 139Q186 131 205 131H795Q814 131 818 139" fill="none" stroke="#a3a5a3" strokeWidth="1.3" />
      </g>
      <path d={body} fill={url("grain")} opacity=".088" />

      <g transform="translate(500 83) scale(1 .58)" fill="none" strokeWidth="3.2" strokeLinejoin="round">
        {["#fff", "#898c8b"].map((tone, i) => (
          <g key={tone} transform={"translate(0 " + (i ? 0 : 2) + ")"} stroke={tone}>
            <path d="M-21 0Q-3-4 9-16 7-6 2 0ZM8 0Q14-8 13-16 23-8 19 0Z" />
            <path d="M-20 6Q-15 2-10 6T0 6 10 6 20 6M-20 13Q-15 9-10 13T0 13 10 13 20 13" />
          </g>
        ))}
      </g>

      <g>
        <path d="M232 243v-63q0-26 28-26h480q28 0 28 26v63Z" fill={url("rim")} />
        <path d={mouth} fill={url("inset")} />
        <g clipPath={url("opening")}>
          <rect x="243" y="164" width="514" height="70" rx="17" fill="#07090b" />
          <rect x="252" y="171" width="496" height="39" rx="10" fill={url("inset")} />
          <path d="M248 192h504" stroke="#030405" strokeWidth="18" />
          <rect x="256" y="176" width="488" height="12" fill={url("metal")} />
          {[270, 337, 418, 543, 624, 691].map((position) => (
            <use key={position} href={href("wheel")} x={position} y="170" />
          ))}
          <path d="M252 203H748L763 239H237Z" fill="#424446" />
          <path d="M256 207H744L753 226H247Z" fill={url("roller")} />
          <path d="M240 229H760" stroke="#66686c" strokeWidth="2" />
          <path d="M240 232H760" stroke="#181a1c" strokeWidth="4" />
          <path d="M256 219h488" stroke="#777b7e" strokeWidth="2" />
          <rect className="rpy-glow" x="257" y="187" width="486" height="36" rx="16" fill={url("signal")} />
        </g>
        <path d="M237 239H763" stroke="#55595d" strokeWidth="2" />
      </g>

      <g transform="translate(208 184)">
        <circle cy="1" r="14.8" fill="#fff" opacity=".75" />
        <circle r="14.8" fill={url("rim")} />
        <circle r="12" fill={url("shell")} stroke="#a9abaa" />
        <path d="M-3.5-4a5.8 5.8 0 1 0 7 0M0-6v5" stroke="#65696b" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      </g>
      <g transform="translate(792 184)">
        <rect x="-6" y="-15" width="12" height="31" rx="6" fill="#fff" />
        <rect x="-6" y="-16" width="12" height="31" rx="6" fill={url("rim")} />
        <rect x="-4" y="-14" width="8" height="27" rx="4" fill="#132854" />
        <rect className="rpy-led" x="-3" y="-13" width="6" height="25" rx="3" fill="#3868ff" />
        <rect className="rpy-led" x="-4" y="-12" width="8" height="23" rx="4" fill="#2764ff" opacity=".68" filter={url("blur6")} />
      </g>

      <g clipPath={url("feed")}>
        <g transform="translate(500 193)">
          <g className="rpy-original">
            <g className="rpy-eject">
              <use href={href("paperShadow")} />
              <use href={href("plate")} />
            </g>
          </g>
          <g className="rpy-second">
            <g className="rpy-eject">
              <use href={href("paperShadow")} />
              <use href={href("plate")} />
            </g>
          </g>
        </g>
      </g>
      <rect className="rpy-shade" x="284" y="193" width="432" height="48" fill={url("cast")} />
    </svg>
  );
});
