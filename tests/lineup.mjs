// node tests/lineup.mjs [--no-browser]
import { inlineProgram } from './lib/inline-program.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as pause } from 'node:timers/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Script } from 'node:vm';
import { CPU_GL, openTab, startChrome } from '../skills/taste-skill/scripts/lib/browser.mjs';

const tool = fileURLToPath(new URL('../tools/lineup.mjs', import.meta.url));
const root = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'taste-lineup-'));
const out = path.join(root, '.taste-skill/lineup.html');
const run = (args, status = 0) => {
  const r = spawnSync(process.execPath, [tool, ...args], { cwd: root, windowsHide: true, encoding: 'utf8', timeout: ['--screens','--pages'].includes(args[0])?80000:10000 });
  assert.equal(r.status, status, r.stderr);
  return r.stdout + r.stderr;
};
const sentinel = '</script><img src="private-input" onerror="badIdea()">';
const save = (file, views) => fs.writeFileSync(path.join(root, file), JSON.stringify({
  format: 'taste-look/1', views, private: sentinel
}));
const shape = {
  heading: [3, 5, 64, 12], media: [12, 24, 80, 60], action: [3, 86, 20, 6],
  menu: [[4, 1, 8, 3], [68, 1, 12, 3], [84, 1, 12, 3]],
  type: [136, 520, 92, -43], fill: [173, 53, 38],
  tones: Array(24).fill(17), untrusted: sentinel, question: sentinel, accent: 2
};
const view = (width, height, shape) => ({ width, height, shape, image: sentinel });
const sample = [view(1440, 900, shape), view(390, 844, { ...shape, tones: undefined })];

// Optional screenshot comparison. Generate two different text surrounds for
// the same moved picture, and a third picture with its pattern reversed.
async function screenshots() {
  const b=startChrome({base:root,args:['--disable-gpu','--disable-background-networking']});
  try {
    await b.ready;
    const tab=await openTab(b);
    const files=[];
    const input=[['a',true,1],['b',false,1],['c',false,-1],['d',true,0],['e',false,0]];
    const geometry=(left)=>left?[4,13,35,72]:[59,13,35,72];
    for(const [letter,left,pattern] of input){
      const folder=path.join(root,letter),file=letter+'/report.json';
      fs.mkdirSync(folder);
      files.push(file);
      const media=geometry(left),image='desktop.jpg';
      const box=view(1440,900,{heading:left?[57,26,34,21]:[6,26,34,21],media});
      save(file,[{...box,image}]);
      const data=await tab.evaluate(({media,pattern,left})=>{
        const el=document.createElement('canvas');
        el.width=1440;el.height=900;
        const c=el.getContext('2d');
        c.fillStyle=left?'#941318':'#0090ac';
        c.fillRect(0,0,1440,900);
        const [x,y,w,h]=media.map((n,i)=>n*(i%2?9:14.4));
        for(let i=0;i<6;i++) {
          c.fillStyle=pattern===0?'#aaa':(i%2===0)===(pattern===1)?'#eeac23':'#202943';
          c.fillRect(Math.floor(x),Math.floor(y+h*i/6),Math.ceil(w)+1,Math.ceil(h/6)+1);
        }
        return el.toDataURL('image/jpeg',.9).split(',')[1];
      },{left,media,pattern});
      fs.writeFileSync(path.join(folder,image),Buffer.from(data,'base64'));
    }
    const summary=run(['--screens',...files]);
    assert.match(summary,/REVIEW A and B .*main pictures/);
    const html=fs.readFileSync(out,'utf8');
    assert(!html.includes(root)&&!html.includes(sentinel)&&!html.includes('desktop.jpg'));
    const data=JSON.parse(html.match(/id="measurements">(.+)<\/script>/)[1]);
    assert.deepEqual(data.pairs.filter(p=>p.reason?.includes('main pictures')).map(p=>[p.i,p.j]),[[0,1]]);
    assert(data.reports.flat().every(v=>v.shot&&!v.pixels));
    await tab.call('Page.navigate',{url:pathToFileURL(out).href});
    const until=Date.now()+6000;
    while(!(await tab.evaluate(()=>document.querySelectorAll('#grid img').length===5&&[...document.images].every(img=>img.naturalWidth)))){
      if(Date.now()>until)assert.fail('Screenshots missing');
      await pause(40);
    }
    for (const width of [1440,960,390,320]) {
      await tab.call('Emulation.setDeviceMetricsOverride',{width,height:840,deviceScaleFactor:1,mobile:width<600});
      assert(await tab.evaluate(()=>{
        const imgs=[...document.querySelectorAll('#duo img')];
        return document.documentElement.scrollWidth<=innerWidth && imgs.length===2 && imgs.every(img=>{
          const r=img.getBoundingClientRect();return r.width>235&&r.height>145&&r.right<=innerWidth+1&&r.left>=0;
        });
      }),'two visible screenshots, '+width);
    }
    await tab.evaluate(()=>document.querySelector('#duo button').click());
    const pixels=()=>tab.evaluate(()=>{
      const view=document.querySelector('#drawing'),ctx=view.getContext('2d');
      return [...ctx.getImageData(80,30,1,1).data];
    });
    while(!(await pixels())[3]) {
      if(Date.now()>until)assert.fail('No wipe preview');
      await pause(35);
    }
    assert((await pixels())[0]>120);
    await tab.evaluate(()=>document.querySelector('#showB').click());
    assert((await pixels())[2]>140);
    assert(await tab.evaluate(()=>{
      const click=q=>document.querySelector(q).click();
      click('#both');
      const ctx=document.querySelector('#drawing').getContext('2d');
      if(ctx.getImageData(10,30,1,1).data[0]<120||ctx.getImageData(1420,30,1,1).data[2]<140)return false;
      click('#boxes');
      if(!document.querySelector('#grid canvas')||!document.querySelector('#duo').hidden)return false;
      click('#side');
      click('#grid button:nth-child(3)');
      return document.querySelector('#duo button:last-child').textContent==='Inspect C';
    }));
    console.log('ok - local previews, moved pictures, quiet fields, pair view, wipe and geometry mode');
    await longPages(tab);
  } finally { await b.close(); }
}

async function longPages(tab){
  const files=[];
  const make=(i,frames=[0,500,1000,1500],page='page.jpg')=>{
    const report={format:'taste-look/1',private:sentinel,page,views:[{
      width:800,height:500,image:'800x500.jpg',frames,shape:{strokes:true,private:sentinel}
    }]};
    fs.writeFileSync(path.join(root,files[i]),JSON.stringify(report));
  };
  for(let i=0;i<5;i++){
    const folder=path.join(root,'long'+i);
    fs.mkdirSync(folder);
    files.push('long'+i+'/report.json');
    make(i);
    const {lead,body}=await tab.evaluate(i=>{
      const c=document.createElement('canvas'),g=c.getContext('2d');
      c.width=800;c.height=500;
      g.fillStyle=['#ffdccc','#ffefff','#232933','#bdbdbd','#353535'][i];
      g.fillRect(0,0,800,500);
      if(i<3){
        const art=g.createImageData(500,240);
        for(let y=0;y<240;y++)for(let x=0;x<500;x++){
          const color=128+111*Math.sin(1.40*x+(i%2?.62:-.89)*y);
          art.data.set([color,color,color,255],(y*500+x)*4);
        }
        g.putImageData(art,15+i*110,100);
      }
      const jpeg=()=>c.toDataURL('image/jpeg',.92).split(',')[1];
      const lead=jpeg();
      c.width=532;c.height=1329;
      g.fillStyle=['white','black','#9faf11','#bcbcbc','#dddddd'][i];
      g.fillRect(0,0,532,1329);
      g.fillStyle='#eee';
      g.fillRect(8,354,516,967);
      if(i===2){g.translate(532,0);g.scale(-1,1)}
      if(i<3){
        g.fillStyle='#244';
        g.fillRect(8,400,236,340);
        g.fillRect(110,827,410,80);
        g.fillRect(346,950,178,320);
      }
      return {lead,body:jpeg()};
    },i);
    fs.writeFileSync(path.join(folder,'800x500.jpg'),Buffer.from(lead,'base64'));
    fs.writeFileSync(path.join(folder,'page.jpg'),Buffer.from(body,'base64'));
  }
  const args=['--pages',...files];
  assert(!run(files).includes('Fine diagonal'),'ignore patterns declared in the report');
  const msg=run(args);
  assert.match(msg,/REPEATED 800×500 A, B, C +Fine diagonal/);
  assert.match(msg,/A and B .*areas of light and dark match/);
  assert.match(msg,/A and C .*mirror each other/);
  const html=fs.readFileSync(out,'utf8');
  assert(!html.includes(sentinel)&&!html.includes('800x500.jpg')&&!html.includes(root));
  const result=JSON.parse(html.match(/id="measurements">(.+)<\/script>/)[1]);
  assert.deepEqual(result.pairs.filter(p=>p.reason?.includes('Below the opening')).map(p=>[p.i,p.j]).sort(),[[0,1],[0,2],[1,2]]);
  assert(result.reports.flat().every(v=>v.page.w===516&&v.page.h===1290&&v.page.v===323&&!v.frames&&!v.page.features));
  await tab.call('Page.navigate',{url:pathToFileURL(out).href+'?long'});
  const until=Date.now()+7000;
  while(!await tab.evaluate(()=>document.querySelector('#sliceA')?.naturalWidth===516)){
    if(Date.now()>until)assert.fail('Long page missing');
    await pause(40);
  }
  assert(await tab.evaluate(()=>{
    const el=q=>document.querySelector(q),click=q=>el(q).click();
    const move=()=>el('#sliceA').style.transform;
    if(el('#chapters').hidden||document.documentElement.scrollWidth>innerWidth)return false;
    const first=move();
    click('[data-part="end"]');
    if(first===move()||move()!==el('#sliceB').style.transform||el('#progress').textContent!=='100%')return false;
    click('[data-part="all"]');
    if(!el('#position').hidden||move()!=='none')return false;
    click('[data-part="start"]');
    el('#along').value='50';
    el('#along').dispatchEvent(new Event('input'));
    if(el('#position').hidden||move()!==first)return false;
    click('#boxes');
    return el('#chapters').hidden;
  }),'scroll comparison, full page, slider and boxes');
  for(const frames of [[1],[-1],[0,2,1],[0,'999'],[0,null],[0,1e9],Array(101).fill(0)]){
    make(0,frames);
    assert.match(run(args,1),/report under/);
  }
  make(0,undefined,'../page.jpg');
  assert.match(run(args,1),/report under/);
  make(0,[0,400]);
  assert.match(run(args,1),/page.jpg/);
  make(0);
  const page=path.join(root,'long0','page.jpg');
  fs.linkSync(page,page+'.copy');
  assert.match(run(args,1),/page.jpg/);
  fs.unlinkSync(page);
  assert.match(run(args,1),/page.jpg/);
  assert.equal(fs.readFileSync(out,'utf8'),html,'partial strips never replace a good comparison');
  console.log('ok - matching and reflected lower pages, repeated fine artwork, quiet fields, privacy and strip guards');
}

function screenGuards(){
  const rectangle=left=>view(1440,900,{heading:left?[5,20,37,29]:[52,20,38,28],media:left?[48,16,29,69]:[7,10,35,78]});
  const files=['x.json','y.json','z.json'];
  const trio=fn=>{files.forEach((f,i)=>save(f,[fn(i)]));return run(files);};
  for(const [heading,media,spread] of [
    [[3,74,28,20],[33,10,33,81]],
    [[50,61,44,18],[11,20,30,71],[[11,20,30,71],[73,6,18,44]]],
    [[26,22,36,32],[64,0,36,43]],
    [[7,71,30,22],[55,4,36,71]]
  ]) {
    const recheck=trio(i=>i?rectangle(i===2):view(1440,900,{heading,media,spread}));
    assert(!recheck.includes('sides change'),JSON.stringify([heading,media]));
  }
  for(const [x,y,location] of [[5,5,'upper left'],[6,72,'lower left'],[68,77,'lower right'],[4,43,'middle left']]){
    const where=trio(i=>view(1440,900,{heading:[x+i,y,28,13],media:[0,0,100,100]}));
    assert(where.includes('title at the '+location));
  }
  const moving=trio(i=>view(1440,900,{heading:[i===1?64:5,i===2?40:71,28,13],media:[0,0,100,100]}));
  assert(!moving.includes('REPEATED'));
  const result=trio(i=>rectangle(i!==1));
  assert.match(result,/REPEATED 1440×900 A, B, C.*sides change/);
  const old=fs.readFileSync(out,'utf8');
  assert(!old.includes('"shot":'));
  const tryScreens=['--screens',...files];
  for(const image of ['../desktop.jpg','file:///desktop.jpg','phone.jpg','1600x900.jpg','desktop.jpg']){
    save(files[0],[{...rectangle(true),image}]);
    assert.match(run(tryScreens,1),/original Look JPEG/);
  }
  fs.writeFileSync(path.join(root,'desktop.jpg'),'not a picture');
  assert.match(run(tryScreens,1),/original Look JPEG/);
  assert.equal(fs.readFileSync(out,'utf8'),old);
  console.log('ok - mirrored groups, optional pictures, missing, mismatched and unsafe names');
}

async function browserTest() {
  const b = startChrome({ base: root, args: [...CPU_GL, '--disable-background-networking'] });
  try {
    await b.ready;
    const { targetId } = await b.call('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await b.call('Target.attachToTarget', { targetId, flatten: true });
    const call = (method, params) => b.call(method, params, sessionId);
    const get = async expression => {
      const r = await call('Runtime.evaluate', { expression, returnByValue: true });
      assert(!r.exceptionDetails, r.exceptionDetails?.exception?.description);
      return r.result.value;
    };
    await call('Page.navigate', { url: pathToFileURL(out).href });
    const limit = Date.now() + 5000;
    while (!(await get('!!document.querySelector("#grid button")'))) {
      if (Date.now() > limit) assert.fail('Missing comparison');
      await pause(40);
    }
    const test = () => {
      const el = id => document.getElementById(id);
      const click = q => document.querySelector(q).click();
      const p = el('drawing');
      const read = () => Array.from(p.getContext('2d').getImageData(130, 102, 1, 1).data);
      if(el('lettering').hidden)return false;
      click('#lettering summary');
      if(!el('lettering').open||!el('lettering').textContent.includes('-0.043 em')||
         document.querySelector('#lettering b').getAttribute('aria-label')!=='#ad3526')return false;
      click('#showA');
      const blue = read();
      click('#showB');
      const red = read();
      click('#both');
      const both = read();
      if (blue[0] >= red[0] || blue[2] <= red[2] || both[0] >= red[0] || both[2] >= blue[2]) return false;
      click('#format button:nth-child(2)');
      if (p.width !== 390 || p.height !== 844 || !el('light').disabled) return false;
      if (el('menu').disabled || el('recurring').textContent) return false;
      for (const id of ['words', 'target', 'art', 'menu']) el(id).click();
      if (el('blank').hidden) return false;
      click('#art');
      if (!el('blank').hidden) return false;
      click('#grid button:nth-child(3)');
      if (el('b').value !== '2' || p.width !== 1440 || el('pairs').value !== '') return false;
      el('a').value = '2';
      el('a').dispatchEvent(new Event('change'));
      if (el('a').value === el('b').value) return false;
      click('#flip');
      return el('flip').textContent === 'Alternate' && +el('mix').value === 0;
    };
    await call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await pause(90);
    assert(await get('(' + test.toString() + ')()'), 'overlay, viewport, role toggles, reduced motion and third page');
    for (const width of [1440, 1024, 768, 390, 320]) {
      await call('Emulation.setDeviceMetricsOverride', { width, height: 800, deviceScaleFactor: 1, mobile: width < 600 });
      assert(await get('document.documentElement.scrollWidth <= innerWidth && innerWidth === ' + width));
    }
    console.log('ok - drawn overlap, size switch, inputs, reduced motion and narrow screens');
  } finally { await b.close(); }
}

try {
  assert.match(run(['--help']), /report\.json/);
  const two = ['private-a.json', 'private-b.json'];
  const three = [...two, 'private-c.json'];
  for (const file of two) save(file, sample);
  save(three[2], [view(1440, 900, { heading: [sentinel], action: {}, media: [4, 8, 24, 36], menu: [[sentinel]], spread: [sentinel], type:[142, 'hi', 93, -20], fill:[sentinel,2,0] })]);
  assert.match(run(three), /3 comparable pairs[\s\S]*REVIEW A and B/);
  const html = fs.readFileSync(out, 'utf8');
  assert(!html.includes('private-') && !html.includes(root));
  assert(html.includes("default-src 'none'") && !html.includes('<!--measurements-->'));
  const page = JSON.parse(html.match(/id="measurements">(.+)<\/script>/)[1]);
  assert.equal(page.reports.length, 3);
  assert.deepEqual(page.patterns, []);
  assert.deepEqual(page.reports[0][0].shape.menu, shape.menu);
  assert.equal(page.pairs.filter(p => p.inspect).length, 1);
  assert.deepEqual(page.reports[2][0].shape, { heading: null, action: null, media: [4, 8, 24, 36] });
  new Script(inlineProgram(html));
  save('one-size.json', [view(740, 670, {})]);
  save('bad.json', [sample[0], sample[0]]);
  fs.writeFileSync(path.join(root, 'too-big.json'), ' '.repeat(2000001));
  assert.match(run([two[0], 'one-size.json'], 1), /share no viewport/);
  assert.match(run([...two, 'one-size.json'], 1), /No matching viewport for C/);
  for (const name of ['bad.json', 'missing.json', 'too-big.json', '.']) assert.match(run([two[0], name], 1), /report under/);
  assert.match(run(Array(27).fill(two[0]), 1), /2 to 26/);
  assert.equal(fs.readFileSync(out, 'utf8'), html, 'reject incomplete sets before replacing a review');
  console.log('ok - offline comparison, excluded content, malformed and incompatible reports');
  if (!process.argv.includes('--no-browser')) await browserTest();
  const fourth = 'private-d.json';
  save(fourth, [view(1440, 900, { menu: shape.menu, heading: null, action: null, media: null })]);
  const summary = run([...three, fourth]);
  assert.match(summary, /REPEATED 1440×900 A, B, D +A single link/);
  assert(!summary.includes('REPEATED 390'));
  const detail = fs.readFileSync(out, 'utf8');
  assert(!detail.includes(sentinel));
  const result = JSON.parse(detail.match(/id="measurements">(.+)<\/script>/)[1]);
  assert.deepEqual(result.patterns.map(p => p.pages), [[0, 1, 3]]);
  assert.equal(result.pairs.filter(p => p.inspect).length, 1, 'a common menu alone never implies a duplicate');
  save(fourth, [view(1440, 900, { menu: [[4, 2, 8, 3], [4, 7, 11, 3], [4, 12, 9, 3]] })]);
  assert(!run([...three, fourth]).includes('REPEATED'), 'a column changes the reading order');
  console.log('ok - shared navigation at one size is visible without flagging unrelated layouts');
  const similar = (type,fill) => [view(1440,900,{heading:[40,30,25,18],type,fill})];
  save(fourth,similar([122,410,96,-33],[188,49,37]));
  const habits=run([...three,fourth]);
  assert.match(habits,/REPEATED 1440×900 A, B, D +Large headings/);
  assert.match(habits,/REPEATED 1440×900 A, B, D +Several openings use a solid red/);
  assert(!habits.includes('REPEATED 390'));
  for(const [type,fill] of [
    [[142,420,104,-43],[190,140,133]],
    [[54,660,93,-36],[168,81,151]],
    [[123,530,93,-10],[190,185,158]],
    [[123,530,0,-38],[200,106,38]],
    [[123,530,93,0],[0,0,0]],
    [[123,1024,94,-35],[340,32,14]],
    [[123,530,93,-38,0],[200,40,52,1]]
  ]){
    save(fourth,similar(type,fill));
    assert(!run([...three,fourth]).includes('REPEATED'));
  }
  console.log('ok - repeated type and solid controls across independent reports, including malformed and neutral values');
  screenGuards();
  if (!process.argv.includes('--no-browser')) await screenshots();
} finally {
  fs.rmSync(root, { recursive: true, force: true, maxRetries: 3 });
}
