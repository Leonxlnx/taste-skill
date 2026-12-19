import assert from 'node:assert/strict';
import { inflateSync, crc32 } from 'node:zlib';
import { plan } from '../../skills/taste-skill/scripts/story.mjs';
import { storyboard } from '../../skills/taste-skill/scripts/lib/story-board.mjs';
import { unpack } from '../stored-zip.mjs';
import { display } from './chapter.mjs';

export function verifyPng(b,width=608,height=380){
  let samples;
  assert.equal(b.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  let offset=8,alpha;
  for(const name of ['IHDR','PLTE','tRNS','IDAT','IEND']){
    const n=b.readUInt32BE(offset);
    assert.equal(b.subarray(offset+4,offset+8).toString(),name);
    assert.equal(crc32(b.subarray(offset+4,offset+8+n)),b.readUInt32BE(offset+8+n));
    const data=b.subarray(offset+8,offset+8+n);
    if(name==='IHDR'){
      assert.equal(data.readUInt32BE(0),width);
      assert.equal(data.readUInt32BE(4),height);
    }else if(name==='tRNS'){
      alpha=data;
      assert.equal(alpha.length,32);
    }else if(name==='IDAT'){
      const buf=samples=inflateSync(data);
      assert.equal(buf.length,(width+1)*height);
      if(width===608)assert.equal(new Set(buf).size,alpha.length);
      assert(buf.every(v=>v<alpha.length));
    }
    offset+=n+12;
  }
  assert.equal(offset,b.length);
  return {samples,alpha};
}

export async function download(browser,mode,files){
  const summary='PrivateSourceMarker '+mode;
  const book=plan('place','horizon',{summary,surface:mode,seed:914,chapter:'off'});
  assert.equal(book.surface,mode);
  const html=storyboard(book,files);
  assert(!html.includes('PrivateSourceMarker'));
  const tab=await display(browser,html,1100);
  const data=await tab.evaluate(async()=>{
    let file;
    URL.createObjectURL=f=>{file=f;return 'blob:null/test'};
    HTMLAnchorElement.prototype.click=()=>{};
    document.getElementById('download').click();
    const reader=new FileReader();
    return new Promise(r=>{reader.onload=()=>r(reader.result.split(',')[1]);reader.readAsDataURL(file)});
  });
  const bytes=Buffer.from(data,'base64');
  const result=unpack(bytes);
  for(const [name,value] of Object.entries(files)){
    assert.equal(result[name],value.toString());
    if(Buffer.isBuffer(value))assert(bytes.includes(value));
  }
  await tab.close();
}
