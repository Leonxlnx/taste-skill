// Small generated PNG with a text chunk. The text must never reach an output.
import { crc32, deflateSync } from 'node:zlib';

export const sentinel = 'not-part-of-the-picture';
export function picture(w, h, color) {
  function int(n) {
    const b = Buffer.alloc(4);
    b.writeUInt32BE(n);
    return b;
  }
  function chunk(name, body) {
    const data = Buffer.concat([Buffer.from(name), body]);
    return Buffer.concat([int(body.length), data, int(crc32(data))]);
  }
  const bytes = Buffer.alloc(h * (w * 3 + 1));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const start = y * (w * 3 + 1) + 1 + x * 3;
    const field = color ? color(x, y) : x > .46 * w && x < .55 * w ? 0xf07642 : y > h * .44 ? 0x223845 : 0xe7f0f3;
    bytes.writeUIntBE(field, start, 3);
  }
  return Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([int(w), int(h), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('tEXt', Buffer.from('Source\0' + sentinel)), chunk('IDAT', deflateSync(bytes)), chunk('IEND', Buffer.alloc(0))
  ]);
}
