// Verify both directories and content checksums of the offline editors' ZIP files.
import assert from 'node:assert/strict';
import { crc32 } from 'node:zlib';

export function unpack(bytes,{binary=false}={}) {
  const end=bytes.length-22;
  const u32=n=>bytes.readUInt32LE(n),u16=n=>bytes.readUInt16LE(n);
  assert.equal(u32(end),0x06054b50);
  let pt=u32(end+16);
  assert.equal(pt+u32(end+12),end);
  const result={};
  for(let n=0;n<u16(end+10);n++){
    assert.equal(u32(pt),0x02014b50);
    const local=u32(pt+42),length=u16(pt+28),size=u32(pt+20);
    const file=bytes.subarray(pt+46,pt+46+length).toString('utf8');
    assert.equal(u32(local),0x04034b50);
    assert.equal(bytes.subarray(local+30,local+30+length).toString('utf8'),file);
    assert.match(file,/^[A-Za-z0-9][A-Za-z0-9._-]*$/);
    assert(!Object.hasOwn(result,file));
    const content=bytes.subarray(local+30+length,local+30+length+size);
    assert.equal(crc32(content),u32(pt+16),file);
    assert.equal(crc32(content),u32(local+14),file);
    result[file]=binary?content:content.toString('utf8');
    pt+=46+length;
  }
  assert.equal(pt,end);
  return result;
}
