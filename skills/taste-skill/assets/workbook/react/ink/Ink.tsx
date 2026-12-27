"use client";

import {
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type Ref,
} from "react";
import "./ink.css";

const PAPER = "#fffefa";
const RED = "#f03823";
const BLACK = "#141615";
const COLORS = Object.freeze({ paper: PAPER, red: RED, black: BLACK });
const FONT = '900 256px "InkPress", "Arial Black", Arial, sans-serif';

export type InkStatus = {
  phase: "red" | "black" | "complete";
  running: boolean;
};

export type InkHandle = {
  print: () => void;
  pause: () => void;
  clear: () => void;
};

export type InkBox = { x: number; y: number; width: number; height: number };

/** Canvas units are logical, with (0, 0) at paper top left. The black plate is the final composite. */
export type InkPlate = {
  ctx: CanvasRenderingContext2D;
  word: string;
  orientation: "landscape" | "portrait";
  width: number;
  height: number;
  ink: "red" | "black";
  color: string;
  colors: typeof COLORS;
  drawWord: (box?: InkBox) => void;
};

export type InkPlateRenderer = (plate: InkPlate) => void;

export type InkProps = {
  word?: string;
  renderPlate?: InkPlateRenderer;
  ariaLabel?: string;
  className?: string;
  ref?: Ref<InkHandle>;
  onStatusChange?: (status: InkStatus) => void;
};

type Surface = CanvasRenderingContext2D;
type Plate = HTMLCanvasElement;

// Separate silhouettes leave a narrow paper knockout where the cat crosses type.
const tail = "M 455 489 C 400 413 356 428 276 483 C 193 540 113 559 58 506 C 6 456 37 353 115 358 C 157 360 184 397 159 417 C 146 428 133 399 112 401 C 73 404 74 450 100 471 C 140 502 197 474 247 440 C 330 383 408 364 494 440 Z";
const backFoot = "M 524 498 L 660 521 C 641 607 588 647 529 664 L 451 713 L 439 735 C 462 732 480 744 475 758 Q 473 769 455 770 H 366 C 349 770 341 757 354 735 L 415 636 C 433 607 482 586 495 550 Z";
const farPaw = "M 983 514 Q 1108 489 1180 554 L 1266 646 L 1374 696 C 1397 696 1428 716 1420 739 Q 1418 751 1404 750 Q 1395 765 1377 757 Q 1366 768 1347 758 L 1302 748 L 1183 702 L 1106 648 Q 1033 660 967 614 Z";
const body = "M 272 581 C 357 539 358 449 440 404 C 536 349 629 408 742 413 C 859 421 942 337 1057 337 C 1151 337 1223 388 1195 463 C 1169 541 1085 604 980 606 C 848 632 760 604 674 563 C 633 543 616 545 588 572 C 537 620 510 616 433 621 Q 364 626 309 655 L 180 707 L 133 718 L 112 752 Q 104 768 86 762 Q 68 770 61 753 Q 47 746 55 722 L 68 675 Q 75 653 100 647 L 226 610 Q 248 599 272 581 Z";
const foreleg = "M 940 455 C 890 501 885 587 957 626 C 1015 656 1104 614 1215 600 L 1368 583 C 1410 577 1440 594 1461 621 Q 1494 654 1517 626 Q 1552 623 1546 594 Q 1560 566 1538 544 Q 1528 511 1491 507 C 1430 489 1348 506 1281 501 Q 1214 492 1156 511 Q 1187 434 1119 393 Z";
const ear = "M 1213 311 Q 1241 248 1280 260 Q 1315 270 1288 331 L 1253 352 Z";
const head = "M 1018 384 Q 1063 323 1125 305 C 1109 283 1109 249 1133 246 Q 1167 241 1199 287 C 1258 276 1315 305 1331 358 L 1346 377 L 1395 397 Q 1416 405 1400 427 L 1384 449 L 1354 453 L 1335 471 L 1359 493 Q 1371 513 1344 528 C 1306 552 1261 542 1225 514 L 1196 491 L 1159 496 L 1110 469 L 1064 453 Z";

function tiger(ctx: Surface, dark: string) {
  const fill = (color: string, d: string) => {
    ctx.fillStyle = color;
    ctx.fill(new Path2D(d));
  };
  const cut = (d: string) => fill(PAPER, d);
  const stripe = (d: string) => fill(dark, d);
  const red = (d: string) => fill(RED, d);
  // Knock out the stock before laying red. Painting white over a clipped red
  // silhouette would leave a fine red antialias fringe along the belly and paw.
  const knockout = (shape: string, stock: string) => {
    cut(shape);
    ctx.save();
    const mask = new Path2D(stock);
    mask.rect(-100, -100, 1800, 1020);
    ctx.clip(mask, "evenodd");
    red(shape);
    ctx.restore();
  };
  const inside = (silhouette: string, draw: () => void) => {
    ctx.save();
    ctx.clip(new Path2D(silhouette));
    draw();
    ctx.restore();
  };

  ctx.lineWidth = 28;
  ctx.strokeStyle = PAPER;
  ctx.lineJoin = "round";
  for (const shape of [tail, backFoot, farPaw, body, foreleg, ear, head]) {
    ctx.stroke(new Path2D(shape));
  }

  red(tail);
  inside(tail, () => {
    stripe("M 117 343 L 201 364 L 190 443 L 110 427 Q 133 383 117 343 Z M 47 361 Q 72 399 100 404 L 77 425 Q 58 402 21 410 Z M 25 453 Q 64 468 91 442 L 105 473 Q 63 480 51 507 Z M 102 475 Q 135 497 104 546 L 146 551 Q 149 513 173 471 Z M 189 462 Q 224 486 209 541 L 247 519 Q 226 490 230 440 Z M 267 416 Q 267 461 302 483 L 324 454 Q 297 450 306 406 Z M 355 374 Q 346 422 372 462 L 397 444 Q 367 411 400 380 Z M 416 386 Q 437 424 395 458 L 434 492 Q 443 432 470 417 Z");
  });

  stripe(backFoot);
  inside(backFoot, () => {
    red("M 544 584 Q 533 634 470 651 L 393 729 L 383 752 L 350 753 L 380 617 Z M 459 637 L 415 661 L 446 601 Z M 437 741 Q 469 744 461 768 L 442 778 Q 455 752 437 741 Z M 402 748 Q 426 747 426 773 L 405 781 Q 420 762 402 748 Z");
    stripe("M 389 669 L 435 685 L 411 656 Z");
  });
  stripe(farPaw);
  inside(farPaw, () => {
    red("M 1138 598 Q 1198 609 1212 652 L 1297 697 L 1238 682 L 1198 666 Q 1167 613 1138 598 Z M 1264 659 L 1332 692 L 1307 699 Z M 1351 701 Q 1411 691 1419 739 L 1409 753 Q 1413 719 1378 712 Q 1407 732 1397 762 L 1379 764 Q 1383 735 1356 726 Q 1375 749 1363 772 L 1329 749 Z");
  });

  knockout(body, "M 438 621 C 542 595 566 495 655 516 C 729 533 806 599 928 540 Q 1031 486 1159 467 L 1245 636 L 520 682 Z");
  inside(body, () => {
    stripe("M 36 732 Q 43 758 69 767 Q 70 714 95 691 Q 78 735 88 772 L 109 782 Q 88 732 120 695 L 120 721 Q 164 672 178 724 L 222 719 Q 191 671 210 627 Q 177 657 144 660 L 154 613 L 39 650 Z");
    stripe("M 210 602 Q 253 633 226 688 Q 280 661 277 579 Z M 281 567 Q 318 587 290 635 Q 350 600 338 535 Z M 301 672 Q 324 627 372 601 Q 351 638 353 650 Z M 369 438 Q 419 451 477 432 Q 442 479 351 493 Z");
    stripe("M 315 532 C 367 533 400 479 457 482 C 399 503 416 541 352 573 L 370 541 Q 322 575 310 565 Z M 377 626 Q 451 535 512 528 Q 454 561 437 640 Z M 460 627 Q 496 581 543 550 Q 517 613 494 650 Z");
    stripe("M 406 401 Q 495 391 502 457 Q 515 415 488 361 L 437 361 Z M 504 360 C 523 400 570 414 529 504 Q 599 461 557 350 Z M 561 355 Q 594 389 587 444 Q 611 439 626 395 Q 598 469 642 500 Q 631 443 681 375 Z");
    stripe("M 684 382 C 727 446 652 461 710 515 Q 696 472 762 396 Z M 732 525 Q 797 468 792 381 L 743 395 Q 786 434 732 525 Z M 684 582 Q 700 546 684 504 Q 731 534 732 599 Z M 745 610 Q 777 564 772 518 Q 803 557 789 626 Z");
    stripe("M 804 380 Q 851 430 792 507 Q 872 463 869 360 Z M 857 507 Q 860 437 921 358 L 884 369 Q 885 447 857 507 Z M 830 588 Q 844 540 830 511 Q 876 545 869 604 Z M 908 358 Q 955 395 901 475 Q 980 440 975 333 Z");
    stripe("M 971 329 Q 996 391 951 430 Q 1025 397 1047 308 Z M 1051 319 Q 1051 378 1018 404 L 1095 400 L 1115 306 Z");
  });

  knockout(foreleg, "M 933 617 C 1015 636 1073 586 1208 564 L 1359 552 Q 1429 548 1473 619 L 1542 642 L 1432 699 L 990 699 Z");
  inside(foreleg, () => {
    stripe("M 911 463 Q 945 492 1018 473 Q 984 520 897 507 Z M 879 510 Q 935 560 1016 525 Q 969 572 889 575 Z M 890 570 Q 948 607 1013 568 Q 985 622 907 607 Z");
    stripe("M 951 642 Q 1034 616 1047 557 Q 1061 615 1025 655 Z M 1087 471 C 1128 499 1128 540 1097 578 Q 1172 551 1153 464 Z M 1146 467 L 1196 529 L 1183 571 Q 1246 552 1239 476 Z");
    stripe("M 1231 623 Q 1223 579 1259 551 Q 1245 591 1283 623 Z M 1266 481 Q 1310 501 1285 548 Q 1332 527 1330 478 Z M 1338 491 Q 1363 512 1331 550 Q 1385 537 1394 482 Z M 1397 479 Q 1408 508 1384 535 Q 1429 517 1449 480 Z");
    stripe("M 1419 589 Q 1428 555 1462 549 Q 1436 563 1456 606 L 1479 627 L 1521 615 Q 1526 557 1479 532 Q 1545 549 1535 610 Q 1550 578 1523 555 L 1553 552 L 1574 632 L 1481 678 Z");
    stripe("M 1456 571 Q 1496 564 1510 627 L 1493 628 Q 1488 588 1456 571 Z");
  });

  stripe(ear);
  cut("M 1257 300 Q 1261 272 1280 278 Q 1293 283 1278 311 Z");
  red(head);
  inside(head, () => {
    cut("M 1100 429 L 1167 444 L 1146 413 L 1199 428 L 1188 394 Q 1218 409 1240 393 Q 1274 367 1304 396 L 1352 384 L 1429 409 L 1376 586 L 1154 503 Z");
    stripe("M 1102 247 Q 1141 226 1175 264 L 1190 293 Q 1169 279 1154 290 Q 1146 310 1173 321 Q 1134 330 1111 300 Z");
    cut("M 1132 268 Q 1140 260 1157 273 Q 1139 280 1148 305 Q 1126 292 1132 268 Z");
    stripe("M 1023 345 Q 1104 327 1153 382 Q 1094 358 1029 383 Z M 1001 382 L 1071 382 Q 1099 421 1166 423 Q 1100 455 1020 412 Z M 1075 430 Q 1124 469 1184 457 L 1147 481 L 1210 479 L 1183 511 L 1090 470 Z");
    stripe("M 1157 327 Q 1223 329 1246 385 Q 1181 340 1157 327 Z M 1154 367 L 1208 382 L 1229 403 Q 1173 395 1154 367 Z M 1182 274 Q 1216 280 1219 326 Q 1236 302 1252 269 Z M 1257 273 L 1248 324 Q 1275 314 1294 294 Z M 1301 292 L 1281 336 Q 1315 318 1320 312 Z");
    stripe("M 1234 327 L 1309 351 L 1319 375 L 1306 365 C 1283 386 1252 370 1234 327 Z");
    cut("M 1258 346 L 1298 357 Q 1275 374 1258 346 Z");
    stripe("M 1274 349 L 1288 354 L 1283 365 L 1274 361 Z M 1317 365 Q 1341 389 1370 385 L 1329 391 Z");
    stripe("M 1343 378 L 1417 392 L 1412 433 L 1383 446 L 1363 427 Q 1339 421 1343 378 Z");
    cut("M 1360 404 L 1389 410 L 1374 421 Z");
    stripe("M 1216 418 C 1257 450 1304 433 1331 433 Q 1359 433 1375 418 L 1394 443 L 1350 468 L 1332 470 Q 1330 480 1349 489 L 1368 495 Q 1352 522 1312 522 Q 1252 522 1216 418 Z");
    red("M 1254 459 Q 1294 474 1308 494 L 1335 500 Q 1279 523 1254 459 Z");
    cut("M 1276 437 L 1314 433 L 1290 451 Z M 1313 431 L 1337 430 Q 1336 462 1321 479 Q 1324 452 1313 431 Z M 1270 478 L 1288 496 L 1291 476 L 1304 500 L 1313 482 Q 1320 504 1338 507 L 1307 509 Z");
    stripe("M 1182 476 Q 1283 560 1363 508 L 1361 571 L 1206 550 Z M 1263 407 L 1274 404 L 1277 411 L 1265 413 Z M 1291 416 L 1301 413 L 1303 420 L 1293 422 Z M 1292 396 L 1302 395 L 1305 400 L 1293 403 Z");
  });
}

function lettering(ctx: Surface, word: string, bounds: InkBox, color: string) {
  ctx.save();
  ctx.font = FONT;
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  ctx.fontKerning = "normal";
  if ("letterSpacing" in ctx) ctx.letterSpacing = "-7px";
  const box = ctx.measureText(word);
  const w = Math.max(1, box.actualBoundingBoxLeft + box.actualBoundingBoxRight || box.width);
  const h = Math.max(1, box.actualBoundingBoxAscent + box.actualBoundingBoxDescent || 180);
  const fitX = bounds.width / w;
  const fitY = bounds.height / h;
  const sy = Math.min(fitY, Math.max(fitY * 0.68, fitX * 3.8));
  const sx = Math.min(fitX, sy * 1.65);
  ctx.translate(bounds.x + bounds.width / 2, bounds.y + (bounds.height - h * sy) / 2);
  if (color === RED) ctx.translate(2.6, 1.7);
  ctx.scale(sx, sy);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.2;
  ctx.lineJoin = "round";
  const x = box.actualBoundingBoxLeft - w / 2;
  const y = box.actualBoundingBoxAscent;
  ctx.strokeText(word, x, y);
  ctx.fillText(word, x, y);
  ctx.restore();
}

/** Example artwork. Pass this renderer explicitly to opt in to the tiger. */
export const tigerPlate: InkPlateRenderer = ({ ctx, orientation, color, drawWord }) => {
  const mobile = orientation === "portrait";
  drawWord(mobile
    ? { x: 65, y: 66, width: 1270, height: 569 }
    : { x: 55, y: 51, width: 1490, height: 415 });
  if (mobile) {
    ctx.translate(700, 987);
    ctx.rotate(-0.62);
    ctx.scale(0.935, 0.935);
    ctx.translate(-800, -520);
  }
  // The cut, tapered shapes anchor the leap without a raster shadow.
  ctx.fillStyle = color;
  ctx.fill(new Path2D("M 494 733 L 1049 695 L 1166 727 L 930 741 L 1013 753 L 575 768 L 777 737 Z"));
  ctx.fillStyle = RED;
  ctx.fill(new Path2D("M 540 703 L 831 682 L 743 700 Z M 1047 750 L 1199 738 L 1252 755 Z"));
  tiger(ctx, color);
};

function makePlate(pixelWidth: number, pixelHeight: number, word: string, mobile: boolean, ink: InkPlate["ink"], render?: InkPlateRenderer) {
  const canvas = document.createElement("canvas");
  canvas.width = pixelWidth;
  canvas.height = pixelHeight;
  const ctx = canvas.getContext("2d", { alpha: false })!;
  const width = mobile ? 1400 : 1600;
  const height = mobile ? 1670 : 820;
  ctx.scale(pixelWidth / width, pixelHeight / height);
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, width, height);
  const drawWord = (box: InkBox = { x: width * 0.04, y: height * 0.13, width: width * 0.92, height: height * 0.74 }) => {
    lettering(ctx, word, box, RED);
    if (ink === "black") lettering(ctx, word, box, BLACK);
  };
  if (!render) drawWord();
  else render({
    ctx, width, height, word, ink, drawWord,
    orientation: mobile ? "portrait" : "landscape",
    color: COLORS[ink],
    colors: COLORS,
  });
  return canvas;
}

function Squeegee() {
  return (
    <div className="ink-tool-art" aria-hidden="true">
      <svg viewBox="0 0 100 900" preserveAspectRatio="none">
        <path fill="#131819" d="M5 8H96V892H5Z" />
        <path fill="#424b48" d="M7 11H93V889H7Z" />
        <path fill="#191f1f" d="M10 12H91V890H10Z" />
        <path fill="#928476" d="M14 4H86Q88 4 88 9V895Q88 900 83 900H15Q12 900 12 896V9Z" />
        <path fill="#c38552" d="M13 1H81V895H13Z" />
        <path fill="#dea168" d="M17 0H76V892H17Z" />
        <path fill="#edb879" d="M19 0H68V892H19Z" />
        <path fill="#f3c68a" d="M21 0H30V892H21Z" />
        <g fill="none" strokeLinecap="round">
          {Array.from({ length: 22 }, (_, i) => {
            const x = 20 + i * 2.48;
            const y = (i * 91) % 187;
            const bend = 1.9 * Math.sin(i * 5);
            return (
              <path
                key={i}
                d={"M" + x + " " + y + "q" + bend + " 76 0 151t0 200t0 169t0 182"}
                stroke={i % 3 ? "#8f461d" : "#fff3c1"}
                strokeWidth={i % 4 === 1 ? 1.2 : 0.65}
                opacity={i % 2 ? 0.15 : 0.25}
              />
            );
          })}
        </g>
        <path fill="#794123" d="M66 2H68V892H66Z M13 889H78V895H13Z" />
        <path fill="#65706c" d="M72 4H88V890H72Z" />
        <path fill="#d2d3cc" d="M73 3H85V887H73Z" />
        <path fill="#fffdf3" d="M73 3H75V887H73Z" />
        <path fill="#fbd69e" d="M15 1H69V6H15Z" />
        <path fill="#935b32" d="M22 14H24V306L22 321Z M63 801L60 789V512L63 517Z" />
      </svg>
      {[7, 27, 50, 73, 93].map((top, index) => (
        <span
          key={top}
          className="ink-fastener"
          style={{ top: top + "%", transform: "rotate(" + (index * 47 + 15) + "deg)" }}
        />
      ))}
      <svg className="ink-pull-sign" viewBox="0 0 44 24">
        <path d="M12 2 2 12l10 10M32 2l10 10-10 10M3 12h38" fill="none" stroke="currentColor" strokeWidth="3.5" />
      </svg>
    </div>
  );
}

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const initialStatus: InkStatus = { phase: "black", running: false };

export function Ink({ word = "ROAR", renderPlate, ariaLabel, className = "", onStatusChange, ref }: InkProps) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bladeRef = useRef<HTMLDivElement>(null);
  const controller = useRef<InkHandle | null>(null);
  const currentWord = word.trim().replace(/\s+/g, " ") || "ROAR";
  const textRef = useRef(currentWord);
  const rendererRef = useRef(renderPlate);
  const refresh = useRef<(() => void) | null>(null);
  const [status, setStatus] = useState(initialStatus);

  useImperativeHandle(ref, () => ({
    print: () => controller.current?.print(),
    pause: () => controller.current?.pause(),
    clear: () => controller.current?.clear(),
  }), []);

  useEffect(() => { onStatusChange?.(status); }, [onStatusChange, status]);
  useEffect(() => {
    textRef.current = currentWord;
    rendererRef.current = renderPlate;
    refresh.current?.();
  }, [currentWord, renderPlate]);

  useEffect(() => {
    const sheet = sheetRef.current!;
    const canvas = canvasRef.current!;
    const blade = bladeRef.current!;
    const ctx = canvas.getContext("2d", { alpha: false })!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let plates: [Plate, Plate] | null = null;
    let cachedWord = "";
    let cachedRenderer: InkPlateRenderer | undefined;
    let cachedFont = false;
    let phase: InkStatus["phase"] = "black";
    let x = 0.277;
    let coverage = 1 - x;
    let width = 0;
    let gap = 0;
    let frame = 0;
    let redraw = 0;
    let running = false;
    let alive = true;
    let pointer: number | null = null;
    let origin = 0;
    let offset = 0;
    let lastTime = 0;
    let downX = 0;
    let downY = 0;
    let moved = false;
    let sealed = false;
    let pendingX = x;
    let pressure = 0.5;
    let speed = 0;

    function report() {
      setStatus((s) => s.phase === phase && s.running === running ? s : { phase, running });
    }

    function locate() {
      const pixels = (width + 2 * gap) * x - gap;
      const slope = reduce.matches ? 0 : -speed * 0.56;
      blade.style.transform = "translate3d(" + pixels + "px,0,0) translateX(-50%) rotate(" + slope + "deg)";
      blade.style.setProperty("--ink-swell", String(0.92 + pressure * 0.25 + Math.abs(speed) * 0.16));
      blade.dataset.side = phase === "red" ? "right" : "left";
      sheet.setAttribute("aria-valuenow", String(Math.round(100 * x)));
      const label = phase === "complete" ? "Print complete" :
        (phase === "red" ? "Vermilion" : "Black") + " pass, " + Math.round(100 * coverage) + "% printed";
      sheet.setAttribute("aria-valuetext", label);
    }

    function stamp(from: number, to: number) {
      if (!plates || phase === "complete" || to <= from) return;
      const key = phase === "black";
      const { width: w, height: h } = canvas;
      const sign = key ? -1 : 1;
      const position = (progress: number) => {
        const n = (progress * (width + 2 * gap) - gap) * w / width;
        return key ? w - n : n;
      };
      const a = position(from);
      const b = position(to);
      const grain = Math.max(0.8, w / 1100) * (1.65 - pressure + Math.abs(speed));
      // Repaint just the traversed band. A short overlap closes the last wet edge.
      const start = a - sign * (grain * 8 + h * 0.01);
      const finish = b + sign * (grain * 3 + h * 0.01);
      const left = Math.max(0, Math.floor(Math.min(start, finish)));
      const span = Math.min(w, Math.ceil(Math.max(start, finish))) - left;
      if (span <= 0) return;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(start, 0);
      for (let i = 0; i <= 192; i++) {
        const v = i / 192;
        const ripple = 0.46 * Math.sin(2.36 * i) + 0.32 * Math.sin(i * 0.55) + 0.4 * Math.cos(i * 0.1);
        ctx.lineTo(b + grain * ripple + speed * (v - 0.5) * h * 0.009, v * h);
      }
      ctx.lineTo(start, h);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(plates[key ? 1 : 0], left, 0, span, h, left, 0, span, h);
      ctx.restore();
    }

    function compose() {
      if (!plates) return;
      if (phase === "complete") {
        ctx.drawImage(plates[1], 0, 0);
      } else {
        if (phase === "red") {
          ctx.fillStyle = PAPER;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.globalAlpha = 0.095;
        }
        ctx.drawImage(plates[0], 0, 0);
        ctx.globalAlpha = 1;
        stamp(0, coverage);
      }
      locate();
    }

    function rebuild() {
      const rect = sheet.getBoundingClientRect();
      if (pointer !== null && width !== rect.width) pause();
      width = rect.width;
      gap = blade.offsetWidth / 2 + 3;
      if (!width || !rect.height) {
        plates = null;
        return;
      }
      const mobile = rect.height > width;
      const scale = Math.min(window.devicePixelRatio || 1, 2.5, 2450 / Math.max(width, rect.height));
      const w = Math.max(1, Math.round(width * scale));
      const h = Math.max(1, Math.round(rect.height * scale));
      const word = textRef.current;
      const render = rendererRef.current;
      const loaded = document.fonts?.check(FONT, word) ?? true;
      if (plates && canvas.width === w && canvas.height === h &&
          word === cachedWord && render === cachedRenderer && loaded === cachedFont) {
        locate();
        return;
      }
      canvas.width = w;
      canvas.height = h;
      plates = [
        makePlate(w, h, word, mobile, "red", render),
        makePlate(w, h, word, mobile, "black", render),
      ];
      cachedWord = word;
      cachedRenderer = render;
      cachedFont = loaded;
      compose();
      if (!loaded) document.fonts.load(FONT, word).then(scheduleRebuild, () => undefined);
    }
    function scheduleRebuild() {
      if (redraw || !alive) return;
      redraw = requestAnimationFrame(() => { redraw = 0; rebuild(); });
    }

    function move(next: number, time: number) {
      const target = clamp(next);
      if (phase === "complete") {
        if (!target || (pointer !== null && sealed)) return;
        phase = "red";
        coverage = 0;
        compose();
        report();
      }
      const velocity = (target - x) * 920 / Math.max(10, time - lastTime);
      speed = Math.max(-1, Math.min(1, velocity * 0.55 + speed * 0.45));
      lastTime = time;
      x = target;
      const progress = phase === "red" ? x : 1 - x;
      if (progress > coverage) {
        stamp(coverage, progress);
        coverage = progress;
      }
      if (coverage >= 1) {
        phase = phase === "red" ? "black" : "complete";
        sealed = phase === "complete" && pointer !== null;
        coverage = 0;
        speed = 0;
        compose();
        report();
      }
      locate();
    }

    function pause() {
      cancelAnimationFrame(frame);
      frame = 0;
      if (pointer !== null && sheet.hasPointerCapture(pointer)) sheet.releasePointerCapture(pointer);
      pointer = null;
      delete sheet.dataset.dragging;
      running = false;
      speed = 0;
      pressure = 0.5;
      locate();
      report();
    }
    function clear() {
      pause();
      phase = "red";
      x = coverage = 0;
      compose();
      report();
    }
    function finish() {
      pause();
      phase = "complete";
      x = coverage = 0;
      compose();
      report();
    }
    function print() {
      if (reduce.matches) { finish(); return; }
      if (phase === "complete") clear();
      else pause();
      running = true;
      report();
      let start = performance.now();
      let initial = x;
      let goal = phase === "red" ? 1 : 0;
      let duration = 320 + 1190 * Math.abs(goal - initial);
      function step(now: number) {
        const t = clamp((now - start) / duration);
        const ease = t * t * (3 - 2 * t);
        move(t === 1 ? goal : initial + ease * (goal - initial), now);
        if (t === 1) {
          if (phase === "complete") { pause(); return; }
          initial = x;
          goal = 0;
          start = now + 190;
          duration = 1510;
        }
        frame = requestAnimationFrame(step);
      }
      frame = requestAnimationFrame(step);
    }

    function down(e: PointerEvent) {
      if (!e.isPrimary || e.button !== 0 || pointer !== null) return;
      pause();
      pointer = e.pointerId;
      sheet.setPointerCapture(pointer);
      sheet.dataset.dragging = "";
      origin = sheet.getBoundingClientRect().left - gap;
      const delta = e.clientX - origin - x * (width + 2 * gap);
      offset = Math.abs(delta) <= gap + 7 ? delta : 0;
      downX = e.clientX;
      downY = e.clientY;
      moved = false;
      sealed = false;
      pendingX = x;
      lastTime = performance.now();
    }
    function drag(e: PointerEvent) {
      if (pointer !== e.pointerId) return;
      if (!moved && e.pointerType === "touch") {
        const dx = Math.abs(e.clientX - downX);
        const dy = Math.abs(e.clientY - downY);
        if (dy > 5 && dy > dx) return;
        if (dx < 4 && e.type !== "pointerup") return;
      }
      moved = true;
      const travel = width + 2 * gap;
      const raw = e.clientX - origin;
      const adjusted = raw - offset;
      const edge = gap + Math.min(9, width * 0.025);
      // The sheet ends before the blade's travel does. Tapping the stock's
      // actual edge must finish the pass even on the narrowest phone.
      if (Math.min(raw, adjusted) <= edge) pendingX = 0;
      else if (Math.max(raw, adjusted) >= travel - edge) pendingX = 1;
      else pendingX = adjusted / travel;
      pressure = e.pressure || 0.5;
      if (!frame) {
        frame = requestAnimationFrame((time) => {
          frame = 0;
          move(pendingX, time);
        });
      }
    }
    function release(e: PointerEvent) {
      if (pointer !== e.pointerId) return;
      if (e.type === "pointerup") {
        drag(e);
        if (moved) move(pendingX, performance.now());
      }
      pause();
    }
    function keydown(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const stride = e.shiftKey ? 0.2 : 0.05;
      switch (e.key) {
        case " ":
        case "Enter":
          if (!e.repeat) { if (running) pause(); else print(); }
          break;
        case "Home": clear(); break;
        case "End": finish(); break;
        case "Escape": pause(); break;
        case "ArrowRight":
        case "ArrowUp":
        case "ArrowLeft":
        case "ArrowDown": {
          pause();
          const direction = e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : -1;
          const n = x + direction * stride;
          move(n < 0.001 ? 0 : n > 0.999 ? 1 : n, performance.now());
          speed = 0;
          locate();
          break;
        }
        default: return;
      }
      e.preventDefault();
    }
    function motionChange() {
      if (running && reduce.matches) finish();
    }
    controller.current = { pause, clear, print };
    refresh.current = scheduleRebuild;
    const resize = new ResizeObserver(scheduleRebuild);
    resize.observe(sheet);
    sheet.addEventListener("pointerdown", down);
    sheet.addEventListener("pointermove", drag);
    sheet.addEventListener("pointerup", release);
    sheet.addEventListener("pointercancel", release);
    sheet.addEventListener("lostpointercapture", release);
    sheet.addEventListener("keydown", keydown);
    window.addEventListener("blur", pause);
    window.addEventListener("resize", scheduleRebuild);
    reduce.addEventListener("change", motionChange);
    rebuild();
    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      cancelAnimationFrame(redraw);
      controller.current = null;
      refresh.current = null;
      resize.disconnect();
      sheet.removeEventListener("pointerdown", down);
      sheet.removeEventListener("pointermove", drag);
      sheet.removeEventListener("pointerup", release);
      sheet.removeEventListener("pointercancel", release);
      sheet.removeEventListener("lostpointercapture", release);
      sheet.removeEventListener("keydown", keydown);
      window.removeEventListener("blur", pause);
      window.removeEventListener("resize", scheduleRebuild);
      reduce.removeEventListener("change", motionChange);
    };
  }, []);

  return (
    <div className={"ink-press " + className} data-phase={status.phase} data-running={status.running}>
      <div className="ink-bed">
        <div
          className="ink-sheet"
          ref={sheetRef}
          role="slider"
          tabIndex={0}
          aria-label={(ariaLabel || "Print " + currentWord) + ". Use the arrow keys to pull the squeegee, Space to print, Home to clear or End to finish."}
          aria-keyshortcuts="ArrowLeft ArrowRight Space Enter Home End Escape"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={28}
        >
          <canvas className="ink-paper" ref={canvasRef} aria-hidden="true" />
          <div className="ink-tool" ref={bladeRef} aria-hidden="true">
            <Squeegee />
          </div>
        </div>
      </div>
    </div>
  );
}
