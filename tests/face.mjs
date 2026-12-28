// Run from pack.mjs against the extracted kit. All network calls are simulated.
import assert from 'node:assert/strict';
import { mkdtempSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export async function checkFaces(skill,root){
  const before=process.cwd(), original=globalThis.fetch;
  const calls=[];
  let response=()=>assert.fail('Unexpected download');
  globalThis.fetch=async (url,options)=>{
    assert.equal(options.redirect,'manual');
    calls.push(url);
    return response(url);
  };
  try{
    process.chdir(mkdtempSync(join(root,'type-')));
    const {faces,face,proof}=await import(pathToFileURL(join(skill,'scripts/face.mjs')));
    const list=await face([]);
    assert.equal(faces.length,new Set(faces.map(r=>r[0])).size);
    assert(faces.length>=10);
    for(const row of faces){
      const [id,name,version,file,n,digest,axes]=row;
      assert.match(id,/^[a-z-]+$/);
      assert.match(name,/^[a-zA-Z0-9 ]+$/);
      assert.match(version,/^\d+\.\d+\.\d+$/);
      assert.match(file,/^(wdth|opsz|full)$/);
      assert(n>10000&&n<640000);
      assert.match(digest,/^[A-Za-z0-9/+]{43}=$/);
      assert(list.includes(id+' · '+name));
      const {html,css}=proof(row,id+'.woff2');
      assert(css.includes('font-family:"'+name+'"'));
      assert(css.includes(id+'.woff2'));
      assert(html.includes('font-variation-settings: '));
      assert(!/https?:|innerHTML|eval\(/i.test(html));
      assert(Object.keys(axes).length>=2);
      for(const [key,[a,b,c]] of Object.entries(axes)){
        assert.match(key,/^[a-zA-Z]{4}$/);
        assert(a<=b&&b<=c&&c>a);
        assert(html.includes('name="'+key+'" type="range" min="'+a+'" max="'+c+'" value="'+b+'"'));
      }
    }
    for(const args of [[''],['constructor'],['private demo'],['archivo','x'],['../archivo'],['archivo?work']])
      await assert.rejects(face(args),/one ID/);
    assert.equal(calls.length,0);
    const [id,,version,variant,n]=faces[0];
    const base='https://cdn.jsdelivr.net/npm/@fontsource-variable/'+id+'@'+version+'/';
    const src=base+'files/'+id+'-latin-'+variant+'-normal.woff2';
    response=()=>new Response('failed',{status:404});
    await assert.rejects(face([id]),/404/);
    response=()=>new Response('wOF2');
    await assert.rejects(face([id]),/Unexpected font/);
    response=()=>new Response(Buffer.alloc(n+1));
    await assert.rejects(face([id]),/cap/);
    const data=Buffer.alloc(n);
    data.write('wOF2');
    response=url=>new Response(url===src?data:'changed licence');
    await assert.rejects(face([id]),/Nothing saved/);
    assert.deepEqual(calls,[src,src,src,src,base+'LICENSE']);
    assert.deepEqual(readdirSync('.'),[]);
  }finally{globalThis.fetch=original;process.chdir(before)}
}
