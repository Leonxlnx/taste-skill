// node tests/field/ink.mjs
// Test the exported fragment and the generated opening together, with a second
// picture in the enclosing section that must stay at rest.
import assert from 'node:assert/strict';
import { frame } from '../../skills/taste-skill/scripts/lib/frame-engine.mjs';
import { inkSource } from '../../skills/taste-skill/scripts/lib/ink-source.mjs';
import { pictureLab } from '../../skills/taste-skill/scripts/lib/style-picture.mjs';

function slot({fragment,css},panel,ink){
  const put=(s,k,v)=>s.replace(new RegExp('(class="'+k+'"[^>]*>)<!--.*?-->'),'$1'+v);
  const fields={
    work:panel,menu:'Shop',action:'<button class="ts-button">Try the inks</button>',
    title:'Ink',context:'Print a poster.'
  };
  let body=fragment;
  for(const [k,v] of Object.entries(fields))body=put(body,k,v);
  return '<!doctype html><meta charset="utf-8"><style>body{margin:0}'+ink+css+
    '.sample{width:3rem}</style><section>'+body+'<div class="sample">'+panel+'</div></section>';
}

await pictureLab(async({call,evaluate})=>{
  const {frameTree}=await call('Page.getFrameTree');
  const media=reduce=>call('Emulation.setEmulatedMedia',{features:[
    {name:'prefers-reduced-motion',value:reduce?'reduce':'no-preference'}
  ]});
  const proof=async()=>{
    return evaluate(async()=>{
      await Promise.all([...document.images].map(img=>img.decode()));
      const q=el=>document.querySelector(el);
      const box=el=>q(el).getBoundingClientRect();
      const p=box('.ts-ink'),work=box('.work');
      const [a,b]=[...q('.ts-ink').querySelectorAll('img')].map(img=>img.getBoundingClientRect());
      const btn=box('.ts-button');
      return {
        centered:Math.abs(p.left+p.right-work.left-work.right)<1,
        width:p.width,height:p.height,
        ratio:p.width/p.height,overflow:document.documentElement.scrollWidth>innerWidth,
        layers:[a,b].every(img=>img.width===p.width&&img.height===p.height&&img.left===p.left&&img.top===p.top),
        between:btn.top>=p.bottom&&p.top>=box('.title').bottom,
        at:[btn.left+btn.width/2,btn.top+btn.height/2]
      };
    });
  };
  for(const [w,h] of [[420,594],[640,200],[360,360]]){
    const stamp=await evaluate(({w,h})=>{
      const c=document.createElement('canvas');
      c.width=w;c.height=h;
      const ctx=c.getContext('2d');
      ctx.fillStyle='#ccc';ctx.fillRect(0,0,w,h);
      return c.toDataURL();
    },{w,h});
    const files=inkSource().files({w,h,layers:[stamp,stamp],print:stamp},
      {motion:true,alt:'A test patch of ink'});
    const panel=files['ink.html'].replace(/ink-[ab]\.png/g,stamp);
    const html=slot(frame('register'),panel,files['ink.css']);
    await call('Page.setDocumentContent',{frameId:frameTree.frame.id,html});
    for(const [width,height] of [[320,680],[390,844],[720,470],[768,1024],[1440,900]]){
      await call('Emulation.setDeviceMetricsOverride',{width,height,mobile:false,deviceScaleFactor:1});
      const view=await proof(),tag=JSON.stringify({w,h,width,height,...view});
      assert(!view.overflow&&view.centered&&view.layers&&view.between,tag);
      assert(view.width>92&&view.height<=height*.53+.5&&Math.abs(view.ratio-w/h)<.012,tag);
    }
    const [x,y]=(await proof()).at;
    const move=(x,y)=>call('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});
    const state=()=>evaluate(async()=>{
      const layers=[...document.querySelectorAll('.ts-ink > span')];
      const motion=el=>getComputedStyle(el).transform;
      layers.forEach(motion);
      await Promise.all(layers.flatMap(el=>el.getAnimations()).map(a=>a.finished));
      return layers.map(el=>motion(el)!=='none');
    });
    const still=[false,false,false,false];
    const shifted=[true,true,false,false];
    await media(false);
    await move(x,y);
    assert.deepEqual(await state(),shifted);
    await move(1,1);
    assert.deepEqual(await state(),still);
    await call('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
    await call('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
    assert(await evaluate(()=>document.activeElement.matches('.ts-button:focus-visible')));
    assert.deepEqual(await state(),shifted);
    await media(true);
    assert.deepEqual(await state(),still);
    await move(x,y);
    assert.deepEqual(await state(),still);
    await move(1,1);
    await media(false);
  }
  console.log('ok - 15 register proofs. Pointer, keyboard, reduced motion and a second print outside the opening');
});
