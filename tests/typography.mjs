// Read-only seeded checks. Can also run inside a repository after integration.
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
export async function check(base) {
  const {style}=await import(new URL('style.mjs',base));
  const {typeTrial,weightBand,voices,typeVoice}=await import(new URL('lib/style-type.mjs',base));
  const {lettering,headingKey,withDisplay,displays}=await import(new URL('lib/lettering.mjs',base));
  const {typeCSS,fontFiles}=await import(new URL('lib/lettering-files.mjs',base));
  const row={id:'instrument',shape:'cover',family:'signal'};
  const opts={type:true,from:row.id,story:true,media:'ui',title:'Follow a request',seed:42};
  const get=(facts,o={})=>style('software',facts,{...opts,...o}).picks[0];
  const allow=(facts,o={})=>lettering('software',facts,{...opts,...o})?.(row)||[];
  const specs=[
    ['technical','CLI trace viewer',['same','condensed','geometric']],
    ['open','Web browser for tabs',['same','rounded','wide']],
    ['quiet','AI research lab',['same','geometric']],
    ['sharp','A fast launch',['same','condensed','wide']],
    ['printed','Independent journal',['same','contrast','geometric']]
  ];
  for (const [v,subject] of specs) {
    assert.equal(typeVoice('software',subject,{...opts,title:undefined}),undefined);
    assert.equal(typeVoice('software',subject,{...opts,title:undefined,voice:v}),v);
  }
  const patterns=new Set();
  let trials=0;
  for(const [voice,brief,expected] of specs){
    assert.equal(typeVoice('software',brief,opts),voice);
    const roles=new Map(), families=new Set(), bands=new Set();
    let pattern='';
    for(let seed=0;seed<64;seed++){
      const p=get(brief,{seed}), {type:t}=p;
      const r=t.display?.role || 'same';
      pattern+=Number(r==='same');
      assert(expected.includes(r),voice+' '+r);
      assert.notEqual(t.family,'Familjen Grotesk');
      assert(!('title' in p));
      if(seed<3)assert.deepEqual(get(brief,{seed:p.seed,voice}),p);
      roles.set(r,1+(roles.get(r)||0));
      families.add(t.family);
      bands.add(weightBand(t));
      trials++;
    }
    assert.equal(roles.size,expected.length);
    patterns.add(pattern);
    assert.equal(families.size,2);
    assert(bands.size>=2);
    console.log(voice,JSON.stringify(Object.fromEntries(roles)),[...families].join(' / '));
  }
  assert.equal(patterns.size,specs.length,'voices should not choose the reading face on identical seeds');
  for(const v of voices){
    const noTitle=allow('Workshop',{title:undefined,voice:v});
    assert.equal(noTitle.filter(r=>!r).length,1);
    assert(!noTitle.includes('wide')&&!noTitle.includes('poster')&&!noTitle.includes('serif'));
    const side=lettering('software','App',{...opts,voice:v})({...row,shape:'side'});
    assert(!side.includes('wide')&&!side.includes('poster'));
    assert.equal(typeVoice('dashboard','Browser',{...opts,voice:v}),undefined);
    assert.deepEqual(allow('Browser',{media:'type',voice:v}),[]);
    assert.deepEqual(allow('Browser',{display:'same',voice:v}),[]);
    assert.deepEqual(allow('Browser',{display:'serif',voice:v}),['serif']);
    assert.deepEqual(allow('Browser',{title:'Z'.repeat(53),voice:v}),[]);
    assert.deepEqual(allow('Browser',{title:'Öffne 東京',voice:v}),[]);
    assert.deepEqual(allow('Formal clinic',{voice:v}),[]);
    assert.deepEqual(lettering('software','CLI',{...opts,voice:v})({...row,id:'threshold'}),[]);
  }
  assert(!allow('Journal',{title:'3½ Zimmer'}).includes('contrast'));
  assert(allow('Journal',{title:'Köln'.normalize('NFD')}).includes('contrast'));
  assert.equal(typeVoice('software','Entwicklerwerkzeug',opts),'technical');
  assert.equal(typeVoice('site','KI-Labor',opts),undefined);
  assert.equal(typeVoice('site','KI-Labor',{...opts,media:undefined}),'quiet');
  assert.equal(typeVoice('software','AI',opts),undefined);
  assert.deepEqual(allow('Browser',{story:false}),[]);
  assert.deepEqual(allow('Browser',{story:false,media:'data'}),[]);
  assert.equal(typeVoice('software','A browser for researchers',opts),'open');
  assert.throws(()=>get('Browser',{voice:'constructor'}),/--voice/);
  assert.throws(()=>get('Browser',{voice:'__proto__'}),/--voice/);
  assert.equal(get('Browser',{voice:'technical',display:'same'}).type.display,undefined);
  assert.equal(get('A journal',{display:'rounded',voice:'technical'}).type.display.role,'rounded');
  assert.equal(headingKey('poster','figtree',1),headingKey('poster','public-sans',3));
  assert.notEqual(headingKey('wide','figtree',1),headingKey('wide','public-sans',3));
  assert.notEqual(headingKey(null,'figtree',2),headingKey(null,'public-sans',2));
  assert.equal(headingKey(null,'figtree',2),headingKey(undefined,'figtree',2));
  const t=typeTrial('software','ui','base',0,undefined,true,'open');
  for(const display of [undefined,...displays]){
    const face=withDisplay(t,display);
    const files=fontFiles(face), css=files['font.css'];
    const n=display?2:1;
    assert(css.includes('font-size: var(--ts-subhead-size, clamp(1.75rem, 1rem + 2.35vw, 4rem))'));
    assert.equal(css.match(/@font-face\s*{/g).length,n);
    assert.equal(files['OFL.txt'].match(/SIL OPEN FONT LICENSE Version 1\.1/g).length,n);
    assert.doesNotMatch(css,/https?:|@import/);
    for(const name of ['title','subhead','reading','code']) assert(css.includes('.ts-'+name+' {'));
    assert.match(css,/\.ts-code \{\s*font-family: ui-monospace/);
    assert(css.includes('.ts-reading {\n  font-family: "'+t.family+'"'));
    const output=typeCSS('.site',{N:['menu']},face,(k,v)=>[k,v]);
    assert(output[3][1].includes('line-height: 1.15;'));
    if(display==='wide'){
      assert(output[3][1].includes('font-stretch: 110%;'));
      assert(output[1][1].includes('font-stretch: '+face.display.width+'%;'));
      assert(output[3][1].includes('letter-spacing: -0.01em;'));
    }
    assert.throws(()=>fontFiles({...face,family:'bad";display:none'}));
  }
  const multiple={...opts,from:'auto',count:3,seed:197};
  const picks=style('software','CLI trace viewer',multiple).picks;
  for(const p of picks){
    const replay=get('CLI trace viewer',{from:p.id,at:p.position,seed:p.seed});
    assert.deepEqual(p,replay);
  }
  console.log('ok',trials,'seeded software picks, all exported cut styles, batch replay, script and tool safeguards');
}
if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href)
  await check(new URL('../skills/taste-skill/scripts/',import.meta.url));
