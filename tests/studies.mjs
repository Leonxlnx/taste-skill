// node tests/studies.mjs. The URLs are source citations only.
import assert from 'node:assert/strict';
import { studies, research } from '../skills/taste-skill/scripts/lib/studies.mjs';
import { printStyles, style } from '../skills/taste-skill/scripts/style.mjs';
import { tmpdir } from 'node:os';
import { mkdtempSync, rmSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { allowedHost } from '../skills/taste-skill/scripts/lib/net.mjs';
import { runCheck } from './run-check.mjs';

const pages=new Map(),notes=new Set(),domains=new Set();
for(const [field,role,url,...qs] of studies){
  const u=new URL(url);
  assert.equal(u.protocol,'https:');
  assert(!allowedHost(url),'Citation added to fetch policy '+url);
  assert.match(u.hostname,/^[a-z0-9.-]+\.[a-z]+$/);
  assert(!u.search&&!u.hash&&!u.port&&!u.username&&!u.password);
  assert(!pages.has(url)&&!domains.has(u.hostname));
  domains.add(u.hostname);
  pages.set(url,{field,role,qs});
  assert.equal(qs.length,2);
  for(const q of qs){
    assert(q.length>20&&q.length<=92&&!notes.has(q));
    assert(!/[<>;:\r\n]/.test(q));
    notes.add(q);
  }
}
function check(text){
  const lines=text.split('\n');
  assert.equal(lines.length,2);
  const hits=lines.map((l,i)=>{
    const [label,url,question]=l.split('  ');
    assert.equal(label,i?'Sequence':'Layout');
    const page=pages.get(url);
    assert(page);
    assert.equal(page.qs[i],question);
    return {url,...page};
  });
  assert.notEqual(hits[0].field,hits[1].field);
  return hits;
}

const seen=new Set(),headings=new Set(),bodies=new Set();
let total=0;
for(const [kind,id,media] of [
  ['software','request','ui'],['software','tool','data'],['product','object','model'],
  ['site','show','type'],['site','page'],['place','visit','photo'],['place','table','film'],
  ['portfolio','work','work'],['portfolio','print','type'],['portfolio','listen'],
  ['software','review','photo'],['dashboard','desk','ui']
]){
  const used=new Map();
  for(let n=1;n<=6;n++){
    for(let i=0;i<128;i++){
      const seed=Math.imul(i+1,0x9e3779b9)>>>0;
      const item={kind,detail:{id:id+'-'+n},seed};
      const mode={media,pace:['calm','showcase','still','normal'][i%4]};
      const text=research(item,mode);
      assert.equal(text,research(item,{...mode,words:'no input from paths',image:['local file']}));
      assert(text.length<290);
      const [a,b]=check(text);
      if(kind==='dashboard'){
        assert.equal(a.field,'data');assert.equal(b.field,'tools');
      }else{
        assert.notEqual(a.role,b.role);
        if(id==='request')assert(![a.field,b.field].some(f=>['tools','data'].includes(f)));
        for(const sample of [a,b]){
          if(used.has(sample.url))assert.equal(used.get(sample.url),n);
          used.set(sample.url,n);
        }
        seen.add(text);headings.add(a.url);bodies.add(b.url);
      }
      total++;
    }
  }
}
assert.equal(headings.size,pages.size);assert.equal(bodies.size,pages.size);
assert(seen.size>450);
console.log('ok -',pages.size,'study pages,',total,'draws,',seen.size,'distinct pairs');

const script=fileURLToPath(new URL('../skills/taste-skill/scripts/style.mjs',import.meta.url));
const root=mkdtempSync(join(process.env.TASTE_SKILL_TMP||tmpdir(),'taste-studies-'));
try{
  const args=['software','API in dark green with privateWordZ'];
  const settings=['--seed','218','--from','auto','--media','ui','--story','--pace','calm','--json'];
  const run=await runCheck([script,...args,...settings],root,70000);
  assert.equal(run.status,0,run.error||run.stderr);
  const output=JSON.parse(run.stdout),pick=output.picks[0];
  const [a,b]=check(pick.research);
  assert.equal(pick.research,research(pick,{media:'ui',pace:'calm'}));
  const rendered=printStyles(output);
  for(const {url} of [a,b])assert(rendered.includes(url));
  assert(!rendered.includes('privateWordZ'));
  assert.equal(readdirSync(root).length,1);
  assert(!style(...args,{seed:218,from:'auto'}).picks[0].research);
  const chapters=await runCheck([script,...args,...settings.filter(f=>f!=='calm'&&f!=='--pace'),
    '--pace','showcase','--chapter','track'],root,70000);
  assert.equal(chapters.status,0,chapters.error||chapters.stderr);
  const {story}=JSON.parse(chapters.stdout).picks[0];
  assert.equal(story.chapter,'track');
  const files=join(root,story.folder);
  for(const name of ['Chapter.tsx','chapter.css','chapter-run.mjs','chapter-run.d.mts','chapter.js']){
    const source=readFileSync(join(files,name),'utf8');
    assert(source.length&&!source.includes('privateWordZ'));
  }
  assert(readFileSync(join(files,'sequence.txt'),'utf8').includes('Chapter.tsx'));
  // The full install annotates after writing the scaffold. A specific product
  // task replaces the generic detail, so tests of style() alone miss this path.
  for (const [i,summary] of [
    'Desktop coding agents, review changes to a glass studio site, choose each edit in a local preview',
    'A browser for researchers, collect and compare sources across tabs',
    'New AI research lab',
    'AI lab, generating sound effects for silent film',
    'An AI browser',
    'AI assistant, ask permission before sending'
  ].entries()){
    const args=[script,'software',summary,'--media','ui','--from',i%2?'window':'auto','--type',
      '--story','--pace','showcase','--seed',String(391+i),'--voice','sharp','--json'];
    if(i<2)args.push('--start');
    const run=await runCheck(args,root,70000);
    assert.equal(run.status,0,run.error||run.stderr);
    const pick=JSON.parse(run.stdout).picks[0];
    assert.equal(pick.detail,undefined);
    assert.equal(pick.research,research(pick,{media:'ui',pace:'showcase'}));
    const [a,b]=check(pick.research);
    assert(![a.field,b.field].some(f=>['tools','data'].includes(f)));
    assert(readFileSync(join(root,pick.story.folder,'sequence.txt'),'utf8').trim());
    if(i<2)assert(readFileSync(join(root,pick.start.folder,'opening.html'),'utf8').trim());
  }
}finally{
  rmSync(root,{recursive:true,force:true});
}
console.log('ok - story CLI returns only two prompts with the draw');
