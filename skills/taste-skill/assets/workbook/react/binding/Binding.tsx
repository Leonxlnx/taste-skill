"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent as KeyEvent, PointerEvent as PointerInput } from "react";
import "./binding.css";

export type BindingCover = {
  /** One or two lines, separated by a newline. */
  title: string;
  author: string;
  alt: string;
  /** Illustration for the inlay. Defaults to the first plate. */
  image?: string;
  /** Optional silhouette, in the coordinates of the original illustration. */
  cutout?: {
    path: string;
    original: readonly [width: number, height: number];
    crop: readonly [x: number, y: number, width: number, height: number];
  };
  /** A complete cover design replaces the foil, lettering and inlay. */
  jacket?: string;
  cloth?: string;
};

export type BindingPlate = {
  title: string;
  src: string;
  alt: string;
  note?: string;
  credit?: string;
  source?: string;
};

export type BindingProps = {
  cover: BindingCover;
  plates: readonly BindingPlate[];
  credit?: string;
  /** Zero is the front board. The plates start at one. */
  initialPage?: number;
  onPageChange?: (page: number, plate: BindingPlate | null) => void;
  className?: string;
  style?: CSSProperties;
};

type Ctx = CanvasRenderingContext2D;
type Sheet = HTMLCanvasElement;
type Point = { x: number; y: number };
type Vertex = Point & { z: number };
type Projection = (x: number, y: number, z: number) => Vertex;
type Surface = (u: number, v: number) => Vertex;
type Side = -1 | 1;
type GetImage = (source: string) => HTMLImageElement | undefined;
type View = "book" | "index" | "inspect";
type Volume = { page: number; count: number };

// Model units. The boards extend beyond the text block on three sides.
const W = 742, H = 1000, BOARD_W = 760, BOARD_H = 1028, BOARD_T = 10, DEPTH = 92;
const PI = Math.PI;
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (x: number) => x * x * (3 - 2 * x);
const plainTitle = (s: string) => s.replace(/\s+/g, " ").trim();
const folio = (i: number) => ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"][i] ?? String(i);
const pageIndex = (i: number, n: number) => clamp(Number.isFinite(i) ? Math.round(i) : 0, 0, n);

function randomSource(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function makeSurface(width: number, height: number, scale = 1) {
  const c = document.createElement("canvas");
  c.width = Math.round(width * scale);
  c.height = Math.round(height * scale);
  const g = c.getContext("2d")!;
  g.scale(c.width / width, c.height / height);
  g.imageSmoothingQuality = "high";
  return g;
}

function wash(g: Ctx, x0: number, y0: number, x1: number, y1: number, stops: readonly (readonly [number, string])[]) {
  const color = g.createLinearGradient(x0, y0, x1, y1);
  for (const [at, shade] of stops) color.addColorStop(at, shade);
  return color;
}

function texture(kind: "cloth" | "stock" | "table") {
  const g = makeSurface(288, 288);
  const rng = randomSource(kind === "cloth" ? 347 : 824);
  const data = g.createImageData(288, 288);
  const threads = Array.from({ length: 288 }, () => rng() - 0.5);
  for (let y = 0, i = 0; y < 288; y++) {
    for (let x = 0; x < 288; x++, i += 4) {
      let light = (rng() + rng() - 1) * (kind === "stock" ? 32 : 39);
      if (kind === "cloth") {
        const warp = ((x >> 2) + (y >> 2)) % 2;
        const fibre = warp ? x : y;
        light += [22, 7, -13, -32][fibre % 4] + threads[fibre] * 24;
        light += 9 * (threads[x] + threads[y]);
      }
      data.data[i] = data.data[i + 1] = data.data[i + 2] = light > 0 ? 255 : 0;
      data.data[i + 3] = Math.abs(light);
    }
  }
  g.putImageData(data, 0, 0);
  if (kind !== "cloth") {
    for (let k = 0; k < 380; k++) {
      const x = rng() * 288, y = rng() * 288;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + rng() * 4, y - 1, x + rng() * 7, y + rng() * 3);
      g.strokeStyle = rng() > 0.5 ? "#41352517" : "#ffffff26";
      g.lineWidth = rng() + 0.3;
      g.stroke();
    }
  }
  return g.canvas;
}

function pattern(g: Ctx, tile: Sheet, x: number, y: number, width: number, height: number, alpha: number) {
  g.save();
  g.globalAlpha = alpha;
  g.fillStyle = g.createPattern(tile, "repeat")!;
  g.fillRect(x, y, width, height);
  g.restore();
}

function placeImage(g: Ctx, img: HTMLImageElement, x: number, y: number, w: number, h: number, fill = false) {
  const f = (fill ? Math.max : Math.min)(w / img.naturalWidth, h / img.naturalHeight);
  const iw = img.naturalWidth * f, ih = img.naturalHeight * f;
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  g.drawImage(img, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih);
  g.restore();
}

function disc(g: Ctx, cx: number, cy: number, r: number) {
  g.beginPath();
  g.arc(cx, cy, r, 0, PI * 2);
}

// Hairlines of a palm leaf are individually engraved along each blade.
function palm(g: Ctx, x: number, y: number, size: number, angle: number, ink: string | CanvasGradient) {
  g.save();
  g.translate(x, y);
  g.scale(size, size);
  g.rotate(angle);
  const random = randomSource(511);
  g.strokeStyle = ink;
  g.fillStyle = ink;
  for (let n = -7; n <= 7; n++) {
    g.save();
    g.rotate(n * 0.159);
    const length = 230 - 1.65 * n * n + random() * 19;
    const offset = n * 4 + 8;
    const split = length * (0.62 + random() * 0.22);
    const tip = offset * 1.85;
    g.lineWidth = 1.35;
    g.beginPath();
    g.moveTo(0, 0);
    g.bezierCurveTo(-9, split * 0.53, offset - 24, split, tip - 4, length);
    g.quadraticCurveTo(offset - 4, split + 22, offset + 2, split);
    g.quadraticCurveTo(offset + 17, split + 37, tip + 11, length - 9);
    g.bezierCurveTo(offset + 23, split - 3, 10, split * 0.38, 0, 0);
    g.stroke();
    g.lineWidth = 0.9;
    for (let k = -2; k <= 2; k++) {
      g.beginPath();
      g.moveTo(0, 1);
      g.quadraticCurveTo(k * 3 - 2, split * 0.5, offset + k * 3, split - Math.abs(k));
      g.stroke();
    }
    g.restore();
  }
  g.restore();
}

function gold(g: Ctx) {
  return wash(g, 50, 20, 780, 1000, [
    [0, "#ab7d3d"], [0.14, "#f7e3a8"], [0.31, "#e3bf75"], [0.42, "#ffecab"],
    [0.54, "#d5a252"], [0.74, "#e8c47e"], [0.84, "#ffecbd"], [1, "#b4823b"],
  ]);
}

function printCover(cover: BindingCover, first: BindingPlate | undefined, image: GetImage, cloth: Sheet, grain: Sheet) {
  const g = makeSurface(BOARD_W, BOARD_H, 1.8);
  const ink = gold(g), cx = 406, cy = 546;
  const illustration = cover.jacket ?? cover.image ?? first?.src;
  const art = illustration ? image(illustration) : undefined;
  g.fillStyle = cover.cloth ?? "#083e43";
  g.fillRect(0, 0, BOARD_W, BOARD_H);
  g.fillStyle = wash(g, 44, -30, 714, 1000, [[0, "#d4fff921"], [0.48, "#04232817"], [1, "#000e18a8"]]);
  g.fillRect(0, 0, BOARD_W, BOARD_H);

  if (cover.jacket && art) {
    placeImage(g, art, 0, 0, BOARD_W, BOARD_H, true);
  } else {
    // The foiled border sits inside a second, blind impression.
    g.lineJoin = "round";
    for (const inset of [0, 5, 13]) {
      const x = 71 + inset, y = 30 + inset, r = 28;
      const endX = BOARD_W - 29 - inset, endY = BOARD_H - y;
      g.beginPath();
      g.moveTo(x + r, y);
      g.lineTo(endX - r, y);
      g.quadraticCurveTo(endX - r, y + r, endX, y + r);
      g.lineTo(endX, endY - r);
      g.quadraticCurveTo(endX - r, endY - r, endX - r, endY);
      g.lineTo(x + r, endY);
      g.quadraticCurveTo(x + r, endY - r, x, endY - r);
      g.lineTo(x, y + r);
      g.quadraticCurveTo(x + r, y + r, x + r, y);
      g.closePath();
      g.strokeStyle = inset === 13 ? "#001319a8" : ink;
      g.lineWidth = inset === 5 ? 2.5 : 1.3;
      g.stroke();
    }
    for (const x of [83, 719]) {
      for (const y of [42, BOARD_H - 42]) {
        disc(g, x, y, 4);
        g.fillStyle = ink;
        g.fill();
      }
    }
    // Presswork beneath the raised central illustration.
    g.save();
    g.beginPath();
    g.rect(87, 292, 629, 582);
    g.clip();
    g.globalAlpha = 0.6;
    palm(g, 119, 573, 1.55, -0.58, "#001a22");
    palm(g, 693, 469, 1.8, 0.57, "#001b22");
    g.restore();
    disc(g, cx, cy, 218);
    g.fillStyle = ink;
    g.fill();
    g.strokeStyle = "#392b1e6e";
    g.lineWidth = 1.4;
    g.stroke();
    const rnd = randomSource(1003);
    for (let i = 0; i < 520; i++) {
      const a = i * (2 * PI / 520);
      const r = 88 + rnd() * 108;
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      g.lineTo(cx + Math.cos(a) * 216, cy + Math.sin(a) * 216);
      g.strokeStyle = i % 2 ? "#7045143e" : "#fff3c442";
      g.lineWidth = rnd() * 1.35 + 0.5;
      g.stroke();
    }
    g.strokeStyle = ink;
    for (const r of [224, 233]) {
      disc(g, cx, cy, r);
      g.lineWidth = r === 224 ? 2.6 : 1.35;
      g.stroke();
    }
    for (let n = 0; n < 180; n++) {
      const a = n * PI / 90;
      const end = n % 6 === 0 ? 254 : n % 3 === 0 ? 248 : 242;
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * 236, cy + Math.sin(a) * 236);
      g.lineTo(cx + Math.cos(a) * end, cy + Math.sin(a) * end);
      g.stroke();
    }
    pattern(g, grain, 115, 290, 575, 535, 0.75);
    g.save();
    g.beginPath();
    g.rect(91, 312, 623, 571);
    g.clip();
    g.fillStyle = "#0a383b";
    g.beginPath();
    g.ellipse(327, 746, 149, 100, -0.25, 0, 2 * PI);
    g.fill();
    palm(g, 329, 647, 1.02, 0.24, ink);
    g.restore();

    if (art) {
      g.save();
      if (cover.cutout) {
        const { path, original, crop } = cover.cutout;
        const f = Math.min(607 / crop[2], 567 / crop[3]);
        const mask = new Path2D(path);
        g.translate(cx - crop[2] * f / 2, 601 - crop[3] * f / 2);
        g.scale(f, f);
        g.translate(-crop[0], -crop[1]);
        g.lineWidth = 10;
        g.strokeStyle = "#bd995d";
        g.shadowColor = "#03141794";
        g.shadowOffsetY = 4;
        g.shadowBlur = 7;
        g.stroke(mask);
        g.shadowColor = "transparent";
        g.clip(mask);
        g.drawImage(art, 0, 0, original[0], original[1]);
      } else {
        disc(g, cx, cy, 205);
        g.clip();
        placeImage(g, art, cx - 205, cy - 205, 410, 410, true);
      }
      g.restore();
    }
    g.textAlign = "center";
    g.fillStyle = ink;
    g.shadowColor = "#001113";
    g.shadowBlur = 2.2;
    g.shadowOffsetY = 2;
    const lines = cover.title.split("\n");
    if (lines.length > 1) {
      g.font = "108px Georgia, serif";
      g.fillText(lines[0], 402, 151, 565);
      const second = lines.slice(1).join(" ");
      if (second.startsWith("of ")) {
        g.font = "124px Georgia, serif";
        const word = second.slice(3);
        const dx = Math.min(395, g.measureText(word).width);
        g.fillText(word, 448, 263, 395);
        g.font = "italic 77px Georgia, serif";
        g.fillText("of", 389 - dx / 2, 250);
      } else {
        g.font = "115px Georgia, serif";
        g.fillText(second, 402, 264, 562);
      }
    } else {
      g.font = "110px Georgia, serif";
      g.fillText(cover.title, 402, 220, 560);
    }
    g.font = "57px Georgia, serif";
    g.fillText(cover.author, 402, 948, 540);
    g.shadowColor = "transparent";
  }
  // The book cloth wraps over a rounded board and dips into the hinge.
  pattern(g, cloth, 0, 0, BOARD_W, BOARD_H, cover.jacket ? 0.4 : 0.78);
  g.fillStyle = wash(g, 0, 0, 70, 0, [
    [0, "#00121bd9"], [0.08, "#00152162"], [0.24, "#d1fff927"], [0.46, "#ffffff0e"],
    [0.59, "#000b154c"], [0.7, "#000a11ab"], [0.76, "#000a1163"], [0.84, "#ffffff15"], [1, "#ffffff00"],
  ]);
  g.fillRect(0, 0, 70, BOARD_H);
  for (const y of [59, 88, 929, 958]) {
    g.fillStyle = wash(g, 0, y, 0, y + 9, [[0, "#ffeda16b"], [0.4, "#b1945f68"], [1, "#000f1c4c"]]);
    g.fillRect(3, y, 36, 8);
  }
  g.fillStyle = wash(g, 749, 0, 760, 0, [[0, "#00181500"], [0.77, "#ffe6b31f"], [1, "#0000009e"]]);
  g.fillRect(749, 0, 11, BOARD_H);
  g.strokeStyle = "#fffbe938";
  g.lineWidth = 3;
  g.strokeRect(2, 2, BOARD_W - 4, BOARD_H - 4);
  return g.canvas;
}

function rowsOfType(g: Ctx, text: string, width: number) {
  const rows: string[] = [];
  let line = "";
  for (const word of text.trim().split(/\s+/)) {
    const candidate = line ? line + " " + word : word;
    if (line && g.measureText(candidate).width > width) {
      rows.push(line);
      line = word;
    } else line = candidate;
  }
  if (line) rows.push(line);
  return rows;
}

function feather(g: Ctx, x: number, y: number) {
  const random = randomSource(21);
  g.save();
  g.translate(x, y);
  g.rotate(0.7);
  g.strokeStyle = "#294e4d";
  g.beginPath();
  g.moveTo(-20, 96);
  g.quadraticCurveTo(25, 30, 0, -89);
  g.lineWidth = 2.8;
  g.stroke();
  for (let i = 0; i < 80; i++) {
    const p = i / 80, t = p * 0.79;
    const a = -20 * t * t + 50 * (1 - t) * t;
    const b = 96 * t * t + 60 * (1 - t) * t - 89 * (1 - t) ** 2;
    const r = Math.pow(Math.sin(p * PI), 0.68) * 29;
    for (const side of [-1, 1]) {
      if (random() < 0.035) continue;
      const d = (r - random() * 2.5) * side * (side === -1 ? 1 : 0.79);
      const h = r * (0.56 + p * 0.65);
      g.beginPath();
      g.moveTo(a, b);
      g.quadraticCurveTo(a + d * 0.74, b - h * 0.57, a + d, b - h);
      g.lineWidth = 0.8 + random() * 1.65;
      g.stroke();
    }
  }
  g.restore();
}

function printPage(cover: BindingCover, item: BindingPlate, index: number, side: Side, image: GetImage, stock: Sheet) {
  const g = makeSurface(W, H, 1.65);
  g.fillStyle = "#faf8ef";
  g.fillRect(0, 0, W, H);
  g.textAlign = "center";
  const cx = W * 0.477;
  if (side === 1) {
    const art = image(item.src);
    if (art) {
      g.globalCompositeOperation = "multiply";
      placeImage(g, art, 45, 28, W - 69, H - 56);
      g.globalCompositeOperation = "source-over";
    } else {
      g.fillStyle = "#395155";
      g.font = "italic 44px Georgia, serif";
      g.fillText(item.title, W / 2, H / 2, 570);
    }
  } else {
    g.fillStyle = "#294d4b";
    g.font = "italic 28px Georgia, serif";
    g.fillText(plainTitle(cover.title), cx, 87, 510);
    feather(g, cx, 236);
    g.font = "30px Georgia, serif";
    g.fillText("Plate " + folio(index), cx, 368);
    g.fillStyle = "#112e32";
    let size = 74;
    g.font = "italic " + size + "px Georgia, serif";
    let title = rowsOfType(g, item.title, 580);
    while (title.length > 2 && size > 35) {
      size -= 3;
      g.font = "italic " + size + "px Georgia, serif";
      title = rowsOfType(g, item.title, 580);
    }
    const lineHeight = Math.min(87, 176 / Math.max(1, title.length));
    title.forEach((s, i) => g.fillText(s, cx, 506 + (i - (title.length - 1) / 2) * lineHeight, 560));
    g.fillStyle = "#36595a";
    g.fillRect(cx - 29, 609, 58, 1.8);
    size = 30;
    g.font = size + "px Georgia, serif";
    const note = item.note ?? item.alt;
    let body = rowsOfType(g, note, 510);
    while (body.length * size * 1.45 > 203 && size > 20) {
      size--;
      g.font = size + "px Georgia, serif";
      body = rowsOfType(g, note, 510);
    }
    const leading = Math.min(1.45 * size, 207 / Math.max(1, body.length));
    g.fillStyle = "#283636";
    body.forEach((s, i) => g.fillText(s, cx, 675 + i * leading, 534));
    g.fillStyle = "#446260";
    g.font = "italic 27px Georgia, serif";
    g.fillText(cover.author, cx, 929, 520);
  }
  // Warm pigment in the paper fibres, then the occlusion of the joint.
  pattern(g, stock, 0, 0, W, H, 0.38);
  g.fillStyle = wash(g, side > 0 ? 0 : W, 0, side > 0 ? W : 0, 0, [
    [0, "#1c1810aa"], [0.008, "#35282070"], [0.026, "#533e2540"], [0.066, "#63543d19"],
    [0.13, "#fffde70c"], [0.75, "#43351e02"], [0.97, "#7669470a"], [1, "#422b190f"],
  ]);
  g.fillRect(0, 0, W, H);
  g.strokeStyle = "#483a2521";
  g.lineWidth = 1.5;
  g.strokeRect(0.5, 0.5, W - 1, H - 1);
  return g.canvas;
}

function makePrints(cover: BindingCover, plates: readonly BindingPlate[], invalidate: () => void) {
  const images = new Map<string, HTMLImageElement>();
  const leaves = new Map<string, Sheet>();
  const grain = texture("stock");
  const cloth = texture("cloth");
  function image(src: string) {
    const existing = images.get(src);
    if (existing) return existing.complete && existing.naturalWidth ? existing : undefined;
    const img = new Image();
    images.set(src, img);
    img.decoding = "async";
    img.onload = () => {
      const front = cover.jacket ?? cover.image ?? plates[0]?.src;
      if (src === front) leaves.delete("board");
      plates.forEach((p, i) => { if (p.src === src) leaves.delete("right" + (i + 1)); });
      invalidate();
    };
    img.src = src;
    return undefined;
  }
  function get(key: string, paint: () => Sheet) {
    const sheet = leaves.get(key) ?? paint();
    leaves.delete(key);
    leaves.set(key, sheet);
    if (leaves.size > 6) {
      const oldest = leaves.keys().next().value;
      if (oldest !== undefined) leaves.delete(oldest);
    }
    return sheet;
  }
  return {
    cover: () => get("board", () => printCover(cover, plates[0], image, cloth, grain)),
    face: (i: number, side: Side) => get((side < 0 ? "left" : "right") + i,
      () => printPage(cover, plates[i - 1], i, side, image, grain)),
    preload(i: number) { if (plates[i - 1]) image(plates[i - 1].src); },
    dispose() {
      images.forEach(img => { img.onload = null; });
      images.clear();
      leaves.clear();
    },
  };
}
type Prints = ReturnType<typeof makePrints>;

function outline(g: Ctx, path: readonly Point[]) {
  g.beginPath();
  g.moveTo(path[0].x, path[0].y);
  for (let i = 1; i < path.length; i++) g.lineTo(path[i].x, path[i].y);
  g.closePath();
}

function polygon(g: Ctx, path: readonly Point[], color: string | CanvasGradient) {
  outline(g, path);
  g.fillStyle = color;
  g.fill();
}

function seam(g: Ctx, a: Point, b: Point, color: string, weight: number) {
  g.strokeStyle = color;
  g.lineWidth = weight;
  g.beginPath();
  g.moveTo(a.x, a.y);
  g.lineTo(b.x, b.y);
  g.stroke();
}

type GridPoint = Vertex & { u: number; v: number };
type Face = { a: GridPoint; b: GridPoint; c: GridPoint; depth: number };
type Lighting = (u: number, v: number, recto: boolean) => string;

// Each projected triangle has a right angle in paper coordinates at A.
// Expand only the screen-space clip. The ink keeps the exact UV coordinates.
function triangle(g: Ctx, face: Face, front: Sheet, back: Sheet, light?: Lighting) {
  const { a, b, c } = face;
  const dx = b.x - a.x, dy = b.y - a.y, ex = c.x - a.x, ey = c.y - a.y;
  const cross = dx * ey - dy * ex;
  const area = Math.abs(cross);
  if (area < 0.03) return;
  const recto = cross > 0;
  const ink = recto ? front : back;
  const x = (recto ? a.u : 1 - a.u) * ink.width, y = a.v * ink.height;
  const w = (recto ? 1 : -1) * (b.u - a.u) * ink.width;
  const h = (c.v - a.v) * ink.height;
  const amount = 0.72 / area;
  const pa = Math.hypot(dx - ex, dy - ey) * amount;
  const pb = Math.hypot(ex, ey) * amount;
  const pc = Math.hypot(dx, dy) * amount;
  g.save();
  g.beginPath();
  g.moveTo(a.x - clamp(pb * dx + pc * ex, -4, 4), a.y - clamp(pb * dy + pc * ey, -4, 4));
  g.lineTo(b.x + clamp(pa * dx + pc * (dx - ex), -4, 4), b.y + clamp(pa * dy + pc * (dy - ey), -4, 4));
  g.lineTo(c.x + clamp(pa * ex + pb * (ex - dx), -4, 4), c.y + clamp(pa * ey + pb * (ey - dy), -4, 4));
  g.closePath();
  g.clip();
  g.transform(dx / w, dy / w, ex / h, ey / h, a.x, a.y);
  const ox = Math.min(w, 0) - 6, oy = Math.min(h, 0) - 6;
  const sw = Math.abs(w) + 12, sh = Math.abs(h) + 12;
  g.drawImage(ink, x + ox, y + oy, sw, sh, ox, oy, sw, sh);
  if (light) {
    const shade = g.createLinearGradient(0, 0, w, 0);
    shade.addColorStop(0, light(a.u, a.v, recto));
    shade.addColorStop(1, light(b.u, b.v, recto));
    g.fillStyle = shade;
    g.fillRect(ox, oy, sw, sh);
  }
  g.restore();
}

function mesh(g: Ctx, ink: Sheet, at: Surface, nx: number, ny: number, back = ink, light?: Lighting) {
  let previous: GridPoint[] = [];
  const faces: Face[] = [];
  const ratio = g.getTransform().a;
  const right = g.canvas.width / ratio + 3, bottom = g.canvas.height / ratio + 3;
  for (let j = 0; j <= ny; j++) {
    const row: GridPoint[] = [];
    for (let i = 0; i <= nx; i++) {
      const u = i / nx, v = j / ny;
      const corner = { ...at(u, v), u, v };
      row.push(corner);
      if (!i || !j) continue;
      const b = previous[i], c = row[i - 1], a = previous[i - 1];
      // On a single-leaf layout, most of the verso has passed the edge
      // of the frame. Cull before constructing paths or sampling the ink.
      if (Math.max(a.x, b.x, c.x, corner.x) < -3 || Math.min(a.x, b.x, c.x, corner.x) > right ||
          Math.max(a.y, b.y, c.y, corner.y) < -3 || Math.min(a.y, b.y, c.y, corner.y) > bottom) continue;
      faces.push({ a, b, c, depth: a.z + b.z + c.z });
      faces.push({ a: corner, b: c, c: b, depth: corner.z + c.z + b.z });
    }
    previous = row;
  }
  if (light) faces.sort((a, b) => a.depth - b.depth);
  for (const face of faces) triangle(g, face, ink, back, light);
}

type Turn = {
  low: number;
  high: number;
  progress: number;
  corner: number;
  lift: number;
};
type Stage = {
  width: number;
  height: number;
  pixelRatio: number;
  single: boolean;
  tiltX: number;
  tiltY: number;
};
type BookBounds = { left: number; right: number; top: number; bottom: number; joint: number; pageWidth: number };

function studio(width: number, height: number, grain: Sheet) {
  const g = makeSurface(width, height, Math.min(1.25, 1920 / Math.max(width, height)));
  g.fillStyle = wash(g, width * 0.04, 0, width * 0.82, height, [
    [0, "#93acbe"], [0.26, "#b8cbd5"], [0.54, "#aac0cf"], [1, "#829eb3"],
  ]);
  g.fillRect(0, 0, width, height);
  // A soft band of daylight across a fibrous, blue-grey mount.
  g.fillStyle = wash(g, 0, 0, width * 0.87, height * 0.71, [
    [0, "#20355243"], [0.12, "#1c395731"], [0.21, "#39536e00"], [0.34, "#fffce41e"],
    [0.56, "#fff7e516"], [0.69, "#ccd7de04"], [0.84, "#183a5510"], [1, "#102e4c20"],
  ]);
  g.fillRect(0, 0, width, height);
  pattern(g, grain, 0, 0, width, height, 0.65);
  return g.canvas;
}

function camera(stage: Stage, opened: number, moving: number, leaf: boolean) {
  const { width, height, single } = stage;
  const t = ease(opened);
  const closedFit = Math.min(width * (single ? 0.934 : 0.84) / (single ? 826 : 888),
    (height - (single ? 142 : 58)) / 1120);
  const openFit = single
    ? Math.min((width - 17) / 780, (height - 156) / 1075)
    : Math.min((width - clamp(width * 0.167, 130, 248)) / 1560, (height - 122) / 1048);
  const scale = lerp(closedFit, openFit, t) * (1 - moving * (leaf ? 0.045 : 0.153));
  const pitch = lerp(single ? 0.23 : 0.326, 0.146, t) * (1 - 0.5 * moving) + stage.tiltY;
  const yaw = lerp(single ? 0.11 : 0.244, single ? 0.056 : -0.024, t) + stage.tiltX;
  const roll = lerp(single ? -0.061 : -0.122, -0.009, t) - stage.tiltX * 0.35;
  const sx = Math.sin(pitch), cx = Math.cos(pitch), sy = Math.sin(yaw), cy = Math.cos(yaw);
  const sr = Math.sin(roll), cr = Math.cos(roll);
  const centerX = BOARD_W * 0.5 * (single ? 1 : 1 - t);
  const centerY = height * 0.5 + (single ? -10 : -5) - 7 * t + moving * scale * 36;
  const distance = lerp(4370, 6250, t);
  const project: Projection = (x, y, z) => {
    const horizontal = (x - centerX) * cy - (z - 40) * sy;
    const z1 = (x - centerX) * sy + (z - 40) * cy;
    const vertical = y * cx - z1 * sx;
    const depth = y * sx + z1 * cx;
    const ratio = scale * distance / (distance - depth);
    return {
      x: width / 2 + ratio * (horizontal * cr - vertical * sr),
      y: centerY + ratio * (vertical * cr + horizontal * sr),
      z: depth,
    };
  };
  return { project, scale };
}

function foldingBoard(project: Projection, opened: number, stack: number): Projection {
  const angle = PI * (1 - opened), s = Math.sin(angle), c = Math.cos(angle);
  return (x, y, z) => project(
    x * c + (z - stack * 0.55) * s,
    y,
    -x * s + z * c + DEPTH * (1 - c) * 0.5,
  );
}

function paperZ(u: number, thickness: number) {
  return 13 + (thickness - 13) * (1 - Math.exp(-u * 20)) + 11 * Math.sin(PI * u) * Math.exp(-u * 2.45);
}

function corners(view: Projection, w: number, h: number, z: number) {
  return [view(0, -h / 2, z), view(w, -h / 2, z), view(w, h / 2, z), view(0, h / 2, z)];
}

function softShadow(g: Ctx, pts: readonly Point[], color: string, radius: number, dx = 0, dy = 0) {
  const dpr = g.getTransform().a;
  const offset = g.canvas.width / dpr + 2100;
  g.save();
  g.translate(-offset, 0);
  g.shadowColor = color;
  g.shadowBlur = Math.max(1, radius * dpr);
  g.shadowOffsetX = (offset + dx) * dpr;
  g.shadowOffsetY = dy * dpr;
  polygon(g, pts, "#071523");
  g.restore();
}

function clothEdge(g: Ctx, side: Side, view: Projection, cloth: string, scale: number) {
  const a = corners(view, side * BOARD_W, BOARD_H, 0);
  const b = corners(view, side * BOARD_W, BOARD_H, BOARD_T);
  for (let i = 0; i < 4; i++) {
    const n = (i + 1) % 4;
    const wall = [a[i], a[n], b[n], b[i]];
    polygon(g, wall, cloth);
    polygon(g, wall, i === 2 ? "#00020e75" : "#00081547");
    seam(g, a[i], a[n], "#041a23", Math.max(0.65, 1.6 * scale));
    seam(g, b[i], b[n], "#ffffff38", Math.max(0.6, scale));
  }
}

function textBlock(g: Ctx, side: Side, view: Projection, height: number, scale: number) {
  const base = BOARD_T;
  const random = randomSource(side > 0 ? 49 : 61);
  const x = side * W;
  const top = view(x, 0, height), bottom = view(x, 0, base);
  const edge = wash(g, bottom.x, bottom.y, top.x, top.y, [
    [0, "#837158"], [0.13, "#b8a88b"], [0.34, "#d4c7a9"], [0.89, "#d2c8ab"], [1, "#eee8d8"],
  ]);
  polygon(g, [view(x, -H / 2, base), view(x, H / 2, base), view(x, H / 2, height), view(x, -H / 2, height)], edge);
  for (const y of [-H / 2, H / 2]) {
    const path = [view(0, y, base), view(x, y, base)];
    for (let n = 20; n >= 0; n--) path.push(view(x * n / 20, y, paperZ(n / 20, height)));
    polygon(g, path, edge);
    polygon(g, path, y > 0 ? "#3827141c" : "#ffffef27");
  }
  for (let k = base + 0.5, i = 0; k < height; k += 0.9 + random() * 0.9, i++) {
    const outer = x + side * (random() * 2.5 - 1);
    const a = view(outer, -H / 2, k), b = view(outer, H / 2, k);
    const shade = i % 6 === 0 ? "#37281377" : i % 2 ? "#fffde6c4" : "#4c39276e";
    const line = Math.max(0.3, (0.32 + random() * 0.85) * scale);
    seam(g, a, b, shade, line);
    seam(g, b, view(0.06 * x, H / 2, lerp(base, paperZ(0.06, height), (k - base) / (height - base))), shade, line);
    seam(g, a, view(0.06 * x, -H / 2, lerp(base, paperZ(0.06, height), (k - base) / (height - base))), shade, line);
  }
}

function drawStack(g: Ctx, prints: Prints, side: Side, index: number, height: number, view: Projection,
  scale: number, cloth: string, animated: boolean, single: boolean) {
  const outer = corners(view, side * BOARD_W, BOARD_H, 0);
  const [a, b, , d] = outer;
  const faceUp = side * ((b.x - a.x) * (d.y - a.y) - (b.y - a.y) * (d.x - a.x)) > 0;
  const incidence = (b.z - a.z) / BOARD_W;
  const visibility = single && side < 0 && Math.max(...outer.map(p => p.x)) < -40;
  if (visibility) return;
  if (faceUp) {
    clothEdge(g, side, view, cloth, scale);
    const inner = corners(view, side * BOARD_W, BOARD_H, BOARD_T);
    polygon(g, inner, cloth);
    polygon(g, inner, "#00161a53");
    textBlock(g, side, view, height, scale);
    const at: Surface = (u, v) => view(side * W * u, H * (v - 0.5), paperZ(u, height));
    const face = prints.face(index, side);
    mesh(g, face, at, animated ? 9 : 16, animated ? 4 : 7);
    seam(g, at(1, 0), at(1, 1), "#fffce9bf", Math.max(0.48, scale));
    if (incidence > 0.18) {
      polygon(g, inner, "rgba(45,34,27," + (incidence - 0.18) * 0.36 + ")");
    }
  } else {
    textBlock(g, side, view, height, scale);
    clothEdge(g, side, view, cloth, scale);
    const at: Surface = (u, v) => view(side * BOARD_W * u, BOARD_H * (v - 0.5), 0);
    const face = prints.cover();
    polygon(g, outer, cloth);
    mesh(g, face, at, animated ? 9 : 15, animated ? 7 : 12);
    // Raking light moves across the weave as the board tips toward the hand.
    const glint = clamp(0.51 + (incidence - 0.22) * 2.9, 0.1, 0.92);
    polygon(g, outer, wash(g, a.x, a.y, outer[2].x, outer[2].y, [
      [Math.max(0, glint - 0.32), "#fff8d700"], [glint, "#fbffe911"], [Math.min(1, glint + 0.28), "#fff8d700"],
    ]));
    if (incidence > 0.42) polygon(g, outer, "rgba(0,10,17," + (incidence - 0.42) * 0.63 + ")");
    seam(g, outer[0], outer[1], "#daeacc66", 1.5 * scale);
    seam(g, outer[1], outer[2], "#011b22b3", 1.25 * scale);
  }
}

function ribbon(g: Ctx, project: Projection, scale: number) {
  const at = (u: number, v: number) => project(466 + u * 38 + 19 * v + 3 * Math.sin(v * PI),
    H * 0.5 + v * (81 - 13 * (1 - Math.abs(u - 0.5) * 2)), 23 - 22 * v);
  const shape = [at(0, 0), at(1, 0), at(1, 1), at(0.5, 1), at(0, 1)];
  softShadow(g, shape, "#00172485", 6 * scale, 4 * scale, 3 * scale);
  const a = at(0, 0), b = at(0, 1);
  polygon(g, shape, wash(g, a.x, a.y, b.x, b.y, [
    [0, "#41131c"], [0.14, "#812132"], [0.35, "#c13a40"], [0.75, "#9d1e2b"], [1, "#641b26"],
  ]));
  for (let i = 0; i <= 25; i++) {
    seam(g, at(i / 25, 0), at(i / 25, 1), i % 2 ? "#5d031c73" : "#ffe5b855", scale * 0.76);
  }
}

function rollingLeaf(g: Ctx, prints: Prints, project: Projection, turn: Turn, leftZ: number, rightZ: number, scale: number) {
  const { progress, corner, lift } = turn;
  const peak = Math.sin(progress * PI);
  const angleAt = (v: number) => {
    const t = clamp(progress + peak * (v - 0.5) * corner * 0.197);
    const bend = 2.5 * Math.sin(PI * t);
    return { alpha: t * PI - bend / 2, bend };
  };
  // Integrate a changing tangent along the width, conserving the length
  // of each fibre. The cone leans toward the corner nearest the hand.
  const world: Surface = (u, v) => {
    const { alpha, bend } = angleAt(v);
    const mid = alpha + bend * u * 0.5;
    const chord = bend < 0.00001 ? W * u : W * 2 * Math.sin(bend * u * 0.5) / bend;
    const y = H * (v - 0.5) + peak * u * u * (lift - 29 * corner);
    const resting = paperZ(u, lerp(rightZ, leftZ, progress));
    return { x: chord * Math.cos(mid), y, z: chord * Math.sin(mid) + resting + 0.6 };
  };
  const at: Surface = (u, v) => {
    const p = world(u, v);
    return project(p.x, p.y, p.z);
  };
  const shadow: Point[] = [];
  for (let i = 0; i <= 38; i++) {
    const u = i <= 14 ? i / 14 : i <= 24 ? 1 : (38 - i) / 14;
    const v = clamp((i - 14) / 10);
    const p = world(u, v);
    shadow.push(project(p.x + p.z * 0.315, p.y + p.z * 0.12, p.x < 0 ? leftZ : rightZ));
  }
  softShadow(g, shadow, "rgba(25, 23, 16," + (0.36 - peak * 0.12) + ")", scale * (6 + peak * 72));
  const light: Lighting = (u, v, recto) => {
    const row = angleAt(v), a = row.alpha + u * row.bend;
    const n = (recto ? 1 : -1) * (0.84 * Math.cos(a) + 0.48 * Math.sin(a));
    const l = (n - 0.82) * 0.32;
    return l > 0 ? "rgba(255,255,245," + l + ")" : "rgba(46,34,22," + (-l) + ")";
  };
  mesh(g, prints.face(turn.low, 1), at, 25, 7, prints.face(turn.high, -1), light);
  for (let i = 0; i < 14; i++) {
    seam(g, at(1, i / 14), at(1, (i + 1) / 14), "#fffdebcc", Math.max(0.82, scale * 1.5));
  }
}

function paintBook(g: Ctx, stage: Stage, volume: Volume, turn: Turn | null, prints: Prints, cloth: string, table: Sheet): BookBounds {
  const { width, height, pixelRatio, single } = stage;
  const leaf = !!turn && turn.low > 0;
  const opened = leaf ? 1 : turn ? turn.progress : volume.page > 0 ? 1 : 0;
  const motion = turn ? Math.sin(turn.progress * PI) : 0;
  const { project, scale } = camera(stage, opened, motion, leaf);
  const rightIndex = turn?.high ?? Math.max(1, volume.page);
  const leftIndex = leaf && turn ? turn.low : rightIndex;
  const fraction = (lerp(leftIndex, rightIndex, turn?.progress ?? 0) - 1) / Math.max(1, volume.count - 1);
  const leftZ = lerp(18, DEPTH - 18, fraction);
  const rightZ = DEPTH - leftZ;
  const hinge = foldingBoard(project, opened, leftZ);
  g.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  g.drawImage(table, 0, 0, width, height);
  const right = corners(project, BOARD_W, BOARD_H, 0);
  const left = corners(hinge, -BOARD_W, BOARD_H, 0);
  const foot = opened === 1 ? [left[1], right[1], right[2], left[2]] : right;
  softShadow(g, foot, "#11202eb0", 18 * scale, 5 * scale, 11 * scale);
  softShadow(g, foot, "#11233475", 74 * scale, 28 * scale, 39 * scale);
  if (opened < 1) {
    const fall = (1 - opened) * 0.5 + Math.sin(opened * PI);
    softShadow(g, left, "#16233773", (19 + fall * 87) * scale, scale * fall * 118, scale * fall * 68);
  }
  if (opened === 0) {
    // Both halves form one gilded text block when the cover is shut.
    clothEdge(g, 1, project, cloth, scale);
    polygon(g, corners(project, BOARD_W, BOARD_H, BOARD_T), cloth);
    textBlock(g, 1, project, rightZ, scale);
  } else {
    drawStack(g, prints, 1, rightIndex, rightZ, project, scale, cloth, !!turn, single);
  }
  ribbon(g, project, scale);
  drawStack(g, prints, -1, leftIndex, leftZ, hinge, scale, cloth, !!turn, single);
  if (opened > 0.97) {
    seam(g, project(0, -H / 2, 13), project(0, H / 2, 13), "#221d1966", Math.max(0.7, 2 * scale));
    for (const y of [-454, -403, -171, -133, 138, 176, 401, 451]) {
      seam(g, project(-1.5, y, 13), project(1.8, y + 9, 13), "#f8edd195", Math.max(0.7, 2.2 * scale));
    }
  }
  if (leaf && turn) rollingLeaf(g, prints, project, turn, leftZ, rightZ, scale);
  const vs = [...left, ...right];
  return {
    left: Math.min(...vs.map(p => p.x)),
    right: Math.max(...vs.map(p => p.x)),
    top: Math.min(...vs.map(p => p.y)),
    bottom: Math.max(...vs.map(p => p.y)),
    joint: project(0, 0, 13).x,
    pageWidth: scale * W,
  };
}

type Movement = { origin: number; end: 0 | 1; start: number; duration: number; released: boolean };
type Grip = Point & {
  id: number;
  time: number;
  lastX: number;
  velocity: number;
  direction: number;
  distance: number;
  bounds: BookBounds;
  tapOnly: boolean;
};

function createReader(
  canvas: HTMLCanvasElement,
  cover: BindingCover,
  plates: readonly BindingPlate[],
  initial: number,
  notify: (index: number) => void,
  inspect: () => void,
) {
  const context = canvas.getContext("2d", { alpha: false })!;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const volume = { page: initial, count: plates.length };
  const stage: Stage = { width: 0, height: 0, pixelRatio: 1, single: false, tiltX: 0, tiltY: 0 };
  const mount = texture("table");
  let table: Sheet;
  let bounds: BookBounds | undefined;
  let grip: Grip | null = null;
  let turn: Turn | null = null;
  let motion: Movement | null = null;
  let goal = volume.page;
  let frame = 0, last = 0, tiltX = 0, tiltY = 0;
  let disposed = false, inFrame = true, suspended = false;
  const active = () => !disposed && inFrame && !suspended && !document.hidden;
  const prints = makePrints(cover, plates, request);

  function request() {
    if (active() && !frame && stage.width) frame = requestAnimationFrame(paint);
  }

  function record(page: number) {
    const changed = page !== volume.page;
    volume.page = page;
    canvas.dataset.page = String(page);
    if (changed) notify(page);
    if (page > 0) prints.preload(page);
    prints.preload(page + 1);
  }

  function dropGrip() {
    const pointer = grip?.id;
    grip = null;
    if (pointer !== undefined && canvas.hasPointerCapture(pointer)) canvas.releasePointerCapture(pointer);
    canvas.style.cursor = "grab";
  }

  function settle() {
    dropGrip();
    turn = null;
    motion = null;
    stage.tiltX = stage.tiltY = tiltX = tiltY = 0;
    canvas.dataset.phase = "idle";
    record(goal);
    request();
  }

  function begin(next: number, corner: number) {
    const low = Math.min(next, volume.page), high = Math.max(next, volume.page);
    turn = { low, high, progress: next > volume.page ? 0 : 1, corner, lift: 0 };
    tiltX = tiltY = 0;
    prints.preload(high);
  }

  function animate(end: 0 | 1, released = false) {
    if (!turn) return;
    if (!released && motion?.end === end) return;
    const remaining = Math.abs(end - turn.progress);
    if (reduce.matches || !active() || remaining < 0.0001) {
      settle();
      return;
    }
    const duration = (turn.low === 0 ? 935 : 770) * (released ? 0.79 : 1) * (0.32 + remaining * 0.68);
    motion = { origin: turn.progress, end, start: performance.now(), duration, released };
    canvas.dataset.phase = turn.low === 0 ? (end ? "opening" : "closing") : (end ? "forward" : "backward");
    request();
  }

  // A tap on an endpoint reverses in place. More distant requests coalesce
  // into one pending destination, so fast repeated keys never lock the book.
  function go(page: number, instant = false) {
    goal = pageIndex(page, volume.count);
    const wasDragging = !!grip?.direction;
    dropGrip();
    if (instant || !active() || reduce.matches) {
      settle();
      return;
    }
    if (turn) {
      if (turn.low === goal || turn.high === goal) animate(goal === turn.low ? 0 : 1, wasDragging);
      else if (!motion) animate(goal < turn.low ? 0 : 1, true);
      return;
    }
    if (goal === volume.page) return;
    begin(goal, goal > volume.page ? 0.88 : -0.75);
    animate(goal > volume.page ? 1 : 0);
  }

  function step(direction: number) { go(goal + direction); }

  function paint(now: number) {
    frame = 0;
    if (!active() || !stage.width) return;
    const dt = clamp(now - last, 0, 60);
    last = now;
    if (turn && motion) {
      const t = clamp((now - motion.start) / motion.duration);
      turn.progress = lerp(motion.origin, motion.end, motion.released ? 1 - (1 - t) ** 3 : ease(t));
      turn.lift *= Math.exp(-dt / 145);
      if (t >= 1) {
        const index = motion.end ? turn.high : turn.low;
        motion = null;
        turn = null;
        canvas.dataset.phase = "idle";
        record(index);
        if (goal !== volume.page) go(goal);
      }
    }
    const spring = 1 - Math.exp(-dt / 102);
    stage.tiltX += (tiltX - stage.tiltX) * spring;
    stage.tiltY += (tiltY - stage.tiltY) * spring;
    bounds = paintBook(context, stage, volume, turn, prints, cover.cloth ?? "#083e43", table);
    if (motion || Math.abs(tiltX - stage.tiltX) + Math.abs(tiltY - stage.tiltY) > 0.00035) request();
  }

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const r = Math.max(0.75, Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(3200000 / (w * h))));
    if (stage.width === w && stage.height === h && stage.pixelRatio === r) return;
    if (grip) settle();
    stage.width = w;
    stage.height = h;
    stage.pixelRatio = r;
    stage.single = w < 760 || w / h < 0.98;
    canvas.dataset.layout = stage.single ? "single" : "spread";
    canvas.width = Math.max(1, Math.round(w * r));
    canvas.height = Math.max(1, Math.round(h * r));
    table = studio(w, h, mount);
    request();
  }

  function locate(e: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    return { x: (e.clientX - rect.left) * stage.width / rect.width, y: (e.clientY - rect.top) * stage.height / rect.height };
  }

  function inside(p: Point, b: BookBounds) {
    return p.x > b.left - 4 && p.x < b.right + 4 && p.y > b.top - 3 && p.y < b.bottom + 3;
  }

  function hit(p: Point, b: BookBounds) {
    if (!volume.page) return "open";
    if (p.x < b.joint || (stage.single && p.x < 0.13 * stage.width)) return "previous";
    if (p.x > b.right - 0.145 * b.pageWidth && volume.page < volume.count) return "next";
    return "inspect";
  }

  function down(event: PointerEvent) {
    if (!bounds || !event.isPrimary || event.button !== 0 || !active()) return;
    const p = locate(event);
    if (!inside(p, bounds)) return;
    canvas.closest<HTMLElement>("[data-binding]")?.focus({ preventScroll: true });
    canvas.setPointerCapture(event.pointerId);
    grip = {
      ...p, id: event.pointerId, time: event.timeStamp, lastX: p.x, velocity: 0, direction: 0, distance: 0,
      bounds, tapOnly: !!motion,
    };
    canvas.style.cursor = "grabbing";
  }

  function resetTilt() {
    if (!tiltX && !tiltY) return;
    tiltX = tiltY = 0;
    request();
  }

  function move(event: PointerEvent) {
    if (!bounds || !active() || !event.isPrimary) return;
    const p = locate(event);
    if (!grip) {
      if (motion || event.pointerType !== "mouse") return;
      if (!inside(p, bounds)) {
        canvas.style.cursor = "default";
        resetTilt();
        return;
      }
      canvas.style.cursor = hit(p, bounds) === "inspect" ? "zoom-in" : "grab";
      if (!reduce.matches && volume.page === 0) {
        tiltX = ((p.x - bounds.left) / (bounds.right - bounds.left) - 0.5) * 0.088;
        tiltY = ((p.y - bounds.top) / (bounds.bottom - bounds.top) - 0.5) * 0.059;
        request();
      }
      return;
    }
    if (grip.id !== event.pointerId || grip.tapOnly) return;
    const dx = p.x - grip.x, dy = p.y - grip.y;
    if (!grip.direction) {
      if (Math.hypot(dx, dy) < 6) return;
      if (Math.abs(dy) > Math.abs(dx) * 1.13) { dropGrip(); return; }
      const dir = dx < 0 ? 1 : -1;
      if (volume.page + dir > volume.count || volume.page + dir < 0) { dropGrip(); return; }
      grip.direction = dir;
      const v = (grip.y - bounds.top) / (bounds.bottom - bounds.top);
      begin(volume.page + dir, clamp(2 * v - 1, -1, 1) * dir);
      canvas.dataset.phase = "dragging";
    }
    if (!turn) return;
    const dir = grip.direction;
    const dt = Math.max(1, event.timeStamp - grip.time);
    grip.velocity = 0.61 * grip.velocity + 0.39 * (grip.lastX - p.x) * dir / dt;
    grip.lastX = p.x;
    grip.time = event.timeStamp;
    const span = grip.bounds.pageWidth * (stage.single ? 1.07 : 1.75);
    grip.distance = clamp(-dir * dx / span);
    const follow = Math.acos(1 - grip.distance * 2) / PI;
    if (!reduce.matches) {
      turn.progress = stage.single ? (dir > 0 ? 0.63 * follow : 1 - follow ** 0.58) : dir > 0 ? follow : 1 - follow;
      turn.lift = clamp(dy * 0.28 / Math.max(0.1, grip.bounds.pageWidth / W), -82, 82);
      request();
    }
  }

  function release(event: PointerEvent) {
    if (!grip || grip.id !== event.pointerId) return;
    const held = grip, p = locate(event);
    dropGrip();
    if (held.direction && turn) {
      const velocity = event.timeStamp - held.time > 90 ? 0 : held.velocity;
      const commit = velocity > 0.39 || (velocity > -0.45 && held.distance > 0.244);
      goal = commit ? volume.page + held.direction : volume.page;
      animate(goal === turn.low ? 0 : 1, true);
    } else if (Math.hypot(p.x - held.x, p.y - held.y) < 8) {
      if (held.tapOnly) {
        step(p.x < stage.width * 0.5 ? -1 : 1);
        return;
      }
      const action = hit(p, held.bounds);
      if (action === "inspect") inspect();
      else step(action === "previous" ? -1 : 1);
    }
  }

  function cancel(event: PointerEvent) {
    if (grip?.id !== event.pointerId) return;
    const previousGrip = grip;
    dropGrip();
    if (previousGrip.direction && turn) {
      goal = volume.page;
      animate(goal === turn.low ? 0 : 1, true);
    }
  }

  function visibility() {
    if (!active()) {
      cancelAnimationFrame(frame);
      frame = 0;
      if (grip || motion || turn) settle();
    } else request();
  }
  function motionPreference() { if (reduce.matches) settle(); }
  const watcher = new ResizeObserver(resize);
  const inView = new IntersectionObserver(([entry]) => { inFrame = entry.isIntersecting; visibility(); });
  watcher.observe(canvas);
  inView.observe(canvas);
  document.addEventListener("visibilitychange", visibility);
  window.addEventListener("resize", resize);
  reduce.addEventListener("change", motionPreference);
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", release);
  canvas.addEventListener("pointercancel", cancel);
  canvas.addEventListener("lostpointercapture", cancel);
  canvas.addEventListener("pointerleave", resetTilt);
  canvas.dataset.phase = "idle";
  record(volume.page);
  resize();
  return {
    go,
    step,
    current: () => goal,
    visible: () => inFrame && !document.hidden,
    suspend(value: boolean) { suspended = value; visibility(); },
    destroy() {
      disposed = true;
      dropGrip();
      cancelAnimationFrame(frame);
      watcher.disconnect();
      inView.disconnect();
      removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", visibility);
      reduce.removeEventListener("change", motionPreference);
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", release);
      canvas.removeEventListener("pointercancel", cancel);
      canvas.removeEventListener("lostpointercapture", cancel);
      canvas.removeEventListener("pointerleave", resetTilt);
      prints.dispose();
    },
  };
}
type Reader = ReturnType<typeof createReader>;

function Arrow({ back = false }: { back?: boolean }) {
  return (
    <svg className="gld-arrow" viewBox="0 0 52 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path transform={back ? "translate(52 0) scale(-1 1)" : undefined} d="M1 12H49 M38 1.5Q41 8 50 12Q41 16 38 22.5" />
    </svg>
  );
}

function Mark({ shape }: { shape: "index" | "close" | "lens" | "fit" }) {
  return (
    <svg className="gld-mark" viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      {shape === "index" && <path d="M3 9V3H16M7 12V7H20V8M11 11H24V25H11ZM7 15V21H8M3 12V17" />}
      {shape === "close" && <path d="M5 5L23 23M5 23L23 5" />}
      {shape === "lens" && <><circle cx="11.5" cy="11.5" r="8" /><path d="M17 17L25 25M7.5 11.5H15.5M11.5 7.5V15.5" /></>}
      {shape === "fit" && <path d="M3 10V3H10M18 3H25V10M25 18V25H18M10 25H3V18M10 8H18V20H10Z" />}
    </svg>
  );
}

function Paging({ page, count, previous, next }: Volume & { previous: () => void; next: () => void }) {
  return (
    <>
      <button type="button" className="gld-button gld-prev" aria-label={page === 1 ? "Previous, front cover" : "Previous plate"}
        aria-keyshortcuts="ArrowLeft" onClick={previous}><Arrow back /></button>
      <button type="button" className="gld-button gld-next" aria-label="Next plate" aria-keyshortcuts="ArrowRight"
        disabled={page === count} onClick={next}><Arrow /></button>
    </>
  );
}

type DetailProps = Volume & { plate: BindingPlate; credit?: string; back: () => void; go: (i: number) => void };
type DetailGrip = Point & { id: number; left: number; top: number; moved: boolean };
type Zoom = { level: number; x: number; y: number };

function Inspection({ plate, page, count, credit, back, go }: DetailProps) {
  const picture = useRef<HTMLImageElement>(null);
  const area = useRef<HTMLButtonElement>(null);
  const pan = useRef<DetailGrip | null>(null);
  const current = useRef<Zoom>({ level: 1.75, x: 0, y: 0 });
  const [zoomed, setZoomed] = useState(true);
  const source = plate.credit ?? credit ?? "Plate source";

  function display(level: number, x: number, y: number, animate: boolean) {
    const img = picture.current, frame = area.current;
    if (!img || !frame || !img.naturalWidth) return;
    const ratio = Math.min(frame.clientWidth / img.naturalWidth, frame.clientHeight / img.naturalHeight);
    const maxX = Math.max(0, (img.naturalWidth * ratio * level - frame.clientWidth) / 2);
    const maxY = Math.max(0, (img.naturalHeight * ratio * level - frame.clientHeight) / 2);
    x = clamp(x, -maxX, maxX);
    y = clamp(y, -maxY, maxY);
    current.current = { level, x, y };
    img.style.transitionDuration = animate ? "380ms" : "0ms";
    img.style.transform = "translate3d(" + x + "px," + y + "px,0) scale(" + level + ")";
    frame.dataset.zoom = String(level);
    setZoomed(level > 1);
  }
  function toggle(x = 0, y = 0) {
    if (current.current.level > 1) display(1, 0, 0, true);
    else display(2.4, -1.4 * x, -1.4 * y, true);
  }
  function start(e: PointerInput<HTMLButtonElement>) {
    if (!e.isPrimary || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const { x, y } = current.current;
    pan.current = { id: e.pointerId, x: e.clientX, y: e.clientY, left: x, top: y, moved: false };
  }
  function move(e: PointerInput<HTMLButtonElement>) {
    const startPoint = pan.current;
    if (!startPoint || e.pointerId !== startPoint.id) return;
    const x = e.clientX - startPoint.x, y = e.clientY - startPoint.y;
    if (Math.hypot(x, y) < 4 && !startPoint.moved) return;
    startPoint.moved = true;
    display(current.current.level, startPoint.left + x, startPoint.top + y, false);
  }
  function finish(e: PointerInput<HTMLButtonElement>) {
    const startPoint = pan.current;
    if (!startPoint || e.pointerId !== startPoint.id) return;
    if (!startPoint.moved) {
      const box = e.currentTarget.getBoundingClientRect();
      toggle(e.clientX - box.left - box.width / 2, e.clientY - box.top - box.height / 2);
    }
    pan.current = null;
  }
  useEffect(() => {
    const host = area.current;
    if (!host) return;
    const resize = new ResizeObserver(() => {
      const { level, x, y } = current.current;
      display(level, x, y, false);
    });
    resize.observe(host);
    return () => resize.disconnect();
  }, []);

  function handleZoom(event: KeyEvent<HTMLDivElement>) {
    if (event.ctrlKey || event.metaKey || event.altKey || !["+", "=", "-", "0"].includes(event.key)) return;
    event.preventDefault();
    const { x, y, level } = current.current;
    const factor = event.key === "0" ? 1 : clamp(level + (event.key === "-" ? -0.5 : 0.5), 1, 4);
    display(factor, x * factor / level, y * factor / level, true);
  }
  return (
    <div className="gld-detail" onKeyDown={handleZoom}>
      <div className="gld-head">
        <button type="button" className="gld-button" data-zoom-toggle="" onClick={() => toggle()}>
          <Mark shape={zoomed ? "fit" : "lens"} />{zoomed ? "Fit plate" : "Enlarge"}
        </button>
        <span className="gld-number">Plate {folio(page)}</span>
        <button type="button" className="gld-button" data-return="" onClick={back} aria-label="Back to book">
          Back to book <Mark shape="close" />
        </button>
      </div>
      <div className="gld-viewing">
        <button type="button" className="gld-button gld-detail-prev" aria-label="Previous plate" disabled={page <= 1} onClick={() => go(page - 1)}><Arrow back /></button>
        <button type="button" ref={area} className="gld-art" aria-label={zoomed ? "Fit whole plate" : "Enlarge plate"}
          aria-description={plate.alt} aria-keyshortcuts="= - 0"
          data-magnified={zoomed} onPointerDown={start} onPointerMove={move} onPointerUp={finish}
          onLostPointerCapture={() => { pan.current = null; }} onPointerCancel={() => { pan.current = null; }}
          onClick={e => { if (e.detail === 0) toggle(); }}>
          <img ref={picture} src={plate.src} alt={plate.alt} draggable={false}
            onLoad={() => display(1.75, 0, (area.current?.clientHeight ?? 0) * 0.11, false)} />
        </button>
        <button type="button" className="gld-button gld-detail-next" aria-label="Next plate" disabled={page >= count} onClick={() => go(page + 1)}><Arrow /></button>
      </div>
      <div className="gld-detail-type">
        <h3>{plate.title}</h3>
        {plate.note && <p>{plate.note}</p>}
        {plate.source ? <a href={plate.source} target="_blank" rel="noopener noreferrer">{source}</a>
          : (plate.credit || credit) && <span>{source}</span>}
      </div>
    </div>
  );
}

function Index({ plates, page, credit, back, choose }: {
  plates: readonly BindingPlate[]; page: number; credit?: string; back: () => void; choose: (index: number) => void;
}) {
  const slants = [-3.6, 1.7, -1.8, 2.2, -2.5, 1.4, -0.9];
  return (
    <div className="gld-index">
      <div className="gld-head">
        <h2>List of plates</h2>
        <button type="button" className="gld-button" data-return="" onClick={back}>Back to book <Mark shape="close" /></button>
      </div>
      <div className="gld-scroll">
        <div className="gld-gallery" style={{ "--gld-count": Math.min(7, plates.length) } as CSSProperties}>
          {plates.map((p, i) => (
            <button type="button" className="gld-choice" key={p.src + i} onClick={() => choose(i + 1)}
              style={{ "--gld-slant": slants[i % slants.length] + "deg", "--gld-delay": Math.min(i * 42, 345) + "ms" } as CSSProperties}
              data-plate={i + 1} aria-current={page === i + 1 ? "page" : undefined}>
              <span className="gld-proof"><img src={p.src} alt="" draggable={false} loading="lazy" /></span>
              <span className="gld-roman">{folio(i + 1)}</span>
              <span className="gld-name">{p.title}</span>
            </button>
          ))}
        </div>
      </div>
      {credit && <p className="gld-credit">{credit}</p>}
    </div>
  );
}

/** A clothbound folio, an index of the actual plates and a magnified view. */
export function Binding({ cover, plates, credit, initialPage = 0, onPageChange, className = "", style }: BindingProps) {
  const host = useRef<HTMLElement>(null);
  const surface = useRef<HTMLCanvasElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const reader = useRef<Reader | null>(null);
  const restore = useRef<HTMLElement | null>(null);
  const currentPage = useRef(pageIndex(initialPage, plates.length));
  const [page, setPage] = useState(currentPage.current);
  const [view, setView] = useState<View>("book");
  const mode = useRef<View>("book");
  const onChange = useRef(onPageChange);
  const active = page > 0 ? plates[page - 1] : undefined;
  const title = plainTitle(cover.title);

  useEffect(() => { onChange.current = onPageChange; }, [onPageChange]);

  function screen(next: View) {
    if (mode.current === next || !plates.length) return;
    if (next !== "book") {
      restore.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      if (next === "inspect" && !reader.current?.current()) reader.current?.go(1, true);
    }
    mode.current = next;
    reader.current?.suspend(next !== "book");
    setView(next);
  }

  useEffect(() => {
    const canvas = surface.current;
    if (!canvas || !plates.length) return;
    const index = pageIndex(currentPage.current, plates.length);
    currentPage.current = index;
    setPage(index);
    const engine = createReader(canvas, cover, plates, index, i => {
      currentPage.current = i;
      setPage(i);
      onChange.current?.(i, i > 0 ? plates[i - 1] : null);
    }, () => screen("inspect"));
    reader.current = engine;
    if (mode.current !== "book") engine.suspend(true);
    return () => { engine.destroy(); reader.current = null; };
  }, [cover, plates]);

  useEffect(() => {
    if (view === "book") {
      if (restore.current) {
        const node = restore.current;
        const target = host.current?.contains(node) && node.isConnected ? node : host.current;
        target?.focus({ preventScroll: true });
        restore.current = null;
      }
    } else {
      dialog.current?.querySelector<HTMLElement>("[data-return]")?.focus({ preventScroll: true });
    }
  }, [view, view === "inspect" ? page : 0]);

  function keys(event: KeyboardEvent | KeyEvent<HTMLElement>) {
    const book = reader.current;
    if (!book || !book.visible() || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
    const key = event.key;
    if (key === "Tab" && dialog.current) {
      const stops = dialog.current.querySelectorAll<HTMLElement>("button:not(:disabled), a[href]");
      const a = stops[0], b = stops[stops.length - 1];
      if (event.shiftKey && document.activeElement === a) { event.preventDefault(); b?.focus(); }
      if (!event.shiftKey && document.activeElement === b) { event.preventDefault(); a?.focus(); }
      return;
    }
    if (key === "Escape") {
      if (mode.current !== "book") screen("book");
      else book.go(0);
    } else if (mode.current === "index") {
      if (/^[1-9]$/.test(key) && Number(key) <= plates.length) { screen("book"); book.go(Number(key)); }
      else return;
    } else if (key === "ArrowRight" || key === "ArrowLeft") {
      book.go(clamp(book.current() + (key === "ArrowRight" ? 1 : -1), mode.current === "inspect" ? 1 : 0, plates.length));
    } else if (key === "Home" || key === "End") {
      book.go(key === "End" ? plates.length : mode.current === "inspect" ? 1 : 0);
    } else if (key.toLowerCase() === "i" && mode.current === "book") {
      screen("inspect");
    } else if (key.toLowerCase() === "p" && mode.current === "book") {
      screen("index");
    } else if ((key === "Enter" || key === " ") && event.target === host.current) {
      if (!book.current()) book.go(1);
      else screen("inspect");
    } else return;
    event.preventDefault();
  }

  useEffect(() => {
    const handle = (event: KeyboardEvent) => {
      if (event.target !== document.body || document.querySelectorAll("[data-binding]").length !== 1) return;
      const rect = host.current?.getBoundingClientRect();
      if (rect && rect.top < window.innerHeight * 0.5 && rect.bottom > window.innerHeight * 0.5) keys(event);
    };
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  });

  if (!plates.length) return null;
  return (
    <section ref={host} className={"gld-book " + className} style={style} aria-label={title + " by " + cover.author}
      tabIndex={0} data-binding="" data-page={page} data-view={view} onKeyDown={keys}>
      <div className="gld-reader" inert={view !== "book"}>
        <canvas className="gld-surface" ref={surface} data-binding-surface="" role="img"
          aria-label={active ? active.title + ". " + active.alt : cover.alt} />
        <button type="button" className="gld-button gld-index-trigger" data-index="" aria-keyshortcuts="P" onClick={() => screen("index")}>
          <Mark shape="index" /> All plates
        </button>
        {!active ? (
          <button type="button" className="gld-button gld-open" data-open="" aria-keyshortcuts="ArrowRight" onClick={() => reader.current?.go(1)}>
            Open book <Arrow />
          </button>
        ) : (
          <>
            <button type="button" className="gld-button gld-close" data-close="" aria-keyshortcuts="Escape" onClick={() => reader.current?.go(0)}>
              Close book <Mark shape="close" />
            </button>
            <Paging page={page} count={plates.length} previous={() => reader.current?.step(-1)} next={() => reader.current?.step(1)} />
            <span className="gld-caption">{active.title}</span>
            <button type="button" className="gld-button gld-inspect" data-inspect="" aria-keyshortcuts="I" onClick={() => screen("inspect")}>
              <Mark shape="lens" /> Inspect plate
            </button>
          </>
        )}
      </div>
      <span className="gld-sr" aria-live="polite" aria-atomic="true">
        {active ? "Plate " + page + " of " + plates.length + ". " + active.title + ". " + (active.note ?? active.alt) : title + ", front cover"}
      </span>
      {view !== "book" && (
        <div className="gld-panel" ref={dialog} role="dialog" aria-modal="true" aria-label={view === "inspect" ? "Inspect plate" : "All plates"}>
          {view === "index" ? (
            <Index page={page} plates={plates} credit={credit} back={() => screen("book")} choose={i => { screen("book"); reader.current?.go(i); }} />
          ) : active && (
            <Inspection key={page} page={page} count={plates.length} plate={active} credit={credit}
              back={() => screen("book")} go={i => reader.current?.go(i, true)} />
          )}
        </div>
      )}
    </section>
  );
}
