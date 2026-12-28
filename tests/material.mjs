// Called from pack.mjs with the freshly extracted skill. No network or browser.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

// SVG Logos, Gil Barbara, CC0-1.0, vercel-icon.svg at d6960edc1b7309d392c76e40d3a320df7f9ff85c.
// Vercel's trademark is used here solely as a known response for the integrity check.
const sample=[
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<svg width="256px" height="222px" viewBox="0 0 256 222" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" preserveAspectRatio="xMidYMid">',
  '    <title>Vercel</title>',
  '    <g>',
  '        <polygon fill="#000000" points="127.999778 0 256 221.704527 0 221.704527"></polygon>',
  '    </g>',
  '</svg>',''
].join('\n');

export async function checkMaterial(skill,root){
  const read=file=>JSON.parse(readFileSync(join(skill,file),'utf8'));
  const providers=read('assets/glyphs/providers.json');
  const marks=read('assets/glyphs/brands.json'),sets=read('assets/photos/sets.json');
  for(const name of ['curl','python','typescript','github'])assert(marks[name],name);
  for(const id of ['codex','claudecode','cursor','grok','deepseek','huggingface'])assert(Object.hasOwn(providers,id));
  for(const [name,hash] of Object.entries(providers)){
    assert(!Object.hasOwn(marks,name));
    assert.match(name,/^[a-z0-9-]+$/);
    assert.match(hash,/^[a-zA-Z0-9_-]{43}$/);
  }
  for(const [name,[alias,hash]] of Object.entries(marks)){
    assert.match(name,/^[a-z0-9-]+$/);
    assert.match(alias||name,/^[a-z0-9-]+$/);
    assert.match(hash,/^[a-zA-Z0-9_-]{43}$/);
  }
  assert(sets.station&&sets.museum&&sets.espresso);
  for(const ids of Object.values(sets)){
    assert(ids.length>1&&ids.length<=8&&new Set(ids).size===ids.length);
    assert(ids.every(x=>Number.isSafeInteger(x)&&x>0));
  }
  const cwd=process.cwd(),original=globalThis.fetch,log=console.log;
  const calls=[];
  let serve=()=>assert.fail('Unexpected request');
  globalThis.fetch=async (url,options)=>{
    assert.equal(options.redirect,'manual');
    calls.push(new URL(url));
    return serve(calls.at(-1));
  };
  try{
    process.chdir(root);
    console.log=()=>{};
    const {material,candidate,shoots}=await import(pathToFileURL(join(skill,'scripts/material.mjs')));
    await material([]);
    assert(shoots.length>=16);
    assert.equal(new Set(shoots).size,shoots.length);
    assert(shoots.every(x=>/^[a-z]+(?: [a-z]+){1,3}$/.test(x)));
    const suggestions=[];
    console.log=(...args)=>suggestions.push(args);
    await material(['shoot']);
    console.log=()=>{};
    assert.equal(suggestions.length,1);
    assert.equal(suggestions[0].length,1);
    assert(shoots.includes(suggestions[0][0]));
    await assert.rejects(material(['shoot','private client brief']));
    for(const input of [['set','constructor'],['marks','github','../curl'],['marks','__proto__'],['photo','0'],
      ['photo','1','2','3','4','5','6','7','8','9'],['search','https://foo.test'],['search','A\nB'],
      ['search','coffee','--page','0'],['series','Category:Name'],['anything']]){
      await assert.rejects(material(input));
    }
    assert.equal(calls.length,0);
    const before=readdirSync('.taste-skill');
    const page={pageid:17,title:'File:A cafe.jpg',ns:6,imageinfo:[{
      mime:'image/jpeg',width:3200,height:2100,url:'https://upload.wikimedia.org/wikipedia/commons/2/21/A_cafe.jpg?tracking',
      extmetadata:{Artist:{value:'<b>Lee</b>'},LicenseShortName:{value:'CC0'}}
    }]};
    const shot=candidate(page,330);
    assert.equal(shot.credit.by,'Lee');
    assert.equal(shot.credit.url,'https://upload.wikimedia.org/wikipedia/commons/thumb/2/21/A_cafe.jpg/330px-A_cafe.jpg');
    for(const mutate of [
      (p,f,m)=>m.LicenseShortName.value='CC BY-SA',
      (p,f,m)=>m.Restrictions={value:'personality rights'},
      (p,f,m)=>m.AttributionRequired={value:'true'},
      (p,f,m)=>delete m.Artist,
      (p,f)=>f.mime='image/svg+xml',
      (p,f)=>f.url=f.url.replace('upload.','else.'),
      (p,f)=>f.url=f.url.replace('A_cafe','%2Fetc%2Fsomething'),
      p=>p.title='File:Another.jpg',
      p=>p.pageid='17/../22'
    ]){
      const p=structuredClone(page),f=p.imageinfo[0];
      mutate(p,f,f.extmetadata);
      assert(!candidate(p,330));
    }
    const svg=text=>new Response(text,{headers:{'content-type':'image/svg+xml'}});
    serve=()=>svg(sample+' ');
    await assert.rejects(material(['marks','vercel']),/Unexpected bytes/);
    const meta=()=>Response.json({query:{pages:[page]}});
    serve=url=>url.hostname==='commons.wikimedia.org'?meta():new Response('<html>',{headers:{'content-type':'image/jpeg'}});
    await assert.rejects(material(['photo','17']),/JPEG/);
    await assert.rejects(material(['photo','18']),/ineligible/);
    assert.deepEqual(readdirSync('.taste-skill'),before);
    serve=url=>{
      assert.equal(url.hostname,'cdn.jsdelivr.net');
      assert.match(url.pathname,/^\/gh\/gilbarbara\/logos@[a-f0-9]{40}\/logos\/vercel-icon\.svg$/);
      return svg(sample);
    };
    const out=await material(['marks','vercel','vercel']);
    assert.equal(readFileSync(join(out,'vercel.svg'),'utf8'),sample);
    const credits=JSON.parse(readFileSync(join(out,'credits.json'),'utf8'));
    assert.equal(credits.length,1);
    assert.equal(credits[0].trademark,true);
    assert.notEqual(await material(['marks','vercel']),out);
    assert.deepEqual(readdirSync(out).sort(),['credits.json','vercel.svg']);
    const prior=readdirSync('.taste-skill');
    await assert.rejects(material(['marks','vercel','../cursor']));
    // A changed file in a mixed selection must not leave the first mark on disk.
    serve=()=>svg(sample);
    await assert.rejects(material(['marks','vercel','codex']),/Unexpected bytes/);
    assert.deepEqual(readdirSync('.taste-skill'),prior);
    // Claude Code icon from LobeHub Icons 1.102.0, MIT.
    // Copyright (c) 2023 LobeHub. See skills/taste-skill/assets/glyphs/LobeHub-MIT.txt.
    const agent="<svg fill=\"currentColor\" fill-rule=\"evenodd\" height=\"1em\" style=\"flex:none;line-height:1\" viewBox=\"0 0 24 24\" width=\"1em\" xmlns=\"http://www.w3.org/2000/svg\"><title>Claude Code</title><path clip-rule=\"evenodd\" d=\"M20.998 10.949H24v3.102h-3v3.028h-1.487V20H18v-2.921h-1.487V20H15v-2.921H9V20H7.488v-2.921H6V20H4.487v-2.921H3V14.05H0V10.95h3V5h17.998v5.949zM6 10.949h1.488V8.102H6v2.847zm10.51 0H18V8.102h-1.49v2.847z\"></path></svg>";
    const address='https://cdn.jsdelivr.net/npm/@lobehub/icons-static-svg@1.102.0/icons/claudecode.svg';
    serve=url=>{
      if(url.pathname.endsWith('/vercel-icon.svg'))return svg(sample);
      assert.equal(url.href,address);
      return svg(agent);
    };
    const mixed=await material(['marks','claudecode','vercel','claudecode']);
    assert.deepEqual(readdirSync(mixed).sort(),['LobeHub-MIT.txt','claudecode.svg','credits.json','vercel.svg']);
    assert.equal(readFileSync(join(mixed,'claudecode.svg'),'utf8'),agent);
    const [first,second]=JSON.parse(readFileSync(join(mixed,'credits.json'),'utf8'));
    assert.equal(first.url,address);
    assert.equal(first.licence,'MIT');
    assert.equal(first.notice,'LobeHub-MIT.txt');
    assert(first.monochrome&&first.trademark);
    assert.equal(second.licence,'CC0-1.0');
    assert.deepEqual(readFileSync(join(mixed,first.notice)),readFileSync(join(skill,'assets/glyphs',first.notice)));
    assert.match(readFileSync(join(mixed,first.notice),'utf8'),/Copyright \(c\) 2023 LobeHub/);
  }finally{
    process.chdir(cwd);
    globalThis.fetch=original;
    console.log=log;
  }
}
