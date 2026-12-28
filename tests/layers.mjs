// node tests/layers.mjs [--no-browser]
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { Script } from 'node:vm';
import { startChrome,openTab } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { makeLayers,options } from '../skills/taste-skill/scripts/layers.mjs';
import { trace,stencil } from '../skills/taste-skill/assets/layers/outline.mjs';
import { controls } from '../skills/taste-skill/assets/layers/studio.mjs';

const width=640,height=400;
const data=new Uint8ClampedArray(width*height*4);
// Soft elliptical edge under contrasting grain, imperfect guide on both sides.
const boundary=(x,y)=>Math.hypot((x-320)/200,(y-200)/152);
for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const i=4*(y*width+x);
  const a=Math.max(0,Math.min(1,.5+(1-boundary(x+.5,y+.5))*120));
  const n=Math.sin(.3*x+.46*y)*4+Math.cos(3.1*x*y)*10;
  data[i]=67+a*21+n;data[i+1]=96-a*32-n;data[i+2]=185-a*53+.7*n;data[i+3]=255;
}
const circle=Array.from({length:20},(_,i)=>{
  const t=i*Math.PI/10;
  return [50+(31.25+.41*Math.sin(7*t))*Math.cos(t),50+(38+.9*Math.cos(3*t))*Math.sin(t)];
});
const input={width,height,data,paths:[circle]};
const off=trace({...input,reach:0}),snap=trace(input);
assert.deepEqual(snap,trace(input));
const loss=([line])=>{
  let error=0,distance=0;
  for(let i=0;i<line.length;i++){
    const [x,y]=line[i],[u,v]=line[(i+1)%line.length],steps=Math.ceil(Math.hypot(x-u,y-v));
    for(let j=0;j<steps;j++){
      const n=j/steps;
      error+=Math.abs(1-boundary(x+(u-x)*n,y+(v-y)*n))*160;
    }
    distance+=steps;
  }
  return error/distance;
};
assert(loss(off)>1.5);
assert(loss(snap)<.35);
assert(loss(trace({...input,paths:[circle.slice().reverse()]}))<.35);
for(const paths of [[[[-1,1],[0,40],[50,60]]],[[]],[[[0,0],[1,1],[0,0]]],Array(9).fill(circle)])
  assert.throws(()=>trace({...input,paths}));
for(const config of [{reach:NaN},{reach:6},{width:0},{height:2001},{data:data.slice(2)}])
  assert.throws(()=>trace({...input,...config}));
for(const args of [[],['x','--name','../photo'],['x','--name','con'],['x','--edge','15,20 10,25'],['x','--edge','5,2 0,10 1e1,20'],['x','--reach','9'],['x','--focus','5,101'],['https://example.test/a.jpg']])
  assert.throws(()=>options(args));
for(const flags of [['--word',''],['--word','C\nD'],['--word','z'.repeat(25)],['--arc','2'],['--word','Sky','--arc','4'],
                    ['--ink','ffffff'],['--word','Sky','--ink','fff'],['--word','Sky','--ink','red;']])
  assert.throws(()=>options(['pic.jpg',...flags]),/word|arc|ink|line/);
const square=[[20,20],[80,20],[80,80],[20,80]];
const hole=[[44,44],[44,56],[56,56],[56,44]];
const loops=trace({...input,paths:[square,hole],reach:0});
assert.deepEqual(loops[0],[[128,80],[512,80],[512,320],[128,320]]);
const sample={width,height,loops,name:'frame-a'};
const s=stencil(sample);
assert.match(s.back,/fill-rule="evenodd"/);
assert(s.front.includes(s.path)&&s.back.includes(s.path));
assert(s.css.includes('--ts-crop: 50% 50%')&&s.css.includes('cover no-repeat'));
assert.match(s.html,/aria-hidden="true"/);
assert.doesNotMatch(s.html,/script|style=|https:/);
assert.throws(()=>controls('"><script>'));
for(let bad of [{x:-2},{name:'</script>'},{loops:[]},{loops:[[[0,0],[23,1],['"/>',2]]]}])
  assert.throws(()=>stencil({...sample,...bad}));
console.log('ok - edge accuracy, exact polygons, reversed guide, holes, coordinate and markup checks');

if(!process.argv.includes('--no-browser')){
  const browser=startChrome({args:['--disable-gpu','--disable-webgl','--disable-software-rasterizer']});
  try{
    await browser.ready;
    const tab=await openTab(browser);
    await tab.call('Network.enable');
    await tab.call('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
    const {frameTree}=await tab.call('Page.getFrameTree');
    const doc=html=>tab.call('Page.setDocumentContent',{frameId:frameTree.frame.id,html});
    const view=(width,height)=>tab.call('Emulation.setDeviceMetricsOverride',{width,height,mobile:false,deviceScaleFactor:1});
    const settle=()=>tab.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))));
    const src=await tab.evaluate(()=>{
      const a=document.createElement('canvas');
      a.width=640;a.height=400;
      const g=a.getContext('2d');
      g.fillStyle='blue';g.fillRect(0,0,640,400);g.fillStyle='red';g.fillRect(128,80,384,240);
      g.fillStyle='blue';g.fillRect(281.6,176,76.8,48);
      return a.toDataURL('image/webp',1);
    });
    const create=(paths,extra={})=>makeLayers(tab,async()=>({src}),{file:'unused',config:{name:'frame-a',reach:0,paths,x:50,y:50,...extra}});
    const fresh=await create([]);
    assert.deepEqual(Object.keys(fresh.files),['index.html','photo.webp']);
    const {files,report}=await create([square,hole]);
    assert.deepEqual(report,{width,height,outlines:2,points:8});
    assert.equal(files['layers.css'],s.css);
    const page=files['index.html'];
    const script=page.match(/<script>([\s\S]+?)<\/script>/)[1];
    new Script(script);
    assert(page.includes("script-src 'sha256-"+createHash('sha256').update(script).digest('base64')+"'"));
    await view(1200,780);await doc(page);await settle();
    const state=await tab.evaluate(async()=>{
      await document.querySelector('#image').decode();
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
      const get=id=>document.getElementById(id);
      get('pair').click();
      const figures=document.querySelectorAll('#trial figure');
      const between=[...figures].map(el=>getComputedStyle(el.querySelector('[data-ts-behind]')).maskSize);
      get('edit').click();get('add').click();
      const disabled=get('preview').disabled;
      get('undo').click();
      return [between,disabled,get('preview').disabled,get('preview-css').textContent];
    });
    assert.deepEqual(state,[['cover','cover'],true,false,s.css]);
    for(const [w,h]of [[390,844],[320,680],[1024,710],[1440,940]]){
      await view(w,h);await settle();
      assert(await tab.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    }
    // A solid green overlay must replace only the blue background, including
    // the hole. Check the actual composite in a tall crop and a wide one.
    for(const [w,h,x,y] of [[320,560,26,50],[800,380,58,25],[417,397,39,78]]){
      await view(w,h);
      const {html,css}=stencil({...sample,x,y});
      await doc('<!doctype html><meta charset="utf-8"><style>body{margin:0}'+css+
        '[data-ts-layers]{height:100vh;width:100vw}[data-ts-behind]{background:lime}</style>'+html.replace('photo.webp',src));
      await tab.evaluate(()=>document.querySelector('img').decode().then(()=>true));await settle();
      const {data:bytes}=await tab.call('Page.captureScreenshot',{format:'png'});
      const wrong=await tab.evaluate(async({bytes,w,h,x,y})=>{
        const el=document.createElement('canvas');el.width=w;el.height=h;
        const g=el.getContext('2d'),img=new Image();img.src='data:image/png;base64,'+bytes;
        await img.decode();g.drawImage(img,0,0);
        const a=g.getImageData(0,0,w,h).data;
        const scale=Math.max(w/640,h/400);
        let misses=0;
        for(let v=3;v<h-3;v+=3)for(let u=3;u<w-3;u+=3){
          const sx=(u+.5+(640*scale-w)*x/100)/scale,sy=(v+.5+(400*scale-h)*y/100)/scale;
          const radius=Math.max(Math.abs(sx-320)/640,Math.abs(sy-200)/400);
          if(Math.min(Math.abs(radius-.3),Math.abs(radius-.06))<.013)continue;
          const k=4*(v*w+u),red=radius<.3&&radius>.06;
          if((red?a[k]:a[k+1])<219)misses++;
        }
        return misses;
      },{bytes,w,h,x,y});
      assert.equal(wrong,0,'photo and mask at '+w+'px');
    }
    // Exported type stays selectable in code. The optional treatment is
    // decorative and must never introduce active markup or repeated IDs.
    const styled=await create([square],{word:'Sea & Sky',index:1,ink:'#fff606'});
    const placed=styled.files['fragment.html'];
    assert.equal(styled.report.maxHiddenLetterPercent.length,3);
    assert(styled.report.maxHiddenLetterPercent.every(n=>Number.isFinite(n)&&n>=0&&n<=100));
    assert.equal(placed.match(/Sea &amp; Sky/g)?.length,3);
    assert(!placed.includes('script')&&!placed.includes('style='));
    await doc('<!doctype html><meta charset="utf-8"><style>body{margin:0}'+styled.files['layers.css']+
      '[data-ts-layers]{height:100vh;width:100vw}</style>'+placed.replace('photo.webp',src));
    for(const [w,h,index] of [[800,500,0],[420,420,1],[390,844,2]]){
      await view(w,h);await settle();
      const layout=await tab.evaluate(()=>{
        const all=[...document.querySelectorAll('[data-ts-letters] > svg')];
        return all.map(svg=>{
          const text=svg.querySelector('text'),rect=text.getBoundingClientRect();
          return [getComputedStyle(svg).display!=='none',getComputedStyle(text).fill,
            rect.width>innerWidth*.34,svg.closest('[aria-hidden]')?.getAttribute('aria-hidden')];
        });
      });
      assert.equal(layout.length,3);
      assert.equal(layout.filter(a=>a[0]).length,1);
      assert.deepEqual(layout[index],[true,'rgb(255, 246, 6)',true,'true']);
    }
    const literal=await create([square],{word:'</script><img src=x>'});
    assert.equal((literal.files['index.html'].match(/<\/script>/g)||[]).length,1);
    assert(!literal.files['fragment.html'].includes('<img src=x>'));
    assert(literal.files['fragment.html'].includes('&lt;img src=x&gt;'));
    console.log('ok - curved lettering in three crops with no page script, safe text and opt-in colour');
    await tab.close();
    console.log('ok - offline editor, recovery, crop alignment and real masked pixels at multiple sizes');
  }finally{await browser.close()}
}
