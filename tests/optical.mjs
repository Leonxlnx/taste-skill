// Families new to the Git edition. Exercise the same axes in fitting and CSS.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readWords, makeIdentity } from '../skills/taste-skill/assets/identity/build.mjs';
import { trials } from '../skills/taste-skill/assets/identity/fit.mjs';
import { readAdvances, tables } from '../skills/taste-skill/assets/identity/advances.mjs';

const rows=[
  ['Hubot Sans','hubot-sans',['wdth','wght']],
  ['Mona Sans','mona-sans',['wdth','wght']],
  ['Recursive','recursive',['MONO','CASL','wght','slnt','CRSV']],
  ['Fraunces','fraunces',['opsz','wght','SOFT','WONK']]
];
const sample={title:'Build two sites at once',heading:'Try your own file',body:'Change a heading and check the same page on a phone.',action:'Open a file',brand:'Zweig',lang:'en'};
for (const [family,slug,tags] of rows){
  const at=new URL('../skills/taste-skill/assets/identity/fonts/'+slug+'/',import.meta.url);
  const bytes=readFileSync(new URL('latin.woff2',at)), f=tables(bytes).fvar;
  const license=readFileSync(new URL('OFL.txt',at),'utf8');
  assert.match(license,/Copyright [0-9]{4}/);
  assert.match(license,/SIL OPEN FONT LICENSE/);
  const axes=Array.from({length:f.readUInt16BE(8)},(_,i)=>{
    const start=f.readUInt16BE(4)+i*f.readUInt16BE(10);
    return f.toString('ascii',start,start+4);
  });
  assert.deepEqual(axes,tags);
  const read=readAdvances(bytes);
  const m=read({weight:540});
  assert.equal(m('Öffne'),m('O\u0308ffne'));
  assert.ok(m('10:41 Uhr · 38 € / Monat')>4);
  if(tags.includes('wdth')){
    const narrow=read({weight:580,stretch:85}),wide=read({weight:580,stretch:117});
    assert.ok(narrow('Shape')<wide('Shape')*.94);
  }
  if(family==='Recursive'){
    const mono=read({weight:455,axes:{MONO:1}});
    assert.equal(mono('iiiii'),mono('WWWWW'));
    assert.notEqual(m('iiiii'),m('WWWWW'));
    assert.equal(m('Export'),read({weight:840,axes:{CASL:.8}})('Export'));
  }
  if(family==='Fraunces'){
    const small=read({weight:455,axes:{opsz:17}}),large=read({weight:455,axes:{opsz:88}});
    assert.notEqual(small('readable'),large('readable'));
  }
  const plan=makeIdentity(readWords({...sample,family}));
  for(const p of plan.settings){
    const sheet=plan.files[p.key+'/font.css'];
    assert.equal(p.body,family);
    assert.ok(p.head.startsWith(family+' '));
    assert.ok(plan.files[p.key+'/OFL.txt'].includes(license));
    assert.ok(sheet.includes(bytes.toString('base64')));
    assert.equal((sheet.match(/@font-face/g)||[]).length,1);
    assert.equal(sheet.includes('font-stretch:75% 125%'),tags.includes('wdth'));
    assert.equal(sheet.includes('.ts-code'),family==='Recursive');
    assert.equal(sheet.includes('font-optical-sizing: none'),family==='Fraunces');
    assert.ok(p.lines.every(n=>n>0));
  }
}
const seen=new Set(), modes=new Set();
for (const voice of ['technical','printed','open','sharp']){
  for(let seed=0;seed<18;seed++){
    const title=seed%2?'Check the mobile preview before sending your changes':'Move the camera';
    const pages=trials(readWords({...sample,voice,seed,title}),false);
    assert.equal(new Set(pages.map(t=>t.roles.title.family)).size,3);
    for(const t of pages){
      const {title,heading,paragraph}=t.roles;
      seen.add(title.family);
      modes.add(t.key);
      if(title.family==='Fraunces'){
        assert.equal(title.axes.opsz,88);
        assert.equal(heading.axes.opsz,42);
        assert(!paragraph.axes);
      }
      if(title.family==='Hubot Sans'){
        assert.equal(paragraph.family,'Mona Sans');
        assert.equal(t.fonts.length,2);
        assert(Math.abs(heading.stretch-100)<Math.abs(title.stretch-100));
      }
      if(t.key==='pen')assert(title.axes.CASL>heading.axes.CASL && heading.axes.CASL>paragraph.axes.CASL);
      if(title.family==='Recursive')assert.equal(t.fonts.length,1);
      for(const size of [t.fit.desktop,t.fit.phone])for(const part of Object.values(size)){
        assert(!part.overflow);
        assert.ok(part.lines?.length>0);
        assert.ok(part.lines.every(l=>l.px<=part.width+.2));
      }
    }
  }
}
for(const [family]of rows)assert(seen.has(family),family);
for(const key of ['broad','inset','pen','news'])assert(modes.has(key),key);
console.log('Variable cuts verified across four families and '+seen.size+' voices, including fixed brands.');
