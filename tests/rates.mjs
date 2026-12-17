// node tests/rates.mjs [--no-browser]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {checkRates,rates} from '../skills/taste-skill/scripts/lib/rates-model.mjs';
import {rateFiles} from '../skills/taste-skill/scripts/lib/rates-view.mjs';
import {pictureLab} from '../skills/taste-skill/scripts/lib/style-picture.mjs';

const sample={lang:'en',title:'Audience',source:'Sample bookings',periods:['September','October'],
  part:'Checked in',whole:'Tickets',rate:'Attendance',group:'Venue',
  rows:[['East hall',341,421,376,410],['Open air',128,157,273,476],['West hall',72,96,59,80],['Basement',0,0,66,79]]};
const full=sample.rows.map(()=>true);
const {select,tip,rows}=rates(checkRates(sample));
assert.deepEqual(tip,{index:1,label:'Open air',points:'+8.2 points'});
const v=select(full);
assert.equal(v.count,'+233');
assert.equal(v.points,'−6.2 points');
assert.equal(v.periods[0].pair,'541 of 674');
assert.equal(v.periods[1].pair,'774 of 1,045');
assert.equal(v.periods[1].filled,100);
assert.equal(v.full,true);
assert.equal(select(full,true).periods[1].filled,774/1045*100);
const few=select([true,false,true,true]);
assert.equal(few.count,'+88');
assert.equal(few.points,tip.points);
assert.match(few.scope,/Open air/);
assert.equal(few.periods[1].filled,(376+59+66)/774*100);
assert.equal(select(full.map(()=>false)).empty,true);
assert.equal(rows[3].points,'No comparison');
assert.equal(rows[3].periods[0].percent,'No base');
assert.equal(select([false,false,false,true],true).mark,false);

const extreme=[
  ['A',1,10000,0,20000],
  ['B',999999997,999999998,999999998,999999999],
  ['C',0,0,0,0],
  ['D',1,2000,0,1],
  ['E',0,1,1,1],
  ['F',1,1,1,1],
  ['G',2695,4735,2886,4920]
];
const edge=rates(checkRates({...sample,rows:extreme})).rows;
assert.equal(edge[0].short,'Down <0.1 pp');
assert.equal(edge[0].periods[0].percent,'<0.1%');
assert.equal(edge[1].short,'Up <0.1 pp');
assert.equal(edge[1].periods[0].percent,'>99.9%');
assert.equal(edge[2].short,'No comparison');
assert.equal(edge[3].short,'−0.1 pp');
assert.equal(edge[4].short,'+100.0 pp');
assert.equal(edge[5].short,'0.0 pp');
assert.equal(edge[6].periods[0].percent,'56.9%');
assert.equal(edge[6].periods[1].percent,'58.7%');
assert.equal(edge[6].short,'+1.7 pp');
const close=values=>rates(checkRates({...sample,rows:values})).tip;
assert.equal(close(extreme.slice(1,3)),undefined);
assert.equal(close([['A',0,0,11,34],['B',6,10,0,0]]),undefined);
assert.equal(close([['A',0,1,1,1],['B',1,1,0,1]]).index,0);
const large=Array.from({length:40},(_,i)=>[String(i),...extreme[1].slice(1)]);
assert.equal(rates(checkRates({...sample,rows:large})).select(large.map(()=>true)).points,'Up <0.1 points');
assert.equal(rates(checkRates({...sample,lang:'de'})).select(full).points,'−6,2 Punkte');
assert.deepEqual(v,select(full),'changing selection cannot replace the original counts');

// Check all subsets against independent totals. Keep the two denominators
// separate even when a group has no tickets in the earlier period.
for(let mask=0;mask<2**sample.rows.length;mask++){
  const take=sample.rows.map((_,i)=>Boolean(mask & (1<<i)));
  const picked=sample.rows.filter((_,i)=>take[i]);
  for(const share of [false,true]){
    const choice=select(take,share);
    const expected=key=>picked.reduce((n,r)=>n+r[key],0);
    for(const [i,p] of choice.periods.entries()){
      const hits=expected(2*i+1),total=expected(2*i+2);
      assert.equal(p.hits,hits);
      assert.equal(p.total,total);
      assert.equal(p.filled,share?(total?hits/total*100:0):hits/774*100);
    }
  }
}

for(const bad of [{a:true},{lang:'eng'},{source:''},{group:1},{part:'attendance'},{rate:undefined},
  {title:'\u200B'}, {part:'á'.repeat(81)}, {periods:['May','May ']},{periods:['May']},{periods:null},
  ...[null,[],[extreme[0]],large.concat(extreme),[null,extreme[0]],[extreme[0],['a ',1,2,1,2]],
    [['é',0,0,1,2],['e\u0301',1,2,1,2]],
    ...[[],[0,1,null,1],[0,2,'1',2],[2,1,2,2],[0,0,1,0],[1,1,-1,0],[0,.1,1,2],
      [0,1,1,1e9],[0,1,0,NaN],[1,1,1,2,3]].map(r=>[extreme[0],['Z',...r]])].map(rows=>({rows}))]){
  assert.throws(()=>checkRates({...sample,...bad}),JSON.stringify(bad));
}

const unsafe='</title><p data-invalid>Bad & "text"</p>';
const escaped=rateFiles(checkRates({...sample,title:unsafe,rows:[...sample.rows,[unsafe,1,2,3,4]]}));
assert(!Object.values(escaped).join('').includes('<p data-invalid>'));
assert(!escaped['rates.js'].includes(unsafe));
assert(!/innerHTML|eval\(|fetch\(|localStorage|https?:|@import/.test(Object.values(escaped).join('')));

const folder=fs.mkdtempSync(join(process.env.TASTE_SKILL_TMP||tmpdir(),'taste-rates-'));
try{
  const path=fileURLToPath(new URL('../skills/taste-skill/scripts/rates.mjs',import.meta.url));
  function run(args,valid){
    const r=spawnSync(process.execPath,[path,...args],{cwd:folder,timeout:6000,windowsHide:true,encoding:'utf8'});
    assert.equal(r.status,valid?0:1,r.error?.message||r.stderr||String(args));
    return r.stdout;
  }
  for(const [name,value] of Object.entries({
    'counts.json':'\ufeff'+JSON.stringify(sample),'wrong.json':'[]','broken.json':'x',
    'big.json':' '.repeat(16384)+JSON.stringify(sample),'bad.json':Buffer.from([0xff,0xff])
  }))fs.writeFileSync(join(folder,name),value);
  assert.match(run(['--help'],true),/earlier part/);
  for(const args of [[],['--example','counts.json'],['--x'],['wrong.json'],['big.json'],['bad.json'],
    ['broken.json'],['counts.json','bad.json'],['//invalid.local/path/file.json'],['https://example.test/a.json']])run(args,false);
  assert.equal(fs.existsSync(join(folder,'.taste-skill')),false);
  for(const [i,opt] of ['--example','counts.json'].entries()){
    const out=JSON.parse(run([opt,'--json'],true));
    assert.equal(out.folder,'.taste-skill/rates'+(i?'-2':''));
    const files=rateFiles(checkRates(sample));
    assert.deepEqual(out.files,Object.keys(files));
    for(const [name,source] of Object.entries(files))assert.equal(fs.readFileSync(join(folder,out.folder,name),'utf8'),source);
    if(!i)fs.writeFileSync(join(folder,out.folder,'rates.css'),'edited');
  }
  assert.equal(fs.readFileSync(join(folder,'.taste-skill/rates/rates.css'),'utf8'),'edited');
}finally{fs.rmSync(folder,{recursive:true,force:true});}

if(!process.argv.includes('--no-browser'))await pictureLab(async tab=>{
  const c=tab.call,ev=tab.evaluate;
  const {frameTree}=await c('Page.getFrameTree');
  const files=rateFiles(checkRates(sample));
  const html='<!doctype html><meta charset="utf-8"><style>'+files['rates.css']+'</style><form>'+
    files['rates.html']+escaped['rates.html']+'</form><script>'+files['rates.js']+'</script>';
  await c('Page.setDocumentContent',{frameId:frameTree.frame.id,html});
  await c('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  const result=await ev(async()=>{
    const [a,b]=document.querySelectorAll('.ts-rates');
    const btn=a.querySelector('.tr-reset');
    const switches=a.querySelectorAll('.tr-switch button');
    const check=[...a.querySelectorAll('input')];
    const summary=()=>[...a.querySelectorAll('.tr-switch strong')].map(e=>e.textContent);
    const rate=()=>Array.from(a.querySelectorAll('.tr-strip'),el=>el.firstElementChild.getBoundingClientRect().width/el.getBoundingClientRect().width);
    const values=[summary()];
    switches[1].click();
    const lengths=rate();
    btn.focus();
    btn.click();
    values.push(summary(),check.map(e=>e.checked),document.activeElement===btn);
    btn.click();
    values.push(summary());
    check.forEach(e=>e.click());
    values.push(summary(),a.querySelector('[role=status]').textContent);
    document.querySelector('form').reset();
    await Promise.resolve();
    values.push(summary(),a.getAnimations({subtree:true}).length);
    values.push(b.querySelector('h2').textContent,!!document.querySelector('[data-invalid]'),b.querySelector('input').checked);
    return {lengths,values};
  });
  const expected=['+233','−6.2 points'];
  assert.deepEqual(result.values,[expected,['+88','+8.2 points'],[true,false,true,true],true,expected,
    ['—','—'],'No groups selected',expected,0,unsafe,false,true]);
  result.lengths.forEach((v,i)=>assert(Math.abs(v-[541/674,774/1045][i])<.001));
  for(const width of [1440,1024,680,480,390,360,320]){
    await c('Emulation.setDeviceMetricsOverride',{width,height:820,mobile:false,deviceScaleFactor:1});
    const over=await ev(()=>[100,125,200].map(size=>{
      document.documentElement.style.fontSize=size+'%';
      return document.documentElement.scrollWidth>innerWidth+1;
    }));
    assert(!over.includes(true),'Report overflow at '+width);
  }
  // A page can fit and still split the final digit onto its own line.
  const big=rateFiles(checkRates({...sample,rows:large.map(([label])=>[label,0,1,999999999,999999999])}));
  await c('Page.setDocumentContent',{frameId:frameTree.frame.id,html:
    '<meta charset="utf-8"><style>'+big['rates.css']+'</style>'+big['rates.html']+'<script>'+big['rates.js']+'</script>'});
  const splits=await ev(()=>{
    const root=document.querySelector('.ts-rates'),errors=[];
    for(const font of ['system-ui','Georgia']){
      root.style.fontFamily=font;
      for(const size of [132,142,163,251,318,355,390,454,545,680,875]){
        root.style.width=size+'px';
        if(root.scrollWidth>size+1)errors.push([size,font,'overflow']);
        for(const node of root.querySelectorAll('.tr-read span,.tr-switch strong,tbody tr:first-child b')){
          for(const m of node.textContent.matchAll(/[+−]?[0-9][0-9,.]*[0-9]/g)){
            const r=document.createRange(),t=node.firstChild;
            r.setStart(t,m.index);r.setEnd(t,m.index+m[0].length);
            if(r.getClientRects().length!==1)errors.push([size,font,m[0]]);
          }
        }
      }
    }
    return errors;
  });
  assert.deepEqual(splits,[]);
});
console.log('Rates, exclusions, labels, rounding and local output passed'+(process.argv.includes('--no-browser')?'':', including browser interaction.'));
