// node tests/transfer.mjs [--no-browser]. Use only the bundled example.
import assert from 'node:assert/strict';
import { plan } from '../skills/taste-skill/scripts/story.mjs';
import { chapterFiles } from '../skills/taste-skill/scripts/lib/chapter.mjs';
import { startChrome,openTab } from '../skills/taste-skill/scripts/lib/browser.mjs';
const description='API for developers. Extract events from emails as JSON. Private marker.';
const counts={}, unfiltered={};
for(let seed=0;seed<256;seed++){
  const opts={seed,media:'ui',summary:description};
  const book=plan('software','window',opts);
  const name=book.chapter;
  unfiltered[name]=(unfiltered[name]||0)+1;
  // Same brief after a folded slip was already drawn. Keep the two-way
  // balance test, and independently exercise all three fresh options.
  const next=plan('software','window',{...opts,drawn:new Set(['planes'])}).chapter;
  counts[next]=(counts[next]||0)+1;
  assert.equal(plan('software','window',opts).chapter,name);
  const second=plan('software','window',{...opts,drawn:new Set([name])});
  assert.notEqual(name,second.chapter);
  for(const instance of [book,second]){
    if(instance.chapter==='transfer'){
      assert.deepEqual(instance.steps.filter(s=>s.linked).map(s=>s.label),['Example','Use']);
      assert(instance.thread.includes('data-tc-key'));
    }
  }
  assert(!JSON.stringify(book).includes('Private marker.'));
}
assert.deepEqual(Object.keys(counts).sort(),['track','transfer']);
assert(counts.transfer>90&&counts.track>90);
assert.deepEqual(Object.keys(unfiltered).sort(),['planes','track','transfer']);
for(const count of Object.values(unfiltered))assert(count>60&&count<112);
assert.throws(()=>plan('dashboard','proof',{chapter:'transfer'}));
assert.equal(plan('site','manifest',{chapter:'transfer'}).steps.filter(s=>s.linked).length,2);
const files=chapterFiles('transfer');
assert.deepEqual(files,chapterFiles('transfer'));
const plate=chapterFiles('transfer','software',16);
assert.notEqual(plate['chapter.js'],files['chapter.js']);
assert.deepEqual(chapterFiles('transfer','software',16),plate);
for(const file of ['chapter.html','chapter-template.html','chapter.css'])assert.equal(plate[file],files[file]);
const variations=new Map();
for(let seed=0;seed<256;seed++){
  const source=chapterFiles('transfer','software',seed)['chapter.js'];
  variations.set(source,(variations.get(source)||0)+1);
}
assert.deepEqual([...variations.values()],[128,128]);
assert.equal(Object.keys(files).length,4);
const template=files['chapter-template.html'];
assert.equal(template.match(/data-tc-key/g).length,2);
for(const name of ['chapter-template.html','chapter.css','chapter.js']){
  for(const sample of [files,plate])assert.doesNotMatch(sample[name],/18:45|https?:|<script|\r|data:image|innerHTML|eval\(|addEventListener\(['"]wheel/);
}
function html(mode){
  const block=(mode==='solid'?plate:files)['chapter.js'];
  // Repeated pixel reads may change antialiasing when Chromium switches
  // rasterizers. Compare exact drawing commands as well as visible ink.
  const setup=mode==='private'?'CanvasRenderingContext2D.prototype.getImageData=()=>{throw new Error()}':`
    const proto=CanvasRenderingContext2D.prototype;
    const clear=proto.clearRect;
    proto.clearRect=function(...a){this.trace=7;return clear.apply(this,a)};
    const fill=proto.fillRect;
    proto.fillRect=function(...a){
      for(const v of a)this.trace=(Math.imul(this.trace,31)+Math.round(v*100))>>>0;
      return fill.apply(this,a);
    };
    for(const key of ['transform','translate','fillText']){
      const original=proto[key];
      proto[key]=function(...args){
        if(this.trace!==undefined)for(const v of args){
          if(typeof v==='number')this.trace=(Math.imul(this.trace,31)+Math.round(v*100))>>>0;
          else for(const ch of v)this.trace=(Math.imul(this.trace,31)+ch.codePointAt(0))>>>0;
        }
        return original.apply(this,args);
      }
    }`;
  return files['chapter.html'].replace('<link rel="stylesheet" href="chapter.css">',
    '<style>'+files['chapter.css']+'body{padding-block:125svh}</style>')
    .replace('<script defer src="chapter.js"></script>','')
    .replace('</body>',(mode==='static'?'':'<script>'+setup+'\n'+block+'\n</script>')+'</body>');
}
const size=width=>({width,height:820,mobile:width<600,deviceScaleFactor:1});
async function open(b,width,mode){
  const page=await openTab(b);
  await page.call('Network.enable');
  await page.call('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
  await page.call('Emulation.setDeviceMetricsOverride',size(width));
  const {frameTree}=await page.call('Page.getFrameTree');
  await page.call('Page.setDocumentContent',{frameId:frameTree.frame.id,html:html(mode)});
  return page;
}
async function inspect(tab,t,command=''){
  return tab.evaluate(async({t,command})=>{
    const ready=async()=>{for(let i=0;i<5;i++)await new Promise(r=>requestAnimationFrame(r))};
    const root=document.querySelector('[data-taste-chapter]');
    const labels=[...root.querySelectorAll('mark')],parts=[...root.querySelectorAll('section')];
    const rect=n=>n.getBoundingClientRect();
    if(command==='update')labels.forEach(n=>n.textContent='16:00');
    if(command==='mismatch')labels[1].textContent='17:30';
    if(command==='long')labels.forEach(n=>n.textContent='Veranstaltungsbestätigung'.repeat(3));
    if(command==='detach')root.dispatchEvent(new Event('taste:detach'));
    if(command)await ready();
    const move=()=>{
      const mid=(rect(parts[0]).bottom+rect(parts[1]).top)/2;
      const edge=rect(labels[t<.5?0:1]);
      const y=mid+(edge.top+edge.height/2-mid)*Math.abs(t*2-1);
      scrollBy(0,y-innerHeight*.51);
    };
    move();await ready();move();await ready();
    const sheet=root.querySelector('canvas');
    const active=root.hasAttribute('data-tc-run'),mounted=root.hasAttribute('data-tc-mounted');
    const overflow=document.documentElement.scrollWidth>innerWidth;
    const visible=labels.every(n=>n.offsetWidth&&n.offsetHeight);
    const gap=rect(parts[1]).top-rect(parts[0]).bottom;
    const state={active,mounted,overflow,visible,gap,canvas:!!sheet};
    if(!sheet)return state;
    await new Promise(r=>setTimeout(r,340));
    const {width:w,height:h}=sheet;
    const a=sheet.getContext('2d').getImageData(0,0,w,h).data;
    let count=0,x0=w,x1=0,y0=h,y1=0,hash=0;
    for(let i=3;i<a.length;i+=4){
      if(a[i]<6)continue;
      const j=i>>2,x=j%w,y=Math.floor(j/w);
      count++;hash=(Math.imul(hash,31)+j)>>>0;
      x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1);
    }
    const r=rect(sheet);
    return {...state,count,hash,trace:sheet.getContext('2d').trace,left:x0,right:w-x1,
      before:r.top+y0*r.height/h-rect(parts[0]).bottom,after:rect(parts[1]).top-r.top-y1*r.height/h,
      ignored:sheet.getAttribute('aria-hidden')==='true'&&getComputedStyle(sheet).pointerEvents==='none'};
  },{t,command});
}
function check(state){
  assert(!state.overflow&&state.visible&&state.active&&state.ignored&&state.mounted&&state.canvas,JSON.stringify(state));
  assert(state.count>240&&state.left>4&&state.right>4&&state.before>5&&state.after>5,JSON.stringify(state));
}
function fallback(state){
  assert(state.visible&&!state.active&&!state.canvas&&!state.overflow&&state.gap<120,JSON.stringify(state));
}
async function run(b){
  for(const mode of ['dots','solid'])for(const width of [320,390,780,1420]){
    const tab=await open(b,width,mode);
    const middle=await inspect(tab,.5);
    check(middle);
    const turn=await inspect(tab,.21);
    assert(turn.count&&turn.hash!==middle.hash);
    if(mode==='solid'){
      const end=await inspect(tab,.85);
      assert(end.count&&end.hash!==middle.hash&&end.left>0&&end.right>0);
    }
    const reversed=await inspect(tab,.5);
    check(reversed);
    assert(middle.trace&&turn.trace!==middle.trace);
    assert.equal(reversed.trace,middle.trace);
    assert(Math.abs(reversed.count-middle.count)<middle.count*.03);
    const second=await inspect(tab,.5,'update');
    check(second);assert.notEqual(second.hash,middle.hash);assert.notEqual(second.trace,middle.trace);
    fallback(await inspect(tab,.5,'mismatch'));
    fallback(await inspect(tab,.5,'long'));
    check(await inspect(tab,.5,'update'));
    for(const [name,value] of [['forced-colors','active'],['prefers-reduced-motion','reduce']]){
      await tab.call('Emulation.setEmulatedMedia',{features:[{name,value}]});
      fallback(await inspect(tab,.5));
      await tab.call('Emulation.setEmulatedMedia',{features:[]});
      check(await inspect(tab,.5));
    }
    await tab.call('Emulation.setDeviceMetricsOverride',size(width<500?1250:320));
    check(await inspect(tab,.5));
    const off=await inspect(tab,.5,'detach');
    fallback(off);assert(!off.mounted);
    await tab.close();
  }
  for(const mode of ['static','private']){
    const tab=await open(b,390,mode);
    fallback(await inspect(tab,.5));
    await tab.close();
  }
}
if(!process.argv.includes('--no-browser')){
  const browser=startChrome({args:['--disable-background-networking'],startMs:33000});
  try{await browser.ready;await run(browser)}finally{await browser.close()}
}
console.log('ok - matching values, solid and dotted type, reverse, edits, narrow screens and static choices',counts);
