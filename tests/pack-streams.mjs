// Compare the optional second block against the ordinary ZIP compressor.
import assert from 'node:assert/strict';
import { inflateRawSync, deflateRawSync } from 'node:zlib';
import { smallerText } from '../tools/pack-text.mjs';
let n=0, splits=0;
function verify(raw) {
  const best=deflateRawSync(raw,{level:9});
  const out=smallerText(raw,best);
  assert(out.length<=best.length);
  assert.deepEqual(inflateRawSync(out),raw);
  assert.deepEqual(smallerText(raw,best),out);
  if (!(out[0]&1) && out.length<best.length) splits++;
  n++;
}
const run=(text,n)=>text.repeat(Math.ceil(n/text.length)).slice(0,n);
for (const size of [0,255,256,8191,8192,9000,65535,65536,65537,96654,98304,98305]){
  const h=Math.floor(size/2);
  verify(Buffer.from(run('abracadabra. ',h)+run('4567778900:31',size-h)));
}
let state=711;
const byte=m=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state>>>m};
for (const [a,b,size] of [[30,24,20000],[24,28,15000],[31,24,9072],[26,31,34000],[30,25,96172]]){
  const count=Math.floor(size/2);
  verify(Buffer.from(Array.from({length:size},(_,i)=>byte(i<count?a:b))));
}
const one=Buffer.from(Array.from({length:32768},()=>byte(24)));
verify(Buffer.concat([one,one,one]));
assert(splits>0,'Expected at least one two-block winner');
console.log('ok -',n,'ZIP member round trips,',splits,'smaller multi-block members');
