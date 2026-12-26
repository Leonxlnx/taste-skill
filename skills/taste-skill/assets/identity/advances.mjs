// WOFF2 advance tables for the bundled Latin fonts. No outlines or font installation.
import { brotliDecompressSync } from 'node:zlib';

const tags = 'cmap head hhea hmtx maxp name OS/2 post cvt fpgm glyf loca prep CFF VORG EBDT EBLC gasp hdmx kern LTSH PCLT VDMX vhea vmtx BASE GDEF GPOS GSUB EBSC JSTF MATH CBDT CBLC COLR CPAL SVG sbix acnt avar bdat bloc bsln cvar fdsc feat fmtx fvar gvar hsty just lcar mort morx opbd prop trak Zapf Silf Glat Gloc Feat Sill'.split(' ');
export function tables(font) {
  if (font.toString('ascii', 0, 4) !== 'wOF2' || font.readUInt32BE(4) !== 65536) throw Error('Expected bundled Latin WOFF2');
  let p = 48;
  function size() {
    let n = 0;
    for (let i = 0; i < 5; i++) {
      const b = font.readUInt8(p++);
      n = n * 128 + (b & 127);
      if (b < 128) return n;
    }
    throw Error('Invalid WOFF2 size');
  }
  const dir = [];
  for (let i = 0; i < font.readUInt16BE(12); i++) {
    const flags = font[p++], tag = tags[flags & 63] ?? font.toString('ascii', p, p += 4);
    const original = size(), version = flags >> 6;
    const transformed = tag === 'glyf' || tag === 'loca' ? version !== 3 : version !== 0;
    dir.push([tag, transformed ? size() : original, transformed]);
  }
  const data = brotliDecompressSync(font.subarray(p,p+font.readUInt32BE(20)), {maxOutputLength: 2**20});
  const result = {};
  let offset = 0;
  for (const [tag, length, transformed] of dir) {
    result[tag] = data.subarray(offset, offset += length);
    if (tag === 'hmtx' && transformed) result.hmtx = result.hmtx.subarray(1);
  }
  if (offset !== data.length) throw Error('Unexpected WOFF2 table size');
  return result;
}

// The bundled fonts use a Unicode format 4 cmap.
function unicode(cmap) {
  const sub = cmap.subarray(cmap.readUInt32BE(8));
  if (sub.readUInt16BE() !== 4) throw Error('Unsupported bundled cmap');
  const end = 14, n = sub.readUInt16BE(6), start = end+n+2, delta = start+n;
  const ids = new Map();
  for (let i=0; i<n; i+=2) {
    const a = sub.readUInt16BE(start+i), b = sub.readUInt16BE(end+i);
    const d = sub.readInt16BE(delta+i), p = delta+n+i, offset = sub.readUInt16BE(p);
    for (let cp=a; cp<=b && cp<65535; cp++) {
      const glyph = offset ? sub.readUInt16BE(p+offset+2*(cp-a)) : cp;
      if (glyph) ids.set(String.fromCodePoint(cp), (glyph+d)&65535);
    }
  }
  return ids;
}

const fraction = (b,p) => b.readInt16BE(p) / 16384;

// Resolve normalized coordinates and optional nonlinear axis maps.
function coordinates({fvar:f,avar:a}, axes) {
  let map=8;
  return Array.from({length:f.readUInt16BE(8)}, (_,i)=>{
    const p=f.readUInt16BE(4)+i*f.readUInt16BE(10);
    const [min,base,max] = [4,8,12].map(j=>f.readInt32BE(p+j)/65536);
    const setting = axes[f.toString('ascii',p,p+4)] ?? base;
    if (setting<min || setting>max) throw Error('Axis out of range');
    const x = setting===base ? 0 : (setting-base)/(setting<base ? base-min : max-base);
    if (!a) return x;
    let j=map+2;
    map=j+4*a.readUInt16BE(map);
    for (;j+4<map;j+=4) {
      const left=fraction(a,j), right=fraction(a,j+4);
      if (x<=right) return fraction(a,j+2)+(x-left)/(right-left)*(fraction(a,j+6)-fraction(a,j+2));
    }
    return x;
  });
}

// Bundled HVARs use a format 0 index map and 8/16-bit deltas.
function variations(h, coords) {
  const store=h.readUInt32BE(4), map=h.readUInt32BE(8);
  const regions=store+h.readUInt32BE(store+2), flags=h[map+1];
  if (!map || h[map]!==0 || h.readUInt16BE(regions)!==coords.length) throw Error('Unsupported bundled HVAR');
  const weights=Array.from({length:h.readUInt16BE(regions+2)},(_,i)=>
    coords.reduce((w,x,j)=>{
      const p=regions+4+6*(i*coords.length+j);
      const lo=fraction(h,p), peak=fraction(h,p+2), hi=fraction(h,p+4);
      if (!peak || x===peak) return w;
      if (x<=lo || x>=hi) return 0;
      return w*(x<peak ? (x-lo)/(peak-lo) : (hi-x)/(hi-peak));
    },1));
  const size=1+(flags>>4&3), bits=1+(flags&15), last=h.readUInt16BE(map+2)-1;
  return glyph=>{
    const index=h.readUIntBE(map+4+size*Math.min(glyph,last),size);
    const outer=index>>>bits, inner=index&((1<<bits)-1);
    const data=store+h.readUInt32BE(store+8+4*outer);
    const shorts=h.readUInt16BE(data+2), n=h.readUInt16BE(data+4);
    if (shorts>n || inner>=h.readUInt16BE(data)) throw Error('Unsupported HVAR row');
    let p=data+6+2*n+inner*(shorts+n), sum=0;
    for (let i=0;i<n;i++) {
      const delta=i<shorts ? h.readInt16BE(p) : h.readInt8(p);
      p+=i<shorts ? 2 : 1;
      sum+=delta*weights[h.readUInt16BE(data+6+2*i)];
    }
    return sum;
  };
}

// A missing glyph is unmeasured. Never substitute the .notdef advance.
export function readAdvances(bytes) {
  const t=tables(bytes), ids=unicode(t.cmap), upm=t.head.readUInt16BE(18);
  const last=t.hhea.readUInt16BE(34)-1;
  return ({weight,stretch=100,tracking=0,space=0,axes})=>{
    const vary=t.HVAR && variations(t.HVAR,coordinates(t,{...axes,wght:weight,wdth:stretch}));
    const cache=new Map();
    return text=>{
      let em=0;
      for (const char of text.normalize('NFC')) {
        const g=ids.get(char);
        if (!g) return null;
        if (!cache.has(g)) cache.set(g,(t.hmtx.readUInt16BE(4*Math.min(g,last))+(vary?vary(g):0))/upm);
        em+=cache.get(g)+tracking+(char===' '?space:0);
      }
      return em;
    };
  };
}
