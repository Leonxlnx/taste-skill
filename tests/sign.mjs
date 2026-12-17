// node tests/sign.mjs [--no-browser]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { setTimeout as pause } from 'node:timers/promises';
import { fileURLToPath,pathToFileURL } from 'node:url';
import { runCheck } from './run-check.mjs';
import { pictureLab } from '../skills/taste-skill/scripts/lib/style-picture.mjs';
import { alphabet } from '../skills/taste-skill/scripts/lib/sign-glyphs.mjs';
import { signProfile } from '../skills/taste-skill/scripts/lib/sign-profile.mjs';
import { signMaker } from '../skills/taste-skill/scripts/lib/sign-draw.mjs';
import { signTools } from '../skills/taste-skill/scripts/lib/sign-source.mjs';
import { signMotion } from '../skills/taste-skill/scripts/lib/sign-motion.mjs';
import { paintTools } from '../skills/taste-skill/scripts/lib/paint-engine.mjs';

const cli=fileURLToPath(new URL('../skills/taste-skill/scripts/sign.mjs',import.meta.url));
const maker=signMaker(alphabet);
const tools=signTools(maker,paintTools(),signMotion);
const chars="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789&+-.:'/!?ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÑÒÓÔÕÖØÙÚÛÜÝŸČĎĚŇŒŘŠŤŮŽ";

function glyphs() {
  let pairs=0;
  for(const cut of tools.cuts){
    const face=maker.face(cut);
    for(const c of chars) {
      if(/[\p{L}0-9]/u.test(c))assert.equal(tools.text(c.toLowerCase()).words[0],c);
      const glyph=face.glyph(c);
      assert(glyph.u>glyph.x&&glyph.v>glyph.y,cut+' '+c);
      const commands=glyph.d.matchAll(/([A-Z])([^A-Z]*)/g);
      for(const [,cmd,args] of commands){
        assert.equal(args.trim()?args.trim().split(/ +/).length:0,{M:2,L:2,Q:4,C:6,H:1,V:1,Z:0}[cmd],c+cmd);
      }
      for(const b of chars){
        const {run,width}=face.row(c+b,{space:-3,separate:true});
        assert(Number.isFinite(width)&&width>0);
        const [prev,next]=run;
        for(let y=0;y<prev.rt.length;y++){
          const gap=next.l[y]+next.x0-prev.rt[y];
          if(gap<3.75)assert.fail(cut+' '+c+b+' gap '+gap);
        }
        pairs++;
      }
    }
    const a=face.row('HAUS AUGUST');
    assert.equal(a.run.filter(g=>g.link).length,cut==='arch'?2:0);
    assert(!face.row('A U').run[1].link);
    assert(!face.row('AU',{separate:true}).run[1].link);
    const visible=(pair,opts={})=>{
      const [a,b]=face.row(pair,opts).run;
      return b.x0+b.x-a.u;
    };
    assert(visible('HH')>visible('LT'));
    assert(visible('H H')>visible('HH'));
    assert(visible('HH',{space:8})>visible('HH'));
    assert.deepEqual(face.plan(['HAUS','AUGUST']),[['HAUS AUGUST'],['HAUS','AUGUST']]);
    for(const label of ['La Maison du Pain','North & West','Büro Auen','Café du Vin','Fête de la Musique','Mein Weg ins Kino','U.S.A.','A.U.A.','M','Süd-Ost','Studio 79']){
      const {words}=tools.text(label);
      for(const lines of face.plan(words)) {
        assert.equal(lines.join(' '),words.join(' '));
        assert(lines.length<=3&&!lines.some(s=>s==='&'));
        const box=face.art(lines).viewBox.split(' ').map(Number);
        assert(box.every(Number.isFinite)&&box[2]>0&&box[3]>0);
      }
    }
  }
  console.log('ok -',pairs,'pairs at minimum tracking, contour spacing, joins and line breaks');
}

function mixed(){
  const stamp=maker.face('stamp');
  assert.deepEqual(tools.text('Bu\u0308ro Größe','stamp').words,['Büro','Größe']);
  assert.deepEqual(tools.text('Ärger & Öl','block').words,['ÄRGER','&','ÖL']);
  assert.notEqual(stamp.glyph('I').d,stamp.glyph('l').d);
  assert(stamp.glyph('ä').y>stamp.glyph('Ä').y);
  assert.equal(stamp.glyph('í').d,stamp.glyph('ı').d);
  assert.deepEqual(stamp.plan(['Ghost','Print']),[['Ghost Print'],['Ghost','Print']]);
  for(const name of ['Ghost Print','Kaffee & Öl','KÖLN ẞ','Ísis & Íris','loďka','déšť','œil','ångström','Pâtisserie','Büro Größe','Jörg','Aÿ','Gjøa']){
    const {words}=tools.text(name,'stamp');
    const plain=tools.design({name,cut:'stamp',layout:'line'});
    const svg=plain.files['wide.svg'];
    assert.equal(words.join(' '),name);
    assert(svg.includes(stamp.art([name]).body));
    assert(!svg.includes(stamp.art([name.toUpperCase().replaceAll('ẞ','SS')]).body));
    const curved=tools.design({name,cut:'stamp',profile:'144,72,83,137',space:-3});
    assert.doesNotMatch(curved.files['sign.html'],/NaN|undefined|Infinity/);
  }
  console.log('ok - mixed-case letters, dotless i, accents and descenders');
}

function profiles(){
  const p=signProfile();
  const examples=[[72,144],[144,72],[72,72],[132,72,144,72],[144,144],[76,117,131,117,76]];
  const cases=["-?","&'","ØÎ","ÅÜ","T:","CA","ÉE","TÅ","4T","1!","94","ÎÃ","AW","B3","F/","WA","DX","C+"];
  for(const heights of examples){
    const curve=p.shape(heights);
    for(let i=0;i<heights.length-1;i++){
      const lo=Math.min(heights[i],heights[i+1]),hi=Math.max(heights[i],heights[i+1]);
      for(let j=0;j<=96;j++){
        const h=curve(i+j/96);
        assert(h>=lo-1e-8&&h<=hi+1e-8,'height between adjacent knots');
      }
    }
    for(const cut of tools.cuts){
      const f=maker.face(cut);
      const opts={profile:heights,space:-3,layout:'stack',separate:true};
      for(const pair of cases){
        const {run,contents,top,width}=f.row(pair,opts);
        assert.doesNotMatch(contents,/NaN|undefined|Infinity/);
        assert(top>=-90&&width>0);
        const [a,b]=run;
        for(let i=0;i<b.l.length;i++)assert(b.x0+b.l[i]-a.rt[i]>4.6,pair+' gap in '+cut);
      }
      const art=f.art(['HALB','ACHT'],{...opts,upright:true});
      const plain=f.art(['HALB','ACHT'],{upright:true,space:-3});
      assert.notEqual(art.rows[0].contents,plain.rows[0].contents);
      assert.equal(art.rows[1].contents,plain.rows[1].contents);
      assert(!art.body.includes('matrix(1 0 -'),'standing upright');
      const labels=['HAUS','AUGUST'];
      const a=f.art(labels,{profile:heights});
      const svg=tools.design({name:labels.join(' '),layout:'1',cut,profile:heights.join(',')}).files['wide.svg'];
      assert(svg.includes(a.body));
      assert.equal(a.rows[0].run[2].link,cut==='arch');
      const plainLogo=tools.design({name:'HAUS',cut});
      assert.deepEqual(plainLogo,tools.design({name:'HAUS',cut,profile:'100,100'}));
    }
  }
  console.log('ok - curved lettering, accents, baseline, spacing and upright capitals');
}

function inputs(){
  const design=(name,opts)=>tools.design({name,cut:'arch',...opts});
  for(const name of [undefined,42,'','&','...','1\n','\u0085A','A\u200b','\ud800','A</script>','A\tB','&amp;','✺','A'.repeat(25),'ß'.repeat(13),'A B C D E F','Ａ','😀','Бюро','한글'])
    assert.throws(()=>design(name),String(name));
  for(const opts of [{cut:null},{cut:'toString'},{cut:'../x'},{cut:['block']},{space:NaN},{space:2.4},{space:-4},{space:13},
    {align:'justify'},{layout:2},{layout:'left'},{layout:'1,1'},{layout:'3'},{motion:1},{separate:1},{ink:'red'},{paper:'#ccc'},{ink:'fff000;()'}])
    assert.throws(()=>design('Long live music',opts));
  assert.throws(()=>design('A & B',{layout:'1,2'}));
  for(const profile of [null,72,[100,80],'','72','100,','100, 100','072,145','100,71','72.2,90','100,<svg>','99,'.repeat(9)+'90'])
    assert.throws(()=>design('Museum',{profile}));
  assert.throws(()=>design('Museum',{upright:'yes'}));
  const result=design('  Cafe\u0301   &  Öl ',{layout:'1',motion:true,ink:'Aa4433',paper:'fffAAA'});
  assert.equal(result.ink,'#aa4433');
  assert.equal(result.paper,'#fffaaa');
  assert.equal(result.wide,2);
  assert.equal(result.narrow,2);
  assert(!result.files['narrow.svg']);
  assert.match(result.files['sign.html'],/>Café &amp; Öl</);
  assert.match(result.files['wide.svg'],/<title>Café &amp; Öl<\/title>/);
  assert.doesNotMatch(result.files['sign.js'],/Café|fetch\(|new Function|eval\(/);
  assert.equal(tools.text('Weiß ẞ').words.join(' '),'WEISS SS');
  assert.equal(tools.text('O’Brien').words.join(' '),"O'BRIEN");
  const rows=design('Die Nacht am See',{layout:'1,3'});
  assert.equal(rows.wide,3);
  assert.equal(rows.narrow,3);
  assert.equal(design('The Little Museum',{layout:'line'}).narrow,1);
  assert.equal(design('Der Hof',{layout:'stack'}).wide,2);
  for(const cut of tools.cuts){
    const opts={cut};
    const out=design('Büro Auen',opts);
    assert(out.ratio>=4.5);
    assert.match(out.files['sign.css'],/forced-colors/);
    assert.doesNotMatch(Object.values(out.files).join(''),/NaN|undefined|<script|@import|<image|href=|onload=/);
    assert.deepEqual(out,design('Büro Auen',opts));
  }
}

async function outputs(root){
  const run=async(args,success=true)=>{
    const out=await runCheck([cli,...args],root,12000);
    assert.equal(out.status,success?0:1,out.stderr||String(out.error));
    return out.stdout;
  };
  assert.match(await run(['--help']),/--cut/);
  for(const args of [[],['Too','many'],['A','--name'],['C','--space=1.5'],['Alpha','--cut','../x'],['A','--align','middle'],['A<svg>'],['Test','--layout','2'],['Test','--profile','78,145']])
    await run(args,false);
  assert.deepEqual(fs.readdirSync(root),[]);
  const flags=['Haus August','--motion','--space=-2','--json'];
  const a=JSON.parse(await run(flags));
  assert(a.files.includes('index.html'));
  assert.equal(a.folder,'.taste-skill/sign/compare');
  assert.deepEqual(new Set(a.choices.map(g=>g.cut)),new Set(tools.cuts));
  const read=(out,path)=>fs.readFileSync(join(root,out.folder,path),'utf8');
  for(const choice of a.choices){
    const kit=tools.design({name:'Haus August',cut:choice.cut,space:-2,motion:true});
    for(const [key,value]of Object.entries(kit.files)){
      assert.equal(read(a,/\.(?:css|js)$/.test(key)?key:choice.cut+'/'+key),value);
    }
  }
  const b=JSON.parse(await run(flags));
  assert.equal(b.folder,a.folder+'-2');
  for(const file of a.files)assert.equal(read(a,file),read(b,file));
  const c=JSON.parse(await run(['Höhe 4','--cut','block','--json']));
  assert.equal(c.folder,'.taste-skill/sign/block');
  assert.equal(c.choices.length,1);
  assert(!c.files.includes('sign.js'));
  assert(c.files.includes('sign.html'));
  const opts={name:'Halb Acht',cut:'block',layout:'stack',profile:'76,117,131,117,76',upright:true};
  const d=JSON.parse(await run([opts.name,'--cut','block','--upright','--layout','stack','--profile',opts.profile,'--json']));
  assert.equal(read(d,'sign.html'),tools.design(opts).files['sign.html']);
  console.log('ok - invalid inputs write nothing, deterministic files and fresh directories');
  return join(root,a.folder);
}

async function browser(folder){
  const name='Büro & Größe';
  const signs=tools.cuts.map(cut=>tools.design({name,cut,motion:true}));
  const html='<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'+
    '<link rel="stylesheet" href="sign.css"><script defer src="sign.js"></script>'+
    '<style>body{margin:0}h1{margin:0 auto;width:90%;font:600 2rem/1.1 system-ui}svg{max-height:180px}</style>'+
    signs.map(g=>'<h1>'+g.files['sign.html']+'</h1>').join('');
  const file=join(folder,'fixture.html');
  fs.writeFileSync(file,html);
  await pictureLab(async({call,evaluate})=>{
    const pointer=(x,y)=>call('Input.dispatchMouseEvent',{type:'mouseMoved',x,y,buttons:0});
    const media=(reduce='no-preference',forced='none')=>call('Emulation.setEmulatedMedia',{features:[
      {name:'prefers-reduced-motion',value:reduce},{name:'forced-colors',value:forced}
    ]});
    const size=width=>call('Emulation.setDeviceMetricsOverride',{width,height:820,mobile:width<600,deviceScaleFactor:1});
    const frame=()=>evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))));
    const measure=()=>evaluate(()=>[...document.querySelectorAll('h1')].map(h=>{
      const visible=[...h.querySelectorAll('svg')].filter(s=>s.clientWidth&&s.clientHeight);
      const b=visible[0]?.getBoundingClientRect();
      return {
        label:h.querySelector('.ts-sign-name').getBoundingClientRect().width>1,
        count:visible.length,which:visible[0]?.getAttribute('class'),
        paths:[...h.querySelectorAll('path')].map(n=>n.getAttribute('d')).join(' '),
        x:b&&b.left+b.width*.28,y:b&&b.top+b.height*.48
      };
    }));
    async function check(which){
      await frame();
      assert(await evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      const ax=await call('Accessibility.getFullAXTree');
      assert.deepEqual(ax.nodes.filter(v=>v.role.value==='heading').map(v=>v.name.value),signs.map(()=>name));
      const labels=await measure();
      assert.equal(labels.length,tools.cuts.length);
      for(const row of labels){
        assert.equal(row.count,which?1:0);
        assert.equal(row.label,!which);
        if(which)assert.equal(row.which,'ts-sign-'+which);
      }
    }
    await call('Page.enable');
    await size(1080);
    await media();
    await call('Page.navigate',{url:pathToFileURL(file).href});
    for(let i=0;i<80;i++){
      if(await evaluate(()=>document.readyState==='complete'&&!!document.querySelector('h1')))break;
      await pause(40);
    }
    for(const width of [1440,390,320,768,412,920]){
      await size(width);
      await check(width<550?'narrow':'wide');
    }
    const before=await measure();
    for(const [i,{x,y,paths}]of before.entries()){
      await pointer(x,y);
      let moving=false;
      for(let j=0;j<20&&!moving;j++){
        await pause(25);
        const live=(await measure())[i];
        assert.equal(live.x,x);
        assert.equal(live.y,y);
        moving=live.paths!==paths;
      }
      assert(moving,'visible pressure on '+signs[i].cut);
      await pointer(1,1);
    }
    await media('reduce');
    await frame();
    assert.deepEqual(await measure(),before);
    await pointer(before[0].x,before[0].y);
    await pause(120);
    assert.deepEqual(await measure(),before);
    await media('no-preference','active');
    await check(null);
    await media();
    await pointer(1,1);
    await size(110);
    await check(null);
    await size(850);
    await check('wide');
    await evaluate(()=>{document.querySelector('link').disabled=true});
    await check(null);
  });
  console.log('ok - one accessible name, wide and narrow art, optional pressure, motion and color preferences, fallback without CSS');
}

const root=fs.mkdtempSync(join(process.env.TASTE_SKILL_TMP||tmpdir(),'taste-sign-'));
try{
  glyphs();
  mixed();
  profiles();
  inputs();
  const folder=await outputs(root);
  if(!process.argv.includes('--no-browser'))await browser(folder);
}finally{
  fs.rmSync(root,{recursive:true,force:true});
}
