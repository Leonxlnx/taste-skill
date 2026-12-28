// node tests/contour.mjs [--no-browser]
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { Script } from 'node:vm';
import { proof } from '../skills/taste-skill/scripts/contour.mjs';
import { field, lines, printSVG, styles } from '../skills/taste-skill/assets/contours/contour.mjs';
import { openTab, startChrome } from '../skills/taste-skill/scripts/lib/browser.mjs';

function mask(coverage,width=220,height=160){
  const data=new Uint8ClampedArray(width*height*4);
  for(let i=0;i<width*height;i++)data[i*4+3]=255*coverage(i%width,Math.floor(i/width));
  return {data,width,height};
}
assert.throws(()=>field({data:[],width:2,height:2}));
assert.throws(()=>field({width:2000,height:2000}));
assert.throws(()=>lines(mask(()=>0,2,2),[-2,1,1]));
assert.throws(()=>lines(mask(()=>0,2,2),[Infinity]));
assert.deepEqual(lines(mask(()=>1),[0]),[[]]);
const distance=(x,y)=>Math.hypot(x-114.2,y-78.6);
for(const radius of [18,37,56]){
  const art=mask((x,y)=>radius+.5-distance(x,y));
  const trace=field(art);
  assert(trace[78*art.width+114]<0&&trace[0]>0);
  const levels=[-7,0,1.56,6.27,18];
  for(const [k,group] of lines(art,levels).entries()){
    assert.equal(group.length,1);
    const loop=group[0];
    assert(loop.length>60);
    for(let i=0;i<loop.length;i+=2)
      assert(Math.abs(radius+levels[k]-distance(loop[i]-.5,loop[i+1]-.5))<.25);
  }
}
const ring=mask((x,y)=>Math.min(distance(x,y)-17.5,53.5-distance(x,y)));
assert.deepEqual(lines(ring,[-8,0,6,20]).map(g=>g.length),[2,2,2,1]);
const pair=mask((x,y)=>19.5-Math.min(Math.hypot(x-79,y-79),Math.hypot(x-133,y-79)));
assert.deepEqual(lines(pair,[0,3.8,11]).map(g=>g.length),[2,2,1]);
console.log('ok - subpixel boundaries, merging neighbours and open counters');

const simple={width:6,height:6,paths:['M2 2 8 2 8 8 2 8Z','M1 1 9 1 9 9 1 9Z'],pad:2,offsets:[0,1]};
for(const invalid of [{width:0},{style:'wrong'},{height:Infinity},{width:'"><svg>'},{side:'url(x)'},{line:'"><script>'}])
  assert.throws(()=>printSVG(simple,invalid));
assert.throws(()=>printSVG({...simple,paths:['<script>','5']}));
assert.throws(()=>proof('</script>'));
for(const style of styles){
  const files=proof(style),page=files['index.html'];
  assert.deepEqual(Object.keys(files),['index.html','contour.mjs','contour.d.mts']);
  assert(!/innerHTML|eval\(|https:/.test(page));
  assert(page.includes("default-src 'none'"));
  const script=page.match(/<script>([\s\S]+?)<\/script>/)[1];
  assert(page.includes("script-src 'sha256-"+createHash('sha256').update(script).digest('base64')+"'"));
  assert(script.includes(files['contour.mjs'].replace(/^export /gm,'')));
  new Script(script);
  const svg=printSVG(simple,{style});
  assert(svg.startsWith('<svg')&&svg.includes('<use href="#c0"'));
  assert(!/NaN|Infinity|<script|https:/.test(svg));
}
console.log('ok - seven offline previews, exports and embedded script hashes');
if(!process.argv.includes('--no-browser')) {
  const browser=startChrome();
  try {
    await browser.ready;
    const tab=await openTab(browser);
    const settle=()=>tab.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))));
    const screen=(width,height)=>tab.call('Emulation.setDeviceMetricsOverride',{width,height,mobile:false,deviceScaleFactor:1});
    await tab.call('Network.enable');
    await tab.call('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
    await screen(1280,800);
    const {frameTree}=await tab.call('Page.getFrameTree');
    await tab.call('Page.setDocumentContent',{frameId:frameTree.frame.id,html:proof('bank')['index.html']});
    await settle();
    const run=await tab.evaluate(()=>{
      const $=id=>document.getElementById(id);
      const word='Letter';
      const opts={steps:12,resolution:580,tracking:-.02,reach:.35};
      const data=lettering(word,opts),art=plate(data);
      const ctx=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
      const c=ctx.canvas;
      c.width=460;c.height=240;
      const result=[];
      const pixels=()=>ctx.getImageData(0,0,c.width,c.height).data;
      for(const style of styles){
        const left=printSVG(data,{style,turn:-1,phase:.2});
        const right=printSVG(data,{style,turn:1,phase:.65});
        ctx.clearRect(0,0,c.width,c.height);
        paint(ctx,art,{style,turn:-1,phase:.2});
        const a=pixels();
        ctx.clearRect(0,0,c.width,c.height);
        paint(ctx,art,{style,turn:1,phase:.65});
        const b=pixels();
        let delta=0,ink=0,edge=0;
        for(let i=3;i<a.length;i+=4){
          if(Math.abs(a[i]-b[i])>50)delta++;
          if(a[i]>100)ink++;
          const x=(i>>2)%c.width,y=Math.floor((i>>2)/c.width);
          if((x<1||x>=c.width-1||y<1||y>=c.height-1)&&(a[i]||b[i]))edge++;
        }
        result.push([style,left!==right,ink>900,delta>100,edge===0]);
      }
      for(const name of ['wake','press','twist','column']){
        $('style').value=name;$('style').dispatchEvent(new Event('input'));
        if(['wake','twist'].includes(name)!==($('line').value!==$('paper').value))
          throw Error('A preview lost its contours');
      }
      $('motion').click();
      const playing=$('motion').textContent;
      $('phase').dispatchEvent(new Event('input'));
      return [result,plate(data)===art,$('svg').disabled,playing,$('motion').textContent];
    });
    assert.deepEqual(run,[styles.map(s=>[s,true,true,true,true]),true,false,'Pause','Play']);
    for(const width of [1240,880,820,390,320]) {
      await screen(width,740);await settle();
      const ok=await tab.evaluate(()=>document.documentElement.scrollWidth<=innerWidth);
      assert(ok,'Wide at '+width);
    }
    await tab.close();
    console.log('ok - cached lettering, motion, clear frame edges and phone layouts');
  } finally {await browser.close()}
}
