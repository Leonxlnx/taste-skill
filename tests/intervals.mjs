// node tests/intervals.mjs [--no-browser]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {basename,dirname,join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {pictureLab} from '../skills/taste-skill/scripts/lib/style-picture.mjs';

const cli = fileURLToPath(new URL('../skills/taste-skill/scripts/intervals.mjs',import.meta.url));
const root = resolve(process.env.TASTE_SKILL_TMP||tmpdir());
const folder = fs.mkdtempSync(join(root,'taste-intervals-'));
const base = {title:'Übergang',lang:'de',unit:'ms',spans:[
  ['Ruf',0,80],['Prüfung',80,920],['Karte',80,620],['Kasse',920,1200]
],highlight:'Prüfung'};
const label = 'A & B <img src=x onerror="bad()"> ’ $&';
const unsafe = {...base,title:'</title><script>bad()</script>',spans:[[label,0,9],['Prüfung',2,3]]};
const edge = {title:'Overlap',unit:'min',lang:'en',spans:[
  ['Start',0,9999],['The next shift',1902,9998],['Sample',4,5200],['Finish',9998,9999]
]};
function run(args,success=true){
  const child = spawnSync(process.execPath,[cli,...args],{cwd:folder,timeout:7000,windowsHide:true,encoding:'utf8'});
  assert.equal(child.status,success?0:1,child.error?.message||child.stderr||args.join(' '));
  return child.stdout;
}
const file = obj => {
  fs.writeFileSync(join(folder,'input.json'),'\ufeff'+JSON.stringify(obj));
  return 'input.json';
};
function read(args){
  const out = JSON.parse(run([...args,'--json']));
  assert.deepEqual(out.files.sort(),['index.html','intervals.css','intervals.html','intervals.js']);
  const source = name=>fs.readFileSync(join(folder,out.folder,name),'utf8');
  return {folder:out.folder,preview:source('index.html'),body:source('intervals.html'),js:source('intervals.js'),css:source('intervals.css')};
}

try{
  assert.match(run(['--help']),/--recorder/);
  fs.writeFileSync(join(folder,'corrupt.json'),Buffer.from([255,254,1]));
  fs.writeFileSync(join(folder,'large.json'),' '.repeat(16384)+JSON.stringify(base));
  for (const args of [[],['--example','input.json'],['bad'],['corrupt.json'],['large.json'],
    ['//invalid.local/test.json'],['https://example.test/x.json'],['a.json','b.json'],['--x']]) run(args,false);
  for (const bad of [{unit:'meters'},{lang:'English'},{title:' '},{title:'\u200B'},{unit:'ms"'},
    {extra:42},{highlight:'Box'},{spans:[]},{spans:[['X',0,2]]},{spans:Array.from({length:11},(_,n)=>['T'+n,0,3])},
    ...[null,{},[],['<',0],['Prüfung',0,3],['a','0',2],['a',1,1],['x',-1,4],['x',0,10000],
      ['x',0,3.8],['x\u202e',1,2],['x'.repeat(49),1,3]].map(row=>({spans:[base.spans[1],row]}))
  ]) run([file({...base,...bad})],false);
  assert(!fs.existsSync(join(folder,'.taste-skill')));
  const first = read(['--example']);
  assert.equal(first.folder,'.taste-skill/intervals');
  assert.match(first.body,/max="24" value="24"/);
  assert.doesNotMatch(first.css,/tsi-case|data:image/);
  const local = join(folder,first.folder,'intervals.html');
  fs.writeFileSync(local,'local edit');
  const second = read([file(base),'--recorder']);
  assert.equal(second.folder,'.taste-skill/intervals-2');
  assert.equal(fs.readFileSync(local,'utf8'),'local edit');
  assert.match(second.body,/max="1200" value="1200"/);
  assert.match(second.body,/data-mark[^>]*><span>Prüfung<\/span>/);
  assert.match(second.body,/840 ms<span[^>]*>, von 80 ms bis 920 ms/);
  assert.match(second.body,/1\.200/);
  assert.match(second.css,/tsi-case/);
  assert(second.preview.includes(second.body));
  assert.equal(second.js,first.js);
  for(const one of [first,second]){
    assert(one.body.includes(fs.readFileSync(new URL('../skills/taste-skill/assets/glyphs/LICENSE.txt',import.meta.url),'utf8').replace(/\r\n/g,'\n').trim()));
    assert.doesNotMatch(one.body,/<script\b|<style\b|\sid=|\son[a-z]+=/i);
    assert.doesNotMatch(one.js,/fetch\(|innerHTML|XMLHttpRequest|document\.write/);
  }
  const escaped = read([file(unsafe)]);
  assert.doesNotMatch(escaped.preview,/<img|<script>bad\(/);
  const long = read([file(edge),'--recorder']);
  assert.match(long.body,/9,999 min/);
  if(!process.argv.includes('--no-browser'))await pictureLab(async tab=>{
    const {call,evaluate} = tab;
    const {frameTree} = await call('Page.getFrameTree');
    await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
    const body = '<!doctype html><meta charset="utf-8"><style>'+second.css+
      'body{font-family:system-ui;margin:0}</style><form>'+first.body+second.body+escaped.body+long.body+'</form>';
    await call('Page.setDocumentContent',{frameId:frameTree.frame.id,html:body});
    assert(await evaluate(()=>[...document.querySelectorAll('button,input')].every(e=>e.disabled&&!e.getClientRects().length)));
    await evaluate(script=>{
      for(let i=0;i<2;i++){
        const s=document.createElement('script');
        s.textContent=script;document.body.append(s);
      }
    },second.js);
    const sequence = await evaluate(()=>{
      const [a,b,c]=document.querySelectorAll('taste-intervals');
      const p=b.querySelector('button'),r=b.querySelector('input'),digit=b.querySelector('.tsi-digit');
      const read=()=>[+r.value,+digit.textContent,p.innerText,r.getAttribute('aria-valuetext')];
      const states=[read()];
      for(let i=0;i<6;i++){p.click();states.push(read())}
      const held=a.querySelector('input').value;
      const decoded=c.querySelector('li span').textContent;
      const input=n=>{r.value=n;r.dispatchEvent(new Event('input'))};
      input(441);states.push(read());
      b.querySelector('.tsi-rewind').click();states.push(read());
      const point=(type,x)=>r.dispatchEvent(new PointerEvent(type,{pointerId:6,isPrimary:true,pointerType:'touch',clientX:x,clientY:82}));
      point('pointerdown',20);input(226);point('pointercancel',20);states.push(read());
      point('pointerdown',25);input(190);point('pointerup',25);states.push(read());
      point('pointerdown',24);input(240);point('pointermove',50);input(310);point('pointerup',63);states.push(read());
      b.remove();document.querySelector('form').append(b);states.push(read());
      p.click();states.push(read());
      return {states,decoded,held};
    });
    const wanted=[1200,0,80,620,920,1200,0,441,0,0,190,310,1200,0];
    assert.deepEqual(sequence.states.map(a=>a[0]),wanted);
    assert.deepEqual(sequence.states.map(a=>a[1]),wanted);
    assert.equal(sequence.states[2][3],'80 ms, Prüfung, Karte');
    assert.equal(sequence.states[3][3],'620 ms, Prüfung');
    assert.equal(sequence.states[4][3],'920 ms, Kasse');
    assert.equal(sequence.held,'24');
    assert.equal(sequence.decoded,label);
    const breaks = await evaluate(()=>{
      const results=[];
      for(const size of [16,20,32]){
        document.documentElement.style.fontSize=size+'px';
        for(const [i,el] of [...document.querySelectorAll('taste-intervals')].entries()){
          for(const width of [280,320,364,412,520,660,776,856,1050,1280]){
            el.style.width=width+'px';
            const q=s=>el.querySelector(s).getBoundingClientRect();
            const r=q('.tsi-rows i'),s=q('.tsi-line'),key=q('.tsi-play'),back=q('.tsi-rewind');
            if(Math.abs(r.left-s.left)>.2||Math.abs(r.right-s.right)>.2) results.push(['scale',size,width,i]);
            if(key.right>back.left+1||back.right>width+1||!key.height||key.left<0)results.push(['keys',size,width,i]);
            const play=el.querySelector('.tsi-play');
            if(play.scrollWidth>play.offsetWidth+1)results.push(['word',size,width,i]);
            const labels=[...el.querySelectorAll('.tsi-scale span')].filter(s=>s.getClientRects().length);
            let edge=0;
            for(const l of labels){
              const range=document.createRange();range.selectNodeContents(l);
              const rect=range.getBoundingClientRect();
              if(rect.left<edge-.1||rect.right>width+.1)results.push(['tick',size,width,i]);
              edge=rect.right;
            }
          }
        }
      }
      return results;
    });
    assert.deepEqual(breaks,[]);
  });
}finally{
  if(dirname(folder)!==root||!/^taste-intervals-[\w-]+$/.test(basename(folder)))throw Error('Unexpected test folder');
  fs.rmSync(folder,{recursive:true,force:true});
}
console.log('Parallel starts, one shared scale, labels, output and filenames passed'+(process.argv.includes('--no-browser')?'':', including browser interaction.'));
