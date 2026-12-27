'use client'

import { useEffect, useId, useRef, useState } from "react";
import { Inklink, reconcileInklink } from "./Inklink";
import type { InklinkAnswer, InklinkData } from "./Inklink";

/** Fictional local snapshots. The venue never quotes a price, and the seller gives no date. */
export const gig: InklinkData = {
  question: "When is Alley Cat Jazz and how much is a ticket?",
  fields: [{ id: "show", name: "date" }, { id: "seat", name: "ticket price" }],
  pages: [
    {
      id: "attic",
      title: "The Attic",
      published: "2026-05-09",
      before: "We’ve moved our summer show back two nights.",
      passage: [{ field: "show", text: "14 Jun" }, " is the new date for Alley Cat Jazz. Keep your tickets."],
      after: "Doors open at seven. The trio starts at eight.",
    },
    {
      id: "weekly",
      title: "Town Weekly",
      published: "2026-05-02",
      before: "Our pick of the small gigs this summer is a brass trio from the east side.",
      passage: [{ field: "show", text: "12 Jun" }, " at The Attic. Tickets for Alley Cat Jazz cost ",
        { field: "seat", text: "£15" }, "."],
      after: "Book ahead. There are only eighty seats.",
    },
    {
      id: "box",
      title: "Box Office",
      published: "2026-05-10",
      before: "The Attic has released the last seats for the trio’s summer show.",
      passage: [{ field: "seat", text: "£18" }, " for one ticket to Alley Cat Jazz. All fees included."],
      after: "Your ticket will arrive by email as soon as you book.",
    },
  ],
};

const ink = "var(--ink-type)";
const ivory = "var(--ink-white)";
const red = "var(--ink-red)";
const blue = "var(--ink-blue)";

function Trumpet({ screen }: { screen: string }) {
  return <g transform="translate(313 239) rotate(-25)">
    <g className="inklink-cat-horn">
      <path d="M56-10C50-31 70-60 105-57 148-63 165-35 157 6L133 24Z" />
      <path d="M86-51Q95-59 110-51M119-51Q132-52 139-45" stroke={ivory} strokeWidth="3" fill="none" />
      <path d="M63 16H28C2 16 3 62 29 62H177C212 62 210 14 182 14H97"
        fill="none" stroke={red} strokeWidth="14" />
      <path d="M66 17H29Q13 17 13 34M30 59H180" fill="none" stroke={ivory} strokeWidth="2.8" />
      <path d="M79 29H54C36 29 36 51 55 51H156" fill="none" stroke={red} strokeWidth="7" />
      <path fill={red} d="M4-7H122C240-7 282-33 320-101L325 99C276 29 240 8 122 8L4 7Z" />
      <path d="M171-6Q274-8 312-81C287-26 259-6 193-3Z" fill={ivory} />
      <path d="M208 6Q277 12 315 89L327 97Q280 3 208 6" fill={screen} />
      <path d="M15-11 38-5 38 6 13 12H3V-11Z" fill={red} />
      <path d="M0-15H10V15H0Z" fill={ivory} stroke={ink} strokeWidth="3" />
      <ellipse cx="324" rx="43" ry="101" fill={red} />
      <ellipse cx="327" rx="34" ry="91" fill={ink} />
      <path d="M332-84C352-62 361 27 339 70Q363 8 348-57L342-78Z" fill={ivory} />
      <path d="M330 76Q321 99 307 64Q319 110 330 76" fill={ivory} />
      <path d="M220 14 237 17M241 19 246 21M249 24 265 32"
        stroke={ivory} strokeWidth="3" fill="none" />
      {[79, 110, 141].map((x, i) => <g key={x} transform={"translate(" + x + " 0)"}>
        <path d="M-10-11H10V78H-10Z" fill={red} />
        <path d="M-6-5V28M-6 40V73" stroke={ivory} strokeWidth="3" />
        <path d="M-13 72H13V80H-13ZM-13-14H13V-8H-13Z" fill={red}/>
        <g className={"inklink-cat-key inklink-cat-key-" + i}>
          <path d="M-3-30H3V-12H-3ZM-12-34H12V-27H-12Z" fill={red} />
          <path d="M-10-39C-8-56 12-55 12-38Q9-31-5-33Z" fill={ivory} />
        </g>
      </g>)}
      <path d="M9 99C40 84 54 62 59 41Q61 30 74 31L130 34C145 36 141 53 130 54
        Q144 64 131 75C144 84 135 97 120 98L94 99C59 147 18 153 9 99" />
      <path fill="none" stroke={ivory} strokeWidth="4"
        d="M106 53 131 54M105 74 130 75M95 98H119M75 41Q65 40 65 54" />
    </g>
  </g>;
}

function NightCat() {
  const ident = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const screen = "url(#inklink-print-" + ident + ")";
  const face = useRef<SVGGElement>(null);

  // Follow the reader's pointer locally. No animation loop runs when it is still.
  useEffect(() => {
    const eyes = face.current;
    const paper = eyes?.closest<HTMLElement>(".inklink");
    if (!eyes || !paper) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const reset = () => {
      cancelAnimationFrame(frame);
      eyes.style.removeProperty("--ink-eye-x");
      eyes.style.removeProperty("--ink-eye-y");
    };
    const follow = (e: PointerEvent) => {
      if (reduce.matches || e.pointerType === "touch") return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const bounds = eyes.getBoundingClientRect();
        const x = e.clientX - bounds.left - bounds.width / 2;
        const y = e.clientY - bounds.top - bounds.height / 2;
        const norm = Math.max(bounds.width, Math.hypot(x, y), 1);
        eyes.style.setProperty("--ink-eye-x", 11 * x / norm + "px");
        eyes.style.setProperty("--ink-eye-y", 4.5 * y / norm + "px");
      });
    };
    paper.addEventListener("pointermove", follow);
    paper.addEventListener("pointerleave", reset);
    reduce.addEventListener("change", reset);
    return () => {
      reset();
      paper.removeEventListener("pointermove", follow);
      paper.removeEventListener("pointerleave", reset);
      reduce.removeEventListener("change", reset);
    };
  }, []);

  return <svg viewBox="0 0 700 640" fill={ink} strokeLinecap="round" strokeLinejoin="round"
    focusable="false" aria-hidden="true" className="inklink-cat">
    <defs>
      <pattern id={"inklink-print-" + ident} width="6" height="6" patternUnits="userSpaceOnUse"
        patternTransform="rotate(-16)">
        <circle cx="2" cy="2" r="1.45" fill={ink} />
      </pattern>
    </defs>

    {/* A few deliberately uneven dry-brush strokes under the feet. */}
    <g>
      <path d="M98 595Q238 578 563 585L614 589 537 591 574 596 349 595 295 600 159 596Z"/>
      <path d="M118 606 238 602 293 605 204 609ZM336 606 558 599 590 603 479 607 452 605 414 609Z"/>
      <path d="M126 586 155 583M88 607 104 606M582 598 606 596" stroke={ink} strokeWidth="3" />
    </g>

    <g className="inklink-cat-tail">
      <path d="M231 533C141 580 48 557 36 487 27 436 59 398 96 409
        C129 419 127 462 99 461" fill="none" stroke={ink} strokeWidth="37" />
      <path d="M82 397Q75 405 78 418M59 407Q56 416 61 428M47 430 55 437"
        stroke={ivory} strokeWidth="3.5" fill="none" />
    </g>

    {/* Long back leg and a syncopated, raised foot. */}
    <path d="M264 475Q309 404 401 464C439 490 476 469 507 448L540 515
      C469 561 412 553 319 543Z" />
    <g className="inklink-cat-foot">
      <path d="M468 478C516 445 545 392 585 401 607 405 611 420 605 433
        Q627 438 615 461C631 481 612 508 585 510Q537 513 500 536Z"/>
      <path d="M573 446Q588 430 604 433M584 468Q599 456 614 461M512 452 528 464"
        stroke={ivory} strokeWidth="4" fill="none" />
      <path d="M520 429Q564 472 553 520L539 524Q545 475 507 446Z" fill={red} />
      <path d="M516 445Q542 470 546 488" stroke={ivory} strokeWidth="3" fill="none" />
    </g>
    <path d="M222 237C240 313 171 329 147 415 119 516 186 583 278 584L447 584
      C491 582 513 558 497 538 498 516 463 503 430 511L382 518
      Q429 493 409 423C381 362 316 353 336 257Z"/>
    <path fill={ivory} d="M289 320Q305 380 333 401L333 391 347 402 342 386Q383 426 360 483
      C338 528 298 514 276 472Q316 480 290 398Z"/>
    <path d="M173 453C206 375 333 414 287 534Q319 544 413 534
      M444 550Q455 526 477 526M464 568Q474 548 497 539"
      stroke={ivory} strokeWidth="4.3" fill="none"/>
    <path d="M195 466 212 449M200 472 227 447M216 470 240 450M169 520 176 529M184 527 193 540"
      stroke={ivory} strokeWidth="2.7" fill="none"/>
    <path d="M253 333Q245 400 305 421C357 444 414 372 430 312L383 283
      Q358 326 329 337L285 315Z" />
    <path d="M251 351Q262 398 303 406C348 417 387 361 396 348" fill="none" stroke={ivory} strokeWidth="4"/>

    {/* Asymmetric, hand-cut ears and a broad face in one ink shape. */}
    <path d="M139 191Q118 143 129 25L216 91Q268 70 308 83L372 11 388 138
      Q414 207 359 255C326 287 268 300 210 282 135 259 123 217 139 191Z" />
    <path d="M150 117 143 55 188 93 178 103 156 78 158 111Z
      M333 83 363 41 369 105 359 92 356 63 342 92Z" fill={ivory} />
    <path d="M158 84 177 102 160 110ZM345 93 354 72 358 98Z" fill={red}/>
    <path d="M208 96Q216 86 213 73L229 87 240 66 242 91" />
    <g fill="none" stroke={ivory} strokeWidth="4">
      <path d="M165 142Q189 119 210 130M299 117Q324 103 351 122"/>
      <path d="M173 129 184 121M342 109 349 113" strokeWidth="2.6"/>
      <path d="M245 99 253 117M265 98 269 113M286 99 284 112" strokeWidth="3" />
    </g>
    <g ref={face}>
      <g className="inklink-cat-blink">
        <path fill={ivory} d="M162 173Q195 134 253 162C227 199 186 203 162 173ZM283 154
          C315 126 349 130 372 151Q331 197 283 154Z" />
        <g className="inklink-cat-look">
          <path d="M214 155Q235 165 220 189Q202 178 214 155ZM333 139Q351 153 336 171Q319 155 333 139Z" />
          <path d="M214 162 215 167M333 146 334 151" stroke={ivory} strokeWidth="3" />
        </g>
      </g>
    </g>
    <path d="M258 197Q276 189 291 193L279 209Q270 210 258 197" fill={red}/>
    <path d="M278 209Q274 231 246 230 229 229 221 216M278 211Q280 233 313 237M258 247Q271 253 280 248"
      stroke={ivory} fill="none" strokeWidth="4" />
    <path d="M224 200 225 201M207 208 208 209M221 210 222 211M321 186 322 187M334 189 335 190"
      stroke={ivory} strokeWidth="4" />
    <g strokeWidth="3.5" fill="none">
      <path stroke={ink} d="M140 205 66 188M140 220 56 226M149 239 83 267M378 184 429 155M384 194 445 182"/>
      <path stroke={ivory} d="M185 215 136 204M188 216 135 220M190 224 147 240M356 194 388 179M352 200 391 193"/>
    </g>

    {/* Folded cotton bow, screen-printed spots and a narrow knot. */}
    <g transform="translate(267 318) rotate(-9)">
      <path d="M0-7Q-40-42-68-39L-73 34Q-54 42-4 9Q29 36 66 36L64-41Q32-37 0-7" fill={red}/>
      <path d="M-54-16h1M-53 16h1M-32 0h1M31-5h1M51-21h1M49 15h1"
        stroke={ivory} strokeWidth="8" />
      <path d="M-13-13 13-16 15 13-11 16Z" fill={red} stroke={ink} strokeWidth="4" />
    </g>
    <Trumpet screen={screen} />

    {/* Cut quavers and ink sparks flex on each new reading. */}
    <g className="inklink-cat-note-a" fill={blue}>
      <path d="M24 111Q39 101 50 106L39 49 91 23 105 91Q110 112 90 116C62 121 65 92 94 93L85 48 52 65
        60 108C63 130 26 143 19 127Q16 119 24 111Z" />
    </g>
    <g className="inklink-cat-note-b" fill={blue}>
      <path d="M458 27 465 26Q461 38 482 49C492 55 489 74 477 76Q486 59 463 56L453 103
        C449 127 409 124 416 103Q421 89 444 93Z"/>
    </g>
    <g fill={red} className="inklink-cat-spark">
      <path d="M550 250Q550 288 584 290Q552 298 550 329Q544 297 516 293Q547 285 550 250Z"/>
      <path d="M139 302Q141 328 164 330Q139 336 140 359Q135 336 113 331Q137 329 139 302Z"/>
      <path d="M501 324Q509 341 523 340Q510 345 506 364Q499 347 485 347Q498 343 501 324Z"/>
    </g>
    <g stroke={ink} strokeWidth="5" className="inklink-cat-spark" fill="none">
      <path d="M639 39 656 15M655 55 686 41M671 78 691 76"/>
    </g>
  </svg>;
}

export default function Example() {
  return <Inklink data={gig} artwork={<NightCat />} />;
}

// A draft listing can only claim a date and price with a single supported
// answer each. Removing the last source immediately removes that claim.
export function WithResult() {
  const [answers, setAnswers] = useState(() =>
    reconcileInklink(gig, { excluded: [], preferLatest: true }));
  const byId = (id: string) => answers.find(a => a.field.id === id);
  const date = single(byId("show")), price = single(byId("seat"));
  return <>
    <Inklink data={gig} artwork={<NightCat />} onChange={(_, next) => setAnswers(next)} />
    <article aria-label="Draft listing" aria-live="polite">
      <h2>Alley Cat Jazz</h2>
      <p>{date ?? "Check the date"}</p>
      <p>{price ? "Tickets " + price : "Check the ticket price"}</p>
    </article>
  </>;
}
function single(answer: InklinkAnswer | undefined) {
  return answer?.choices.length === 1 ? answer.choices[0].text : undefined;
}
