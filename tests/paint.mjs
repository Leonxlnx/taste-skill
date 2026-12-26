// node tests/paint.mjs [--no-browser]. Original, locally generated input only.
import { inlineProgram } from './lib/inline-program.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { Script } from 'node:vm';
import fs from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runCheck } from './run-check.mjs';
import { picture, sentinel } from './fixture-picture.mjs';
import { startChrome, openTab } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { paintTools } from '../skills/taste-skill/scripts/lib/paint-engine.mjs';
import { paintBoard } from '../skills/taste-skill/scripts/lib/paint-board.mjs';
import { roles } from '../skills/taste-skill/scripts/lib/paint-roles.mjs';
import { colorCSS } from '../skills/taste-skill/scripts/lib/paint-css.mjs';
import { pages, pairs } from './page-grounds.mjs';
import { style } from '../skills/taste-skill/scripts/style.mjs';

const { collect, palette, display, lab, hex, decode, contrast } = paintTools();
const modes=Object.keys(roles);
const folder=resolve(process.env.TASTE_SKILL_TMP||tmpdir());
const root=fs.mkdtempSync(join(folder,'taste-paint-'));
const read=(...parts)=>fs.readFileSync(join(root,...parts),'utf8');
const malicious='</script><img src=x onerror=alert(1)>';
const cli=async(name,args,status=0)=>{
  const path=fileURLToPath(new URL('../skills/taste-skill/scripts/'+name+'.mjs',import.meta.url));
  const result=await runCheck([path,...args],root,60000);
  assert.equal(result.status,status,[name,...args,result.error,result.stderr].join(' '));
  return result.stdout+result.stderr;
};
function safe(html){
  assert(!html.includes(malicious)&&!html.includes(sentinel)&&!html.includes(root));
  assert.equal(html.split('</script>').length,2);
  const source=inlineProgram(html);
  new Script(source);
  const hash=createHash('sha256').update(source).digest('base64');
  assert(html.includes("default-src 'none'; script-src 'sha256-"+hash+"'"));
  assert(html.includes("form-action 'none'"));
  assert(!html.includes('innerHTML'));
}

function physical(){
  assert.equal(contrast('#ffffff','#000000'),21);
  assert.equal(contrast('#eeeeee','#eeeeee'),1);
  assert(Math.abs(contrast('#ffffff','#777777')-4.4781)<.0001);
  assert.throws(()=>decode('#FFFFFF; color:red'));
  assert.throws(()=>colorCSS({},'.ts-inject'));
  assert.throws(()=>palette([],'wash'));
  assert.throws(()=>collect([],2,2));
  assert.throws(()=>collect([110,50,5,0],1,1));
  assert.deepEqual(collect([15,20,45,255,90,90,0,20],2,1).map(s=>s.color),['#0f142d']);
  const target=new Uint8ClampedArray(100*100*4);
  for(let y=0;y<100;y++)for(let x=0;x<100;x++){
    const c=x<12&&y<12 ? [239,15,12] : x%4===0 ? [43,117,149] : [231,211,198];
    target.set([...c,255],4*(100*y+x));
  }
  const points=collect(target,100,100);
  assert.equal(points.length,3);
  assert(points[2].reach<.1&&points[1].reach>.95);
  assert.equal(palette(points,'field').source,'#2b7595');
  assert.equal(palette(points,'edge').source,'#e7d3c6');
  assert.equal(palette(points,'edge','#007788').colors.paper,'#007788');
  assert.equal(palette(points,'field','#00ffff').source,'#00ffff');
  assert.throws(()=>palette(points,'wash','red'));
  assert.throws(()=>palette(points,'__proto__'));
  assert.throws(()=>colorCSS(palette(points,'edge').colors,':root{margin:0}'));
  for(const s of points){
    const i=4*(100*Math.floor(s.y*100)+Math.floor(s.x*100));
    assert.equal(hex([...target.slice(i,i+3)]),s.color);
  }
  for(let i=0;i<384;i++){
    const gray=i<256;
    const c=gray?[i,i,i]:[i*173%256,i*137%256,i*27%256];
    assert.equal(display(lab(c)),hex(c));
    for(const mode of modes){
      const samples=[{color:hex(c),share:1,edge:1,reach:1}];
      const result=palette(samples,mode);
      const {paper,ink,mark,next,other}=result.colors;
      if(gray)for(const value of Object.values(result.colors))assert.equal(new Set(decode(value)).size,1);
      const expected=[contrast(paper,ink),contrast(paper,mark),contrast(next,other)];
      result.ratios.forEach((v,i)=>assert(v>=4.5&&v<=expected[i]&&expected[i]-v<.01001));
      if(mode==='reverse')assert(ink===next&&paper===other);
      assert.match(colorCSS(result.colors),/--next-ink:/);
    }
  }
  safe(paintBoard({samples:points,title:malicious,mode:'reverse',src:'data:image/webp;base64,'}));
  const facts='Print exhibition',from='feature,salon,foldout,sampler,threshold';
  for(let seed=0;seed<64;seed++){
    const options={seed,media:'work',pool:5,from,count:5,type:true};
    const {picks}=style('portfolio',facts,options);
    assert.equal(new Set(picks.map(p=>p.paint)).size,5,'palette seed '+seed);
    assert.equal(new Set(picks.map(p=>p.lead)).size,5,'picture seed '+seed);
    for(const p of picks){
      const replay=style('portfolio',facts,{...options,seed:p.seed,from:p.id,count:1}).picks[0];
      assert.deepEqual(replay,p);
    }
  }
  assert(!style('dashboard','Traffic sources',{media:'ui',from:'folio',seed:1}).picks[0].paint);
  console.log('ok - spatial samples, 2,304 solid palettes, neutral pictures, replay, CSS and offline editor');
}

async function interact(html,initialCSS) {
  const browser = startChrome({ args: ['--disable-gpu', '--disable-extensions', '--disable-background-networking'] });
  try {
    await browser.ready;
    const tab = await openTab(browser);
    const errors = [];
    browser.on(({ method, params }) => {
      if (method === 'Runtime.exceptionThrown') errors.push(params.exceptionDetails.text);
      if (method === 'Network.requestWillBeSent' && /^https?:/.test(params.request.url)) errors.push('remote request');
    });
    await tab.call('Runtime.enable');
    await tab.call('Network.enable');
    await tab.call('Network.emulateNetworkConditions', {
      offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0
    });
    const resize = width => tab.call('Emulation.setDeviceMetricsOverride', {
      width, height: 900, deviceScaleFactor: 1, mobile: width < 600
    });
    await resize(1280);
    const { frameTree } = await tab.call('Page.getFrameTree');
    await tab.call('Page.setDocumentContent', { frameId: frameTree.frame.id, html });
    const render=async(wide)=>{
      for(const width of [1440,1120,881,879,602,578,425,390,350,320]){
        await resize(width);
        const problems=await tab.evaluate(async expected=>{
          const el=id=>document.getElementById(id);
          const frame=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
          await frame();
          const stage=el('stage');
          const issues=[];
          if(stage.classList.contains('wide')!==expected)issues.push('aspect');
          for(const name of ['Night prints','W'.repeat(52),'海と空から見る東京','Picture by the shore']){
            el('title').value=name;
            el('title').dispatchEvent(new Event('input'));
            await frame();
            const r=e=>e.getBoundingClientRect();
            const a=r(el('title-area')),b=r(el('art')),c=r(stage),next=r(document.querySelector('.after'));
            const seam=c.top+c.height*parseFloat(getComputedStyle(stage).getPropertyValue('--seam'))/100;
            const overlap=Math.min(a.right,b.right)>Math.max(a.left,b.left)+.5&&
              Math.min(a.bottom,b.bottom)>Math.max(a.top,b.top)+.5;
            if(document.documentElement.scrollWidth>innerWidth||el('heading').scrollWidth>el('heading').clientWidth+1)
              issues.push('overflow '+name);
            if(overlap||a.top<c.top-1||a.bottom>seam+1||next.top<seam-1||next.bottom>c.bottom+1)
              issues.push('bounds '+name+' '+[a.top,a.bottom,seam,next.top,next.bottom,c.bottom]);
          }
          return issues;
        },wide);
        assert.deepEqual(problems,[],'width '+width+' '+JSON.stringify(problems));
      }
    };
    const response=await tab.evaluate(async()=>{
      const el=id=>document.getElementById(id);
      for(let i=0;i<100&&el('art').disabled;i++)await new Promise(r=>setTimeout(r,20));
      const initial=el('code').value,subject=el('heading').textContent;
      const modes=[...el('roles').querySelectorAll('input')].map(button=>{
        button.click();
        return el('code').value;
      });
      el('samples').lastElementChild.click();
      const last=el('samples').lastElementChild.title===el('source').textContent;
      const art=el('art'),box=art.getBoundingClientRect();
      art.focus();
      const point=()=>[el('pin').style.left,el('pin').style.top].join(',');
      art.dispatchEvent(new MouseEvent('click',{detail:1,clientX:box.x+.31*box.width,clientY:box.y+.4*box.height}));
      const old=point();
      art.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight'}));
      const moved=old!==point()&&!el('auto').disabled;
      const download=decodeURIComponent(el('save').getAttribute('href').split(',')[1])===el('code').value;
      el('auto').click();
      const reset=el('auto').disabled;
      el('reset').click();
      return {initial,subject,modes,last,moved,reset,download,restored:el('code').value===initial};
    });
    assert.equal(response.initial,initialCSS);
    assert.equal(response.subject,malicious);
    assert(new Set(response.modes).size>=5);
    assert(response.last&&response.moved&&response.reset&&response.download&&response.restored);
    const probe=async()=>{
      const point=await tab.evaluate(()=>{
        const pick=document.querySelector('#samples [aria-pressed=false]');
        pick.scrollIntoView({block:'center'});
        const r=pick.getBoundingClientRect();
        return {x:r.x+r.width/2,y:r.y+r.height/2};
      });
      await tab.call('Input.dispatchMouseEvent',{type:'mouseMoved',...point});
      return tab.evaluate(()=>{
        const selected=document.querySelector('#samples [aria-pressed=true]');
        const over=document.querySelector('#samples [aria-pressed=false]:hover');
        const ring=b=>getComputedStyle(b,'::after').borderTopStyle;
        return [ring(selected),over?ring(over):'none',over&&getComputedStyle(over,'::before').content!=='none',
          matchMedia('(hover:hover) and (pointer:fine)').matches];
      });
    };
    const [active,hovered,marked,fine]=await probe();
    assert.deepEqual([active,hovered],['solid','none']);
    if(fine)assert.equal(marked,true);
    await tab.call('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:2});
    const touch=await probe();
    assert.deepEqual(touch.slice(0,2),['solid','none']);
    assert(!touch[2]);
    await tab.call('Emulation.setTouchEmulationEnabled',{enabled:false});
    await render(true);
    const changed=await tab.evaluate(async contents=>{
      const el=id=>document.getElementById(id);
      async function drop(data,name){
        const dt=new DataTransfer();
        dt.items.add(new File([data],name,{type:'image/png'}));
        document.dispatchEvent(new DragEvent('drop',{dataTransfer:dt,cancelable:true}));
        for(let i=0;i<100;i++){
          await new Promise(r=>setTimeout(r,20));
          if(!el('notice').textContent.startsWith('Reading')&&!el('art').disabled)break;
        }
      }
      const initial=el('photo').src;
      await drop('<svg/>','photo.png');
      const refused=el('notice').textContent.includes('JPEG')&&el('photo').src===initial;
      await drop(new Uint8Array(Array.from(atob(contents),c=>c.charCodeAt(0))),'new.png');
      return refused&&initial!==el('photo').src;
    },picture(210,330).toString('base64'));
    assert(changed);
    await render(false);
    await pairs(tab);
    assert.deepEqual(errors,[]);
  } finally { await browser.close(); }
}

try{
  physical();
  const a='private-a.png',b='private-b.png';
  const original=picture(520,312);
  fs.writeFileSync(join(root,a),original);
  fs.writeFileSync(join(root,b),picture(110,290));
  for(const flags of [['--name','../x'],['--title',' '],['--title','a\nb'],['--mode','constructor']])
    await cli('paint',[a,...flags],1);
  const draw=['portfolio','Photo archive','--media','photo','--seed','113','--from','salon','--start'];
  for(const args of [[...draw,'--pool','0'],[...draw,'--image',a],[...draw.slice(0,-1)]])
    await cli('style',[...args,'--image',a],1);
  const review=['dashboard','Review prints','--media','work','--start','--from','folio'];
  assert.match(await cli('style',[...review,'--image',a],1),/dashboards keep --media.*Skip --image and --pool/);
  assert(!fs.existsSync(join(root,'.taste-skill')));
  await pages(cli,read);
  if(!process.argv.includes('--no-browser')){
    const report=JSON.parse(await cli('paint',[a,'--title',malicious,'--json']));
    const out=report.folder;
    assert.equal(out,'.taste-skill/paint/study');
    const css=read(out,'palette.css');
    assert.equal(css,colorCSS(report.colors));
    const html=read(out,'index.html');
    safe(html);
    assert(!html.includes(a));
    assert.deepEqual(JSON.parse(read(out,'colors.json')),report);
    await interact(html,css);
    const rerun=JSON.parse(await cli('paint',[b,'--json']));
    assert.equal(rerun.folder,out+'-2');
    assert.equal(read(out,'index.html'),html);
    const {picks}=JSON.parse(await cli('style',[...draw,'--image',a,'--image',b,'--json']));
    const [item]=picks;
    assert([1,2].includes(item.lead));
    const expected=palette((item.lead===1?report:rerun).samples,item.paint);
    assert.deepEqual(item.palette,expected);
    const [page]=JSON.parse(await cli('style',[...draw,'--image',a,'--story','--json'])).picks;
    const body=read(page.story.folder,'body.css');
    assert(page.story.ground&&!page.story.ground.includes('--ts-dye'));
    const {paper,ink,next,other}=page.palette.colors;
    for(const c of [paper,ink,next,other])assert(body.includes(c));
    for(const text of [body,read(page.story.folder,'sequence.txt'),read(page.story.folder,'index.html')])
      for(const avoid of [root,sentinel,a,b,'data:image/png;base64,'])assert(!text.includes(avoid),avoid);
    const opening=read(item.start.folder,'opening.css');
    for(const c of Object.values(expected.colors))assert(opening.includes(c));
    for(const text of [JSON.stringify(item),opening,read(item.start.folder,'opening.html')])
      for(const avoid of [root,sentinel,a,b,'data:image/'])assert(!text.includes(avoid));
    assert.deepEqual(fs.readFileSync(join(root,a)),original);
    console.log('ok - picked color, keyboard, reset, real CSS, image replacement, 20 viewport checks, private starts');
  }
} finally {
  if(dirname(root)===folder)fs.rmSync(root,{recursive:true,force:true,maxRetries:3});
}
