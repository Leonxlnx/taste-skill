#!/usr/bin/env node
// image-size.mjs gives the width and height a browser uses, so a phone photo stored on its side (Exif orientation 5 to 8)
// comes back upright and the image-direction check accepts the matching width and height attributes.
//   node tests/image-size.mjs
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { imageSize } from '../skills/taste-skill/scripts/image-size.mjs';

const segment = (marker, body) => {
  const head = Buffer.from([0xff, marker, 0, 0]);
  head.writeUInt16BE(body.length + 2, 2);
  return Buffer.concat([head, body]);
};
const exif = (orientation, order) => {
  const tiff = Buffer.alloc(26), le = order === 'II';
  const u16 = (value, at) => le ? tiff.writeUInt16LE(value, at) : tiff.writeUInt16BE(value, at);
  const u32 = (value, at) => le ? tiff.writeUInt32LE(value, at) : tiff.writeUInt32BE(value, at);
  tiff.write(order, 'latin1');
  u16(42, 2); u32(8, 4); u16(1, 8);
  u16(0x112, 10); u16(3, 12); u32(1, 14); u16(orientation, 18);
  return segment(0xe1, Buffer.concat([Buffer.from('Exif\0\0', 'latin1'), tiff]));
};
// imageSize reads the header only: 400 x 300 as stored
const jpeg = (...segments) => {
  const frame = Buffer.alloc(15);
  frame[0] = 8; frame.writeUInt16BE(300, 1); frame.writeUInt16BE(400, 3);
  return Buffer.concat([Buffer.from([0xff, 0xd8]), ...segments, segment(0xc0, frame), Buffer.from([0xff, 0xd9])]);
};

assert.deepEqual(imageSize(jpeg()), [400, 300]);
for (const order of ['II', 'MM']) {
  for (const orientation of [0, 1, 2, 3, 4, 9]) assert.deepEqual(imageSize(jpeg(exif(orientation, order))), [400, 300], order + ' ' + orientation);
  for (const orientation of [5, 6, 7, 8]) assert.deepEqual(imageSize(jpeg(exif(orientation, order))), [300, 400], order + ' ' + orientation);
}
assert.deepEqual(imageSize(jpeg(segment(0xe1, Buffer.from('Exif\0\0II*\0\xff\xff\0\0', 'latin1')))), [400, 300], 'a damaged Exif block');
assert.deepEqual(imageSize(jpeg(segment(0xe1, Buffer.from('http://ns.adobe.com/xap/1.0/\0', 'latin1')))), [400, 300], 'XMP');
console.log('ok - imageSize swaps the sides of a JPEG stored on its side');

const tmp = mkdtempSync(join(tmpdir(), 'taste-skill-image-size-'));
try {
  writeFileSync(join(tmp, 'door.jpg'), jpeg(exif(6, 'MM')));
  writeFileSync(join(tmp, 'index.html'), '<img src="door.jpg" alt="The front door" width="300" height="400">');
  const check = fileURLToPath(new URL('../skills/taste-skill/subskills/image-direction/check.mjs', import.meta.url));
  const run = spawnSync(process.execPath, [check, join(tmp, 'index.html')], { encoding: 'utf8' });
  assert.equal(run.status, 0, run.stderr);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
console.log('ok - the image-direction check accepts the upright width and height');
