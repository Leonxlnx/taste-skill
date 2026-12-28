// Run with tests/surfaces.mjs. These masks are built only from numeric
// coordinates. Never embed prompt text in an image, template or export.
import assert from 'node:assert/strict';
import { plan } from '../skills/taste-skill/scripts/story.mjs';
import { assemble } from '../skills/taste-skill/scripts/lib/assembly.mjs';
import { patterns } from '../skills/taste-skill/scripts/lib/story-sequence.mjs';
import { lightPlan, surfaceFiles } from '../skills/taste-skill/scripts/lib/surface.mjs';
import { display, dimensions } from './lib/chapter.mjs';
import { download } from './lib/surface.mjs';

const modes=['crossing','shore'];
const isWater=p=>modes.includes(p?.surface);
const choice=(summary,p={})=>lightPlan({seed:82,kind:'place',...p},{summary,surface:'auto'});
for(const [phrase,mode] of [['Arrive by ferry','crossing'],['Zur Fähre','crossing'],['Coastal path','shore'],['Eine Segeltour','shore']]){
  assert.equal(choice(phrase)?.surface,mode);
  for(const kind of ['product','portfolio','software','dashboard'])assert(!isWater(choice(phrase,{kind})));
  for(const scene of ['arch','mapfold','curtain','ripple'])assert(!isWater(choice(phrase,{scene})));
}
for(const phrase of ['Garden gate','Window seat','New software for ferry operators','Offshore data lake','Sailor shirts','Harbor API','A house on a lake'])
  assert(!isWater(choice(phrase)));
const summary='Arrive by ferry. PrivateSourceMarker';
assert(['shore','pool'].includes(choice('An der Küste')?.surface));
const drawn=new Set();
for(const present of [true,false]){
  assert.equal(isWater(lightPlan({kind:'site',seed:82},{surface:'auto',summary,drawn})),present);
}
for(const options of [{surface:'off'},{scene:'off'},{notes:'custom'}])
  assert(!lightPlan({kind:'place',seed:82},{surface:'auto',summary,...options}));
let count=0;
for(let seed=0;seed<256;seed++){
  const page=lightPlan({kind:'place',seed},{summary});
  if(isWater(page))count++;
  assert.deepEqual(page,lightPlan({kind:'place',seed},{summary}));
}
assert(count>20&&count<66,'automatic ferry drawings out of 256: '+count);
for(const mode of modes){
  const clouds=new Set();
  for(const seed of [0,1,3,121,914,73829,2**32-1]){
    const files=surfaceFiles(mode,seed);
    assert.deepEqual(files,surfaceFiles(mode,seed));
    const total=Object.values(files).join('\n');
    assert(total.length<124000);
    assert.doesNotMatch(total,/<script|<image|<foreignObject|https?:\/\/|NaN|undefined|Infinity|MIRROR|HORIZON|VESSEL/);
    const art=files['surface-art.css'];
    const images=[...art.matchAll(/url\(data:image\/svg\+xml;base64,([A-Za-z0-9+/=]+)\)/g)];
    assert.equal(images.length,7);
    for(const [,value] of images){
      const svg=Buffer.from(value,'base64').toString('utf8');
      assert.match(svg,/^<svg xmlns="http:\/\/www.w3.org\/2000\/svg" viewBox="0 0 \d+ \d+" preserveAspectRatio="none">(<path [^<>]+\/>)+<\/svg>$/);
      assert.doesNotMatch(svg,/NaN|undefined|Infinity|href|style|on\w+=|url\(/i);
    }
    const page=plan('place','horizon',{seed,summary,surface:mode,chapter:'off'});
    const {html,text}=assemble(page,patterns,files);
    assert(page.seam&&!['visit','selection','postcard','panorama','imprint'].includes(page.ending));
    assert.equal((html.match(/class="ts-wake"/g)||[]).length,1);
    assert(!html.includes('PrivateSourceMarker'));
    assert.match(text,/--wake-base/);
    const at=html.indexOf('class="ts-wake"');
    assert(at>html.lastIndexOf('class="ts-flow"')&&at<html.indexOf('<footer'));
    assert.match(html,/class="ts-wake" aria-hidden="true"/);
    const day=html.includes('class="tw-sun"');
    assert.equal(day,html.includes('class="tw-light"'));
    assert.notEqual(day,html.includes('class="tw-gulls"'));
    clouds.add(day);
  }
  assert.equal(clouds.size,2);
}
console.log('ok -',count,'of 256 ferry prompts selected the drawing. Local SVGs, skies, assembly and footer fit');

export async function waterChecks(browser){
  for(const mode of modes){
    const files=surfaceFiles(mode,mode==='crossing'?73829:914);
    const css=files['surface.css'].replace("@import 'surface-art.css';",files['surface-art.css']);
    const html=files['surface.html'].replace('<link rel="stylesheet" href="surface.css">',
      '<style>'+css+'body{padding:100vh 0}</style>');
    const tab=await display(browser,html,1440);
    const at=t=>tab.evaluate(async t=>{
      const el=s=>document.querySelector(s),box=e=>e.getBoundingClientRect();
      const host=el('.ts-wake'),ship=el('.tw-ship');
      const h=box(host);
      scrollTo(0,h.top+scrollY-innerHeight+t*(innerHeight+h.height));
      for(let i=0;i<5;i++)await new Promise(r=>requestAnimationFrame(r));
      const bounds=box(host),boat=box(ship);
      const fit=[...host.querySelectorAll('.tw-distance,.tw-trees,.tw-texture,.tw-reeds')].every(e=>{
        const r=box(e);
        return r.left<=1&&r.right>=document.documentElement.clientWidth-1&&r.bottom>=bounds.bottom-1;
      });
      const pos=s=>getComputedStyle(el(s)).transform;
      return {display:getComputedStyle(host).display,events:getComputedStyle(host).pointerEvents,
        wide:document.documentElement.scrollWidth>innerWidth,fit,
        inside:boat.left>=bounds.left&&boat.right<=bounds.right&&boat.top>=bounds.top&&boat.bottom<=bounds.bottom,
        anchor:getComputedStyle(ship,'::before').maskImage.startsWith('url("data:image/svg+xml;base64,'),
        x:Math.round(boat.left),near:pos('.tw-reeds'),far:pos('.tw-distance'),ship:pos('.tw-ship')};
    },t);
    const animated=await tab.evaluate(()=>CSS.supports('animation-timeline: view()'));
    const set=(name,value)=>tab.call('Emulation.setEmulatedMedia',{features:value?[{name,value}]:[]});
    for(const width of [1440,820,390,320]){
      await tab.call('Emulation.setDeviceMetricsOverride',dimensions(width));
      const a=await at(.12),b=await at(.44),c=await at(.82);
      assert.deepEqual(a,await at(.12));
      if(animated){
        assert(Math.abs(c.x-a.x)>width*.30,JSON.stringify({a,b,c}));
        assert(Math.min(a.x,c.x)<b.x&&b.x<Math.max(a.x,c.x));
        assert.notEqual(a.near,a.far);
        assert.notEqual(a.near,c.near);
      }
      await set('prefers-reduced-motion','reduce');
      const still=await at(.46);
      assert.deepEqual(still,await at(.71));
      for(const sample of [a,b,c,still]){
        assert(sample.fit&&sample.display==='block'&&sample.events==='none'&&!sample.wide&&sample.inside&&sample.anchor,
          JSON.stringify({mode,width,sample}));
      }
      assert.equal(still.ship,'none');
      assert.equal(still.near,'none');
      await set('forced-colors','active');
      assert.equal((await at(.5)).display,'none');
      await set();
    }
    await tab.close();
    await download(browser,mode,surfaceFiles(mode,914));
  }
  console.log('ok - two boats, responsive masks, parallax, reversal, quiet modes and offline editor export');
}
