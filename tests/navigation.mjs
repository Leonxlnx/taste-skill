// Optional compact menu in static starts. Test the links, not a second list.
import assert from 'node:assert/strict';
import { frame } from '../skills/taste-skill/scripts/lib/frame-engine.mjs';
import { styles } from '../skills/taste-skill/scripts/lib/style-catalogue.mjs';
import { pictureLab } from '../skills/taste-skill/scripts/lib/style-picture.mjs';
import { menuJS, menuCSS } from '../skills/taste-skill/scripts/lib/navigation.mjs';

for (const row of styles) {
  const { fragment }=frame(row.id);
  assert.equal(fragment.includes(' data-ts-menu>'),!row.kinds.includes('dashboard'));
}
assert.doesNotMatch(menuJS+menuCSS, /https?:|@import|innerHTML|fetch\(|\.cloneNode\(|<script/i);
assert.match(menuCSS,/prefers-reduced-motion:no-preference/);
assert.match(menuCSS,/focus-visible/);
console.log('ok - compact menu is local, optional and absent from dashboards');

async function browser({call,evaluate:ev}) {
  const settle=()=>ev(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))));
  async function size(width,height=790) {
    await call('Emulation.setDeviceMetricsOverride',{width,height,mobile:false,deviceScaleFactor:1});
    await settle();
  }
  async function page(content,style='',js=menuJS) {
    const { frameTree }=await call('Page.getFrameTree');
    await call('Page.setDocumentContent',{frameId:frameTree.frame.id,html:
      '<!doctype html><html lang="de-AT"><meta charset="utf-8"><style>body{margin:0;font:1rem/1.3 sans-serif}'+
      menuCSS+style+'</style><body>'+content+'<script>'+js+'</script></body></html>'});
    await settle();
  }
  async function key(key) {
    const def={key,code:key,windowsVirtualKeyCode:({Escape:27,Tab:9,Enter:13})[key]};
    await call('Input.dispatchKeyEvent',{type:'keyDown',...def,...(key==='Enter'?{text:'\r'}:{})});
    await call('Input.dispatchKeyEvent',{type:'keyUp',...def});
  }
  const expanded=async()=>{
    const {nodes}=await call('Accessibility.getFullAXTree');
    const trigger=nodes.find(n=>n.role?.value==='button'&&n.name?.value==='Menü'&&!n.ignored);
    return trigger?.properties?.find(p=>p.name==='expanded')?.value.value;
  };
  const labels=['Zimmer','Im Haus','Anreise','Preis &amp; Anfrage'];
  const links=labels.map((label,i)=>'<a id="link'+i+'" href="#part'+i+'">'+label+'</a>').join('');
  const quick='<a id="next" href="#part2">Anfahrt</a>';
  const main='<nav data-ts-menu>'+links+'</nav>'+quick;
  const focus=()=>ev(()=>document.activeElement.id||document.activeElement.className);
  const open=()=>ev(()=>!!document.querySelector(':popover-open'));
  const ready=()=>ev(()=>[document.querySelector('.ts-fold')?.hidden,[...document.links].filter(a=>a.offsetWidth).map(a=>a.id)]);
  const {fragment,css}=frame('portrait');
  const cover=fragment.replace(/(<nav [^>]+>).*?<\/nav>/,'$1'+links+'</nav>')
    .replace(/<h1 [^>]+>.*?<\/h1>/,'<h1 class="title">Haus</h1>');
  const room=css+'.ts-portrait .work{min-height:440px}';
  await size(390);
  await page(cover,room,'');
  assert.deepEqual((await ready())[1],['link0','link1','link2','link3']);
  await page(cover+quick,room);
  assert.deepEqual(await ready(),[false,['next']]);
  assert.equal(await expanded(),false);
  await key('Tab');
  assert.equal(await focus(),'ts-fold');
  await key('Enter');
  assert.equal(await open(),true);
  assert.equal(await expanded(),true);
  // A wide link won't fit between the right trigger and this picture.
  assert.equal(await ev(()=>document.querySelector(':popover-open').hasAttribute('data-rail')),false);
  await key('Tab');
  assert.equal(await focus(),'link0');
  await key('Escape');
  assert.equal(await focus(),'ts-fold');
  assert.equal(await open(),false);
  await key('Enter');
  for(const id of ['link0','link1','link2','link3','next']){
    await key('Tab');assert.equal(await focus(),id);
  }
  assert.equal(await open(),false);
  await ev(()=>document.querySelector('.ts-fold').focus());
  await key('Enter');await key('Tab');
  await size(1200);
  assert.deepEqual(await ready(),[true,['link0','link1','link2','link3','next']]);
  assert.ok(['link0','link1','link2','link3'].includes(await focus()));
  await size(390);
  assert.equal(await focus(),'ts-fold');
  for(const side of ['left','right']){
    const crop=side==='right'?room:room+'.ts-portrait{grid-template-columns:fit-content(32vw) 1fr;grid-template-areas:"menu work" "title title" "context context" "action action"}.ts-portrait>.menu{justify-self:start}.ts-portrait>.work{margin-left:0}';
    await page(cover.replace('Preis &amp; Anfrage','Preise'),crop);
    await ev(()=>document.querySelector('.ts-fold').click());
    const rail=await ev(()=>{
      const p=document.querySelector(':popover-open'),r=p.getBoundingClientRect(),photo=document.querySelector('.work').getBoundingClientRect();
      return [p.dataset.rail,r.right<=photo.left||r.left>=photo.right,p.scrollWidth===p.clientWidth];
    });
    assert.deepEqual(rail,[side,true,true]);
  }
  console.log('ok - native expanded state, real tab order, Escape, Tab away, rotation and a clear side strip');

  const row='nav{display:flex;flex-wrap:wrap;gap:1.2em;align-items:center;padding:1rem}';
  const keep='<a id="home" href="#start" rel="home">Haus</a>';
  await page(main.replace(links,keep+links),row);
  assert.deepEqual(await ready(),[false,['home','next']]);
  const last=links.replace('id="link3"','id="link3" data-ts-keep').replace('Preis &amp; Anfrage','Kontakt');
  // The enhancement reparents the links. Whichever element owns them,
  // the primary destination should still reach the edge of a wide menu.
  await size(1366);
  for(const js of ['',menuJS]){
    await page('<section class="ts-script"><nav class="menu" data-ts-menu>'+keep+last+
      '</nav><h1 class="title">Haus</h1><p class="context">Unterkunft</p>'+
      '<div class="work">Foto</div><div class="action">Besuchen</div></section>',frame('script').css,js);
    assert(await ev(()=>{
      const box=s=>document.querySelector(s).getBoundingClientRect();
      return Math.abs(box('nav').right-box('#link3').right)<1&&
        Math.abs(box('h1').left-box('.context').left)<1&&Math.abs(box('h1').left-box('.action').left)<1;
    }),'link at the free edge and introduction on a shared line');
  }
  const mark='<span data-ts-home>Haus August</span>';
  await size(410);
  await page(main.replace(links,mark+last),row);
  assert.deepEqual(await ready(),[false,['link3','next']]);
  assert.deepEqual(await ev(()=>{
    const nav=document.querySelector('nav'),btn=nav.querySelector('button');
    window.contact=nav.querySelector('#link3');
    return [!!nav.querySelector(':scope > [data-ts-home]'),btn.innerText,nav.querySelectorAll('.ts-routes a').length];
  }),[true,'Menü',3]);
  await key('Tab');
  await key('Enter');
  for(const id of ['link0','link1','link2','link3']){
    await key('Tab');assert.equal(await focus(),id);
  }
  assert.equal(await open(),false);
  await size(260);
  assert.deepEqual(await ready(),[false,['next']]);
  assert.equal(await focus(),'ts-fold');
  await size(410);
  assert.equal(await ev(()=>document.querySelector('nav > #link3')===window.contact),true);
  await size(930);
  assert.deepEqual(await ready(),[true,['link0','link1','link2','link3','next']]);
  await size(390);
  await page('<nav data-ts-menu><a href="#a" id="a">Work</a><a href="#b" id="b">Studio</a></nav>'+quick,row);
  assert.deepEqual(await ready(),[true,['a','b','next']]);
  await page(main.replace(links,quick),row);
  assert.equal(await ev(()=>document.querySelector('.ts-fold')===null),true);
  await page(main.replace(links,'<ul><li>'+links+'</li></ul>'),row);
  assert.equal(await ev(()=>document.querySelector('.ts-fold')===null),true);
  await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await size(320,368);
  for(const where of ['top','bottom']){
    await page(main,row+'html{font-size:200%}nav{flex-direction:column;align-items:end;position:absolute;right:0;'+where+':0}');
    await ev(()=>document.querySelector('.ts-fold').click());
    const report=await ev(()=>{
      const p=document.querySelector(':popover-open'),r=p.getBoundingClientRect();
      return [p.hasAttribute('data-up'),r.left>=0,r.top>=0,r.right<=innerWidth,r.bottom<=innerHeight,
        p.scrollWidth<=p.clientWidth,p.scrollHeight>p.clientHeight,p.getAnimations().length];
    });
    assert.deepEqual(report,[where==='bottom',true,true,true,true,true,true,0]);
    for(const type of ['mousePressed','mouseReleased'])await call('Input.dispatchMouseEvent',{type,button:'left',x:3,y:165,clickCount:1});
    assert.equal(await open(),false);
  }
  console.log('ok - keep home, simple pairs, complex navigation, limited height, 200% text, motion preference and outside click');
  await size(360);
  await page(main+'<div style="height:150vh"></div><section tabindex="-1" id="part2">Anreise</section>',
    row+'nav{flex-direction:column}');
  await key('Tab');await key('Enter');
  for(let i=0;i<3;i++)await key('Tab');
  assert.equal(await focus(),'link2');
  await key('Enter');
  await settle();
  assert.equal(await open(),false);
  assert.equal(await focus(),'part2');
  assert.equal(await ev(()=>scrollY>0),true);
  console.log('ok - activation lands at the original section with focus');
}

if(!process.argv.includes('--no-browser'))await pictureLab(browser);
