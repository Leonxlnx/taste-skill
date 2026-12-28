// Run on a real export in the same offline session as the other gallery layouts.
import assert from 'node:assert/strict';

export async function checkExchange({ev,paint,media,size,click,key,text,alt}){
  const main='.ts-prints button:first-child',next='.ts-prints button:nth-child(2)';
  const state=()=>ev(()=>{
    const tray=document.querySelector('.ts-tray'),label=tray.querySelector('.ts-selected');
    return [
      ...[...tray.querySelectorAll('.ts-prints button')].map(b=>[
        b.getAttribute('aria-label'),b.firstElementChild.getAttribute('src')
      ]),
      label.querySelector('b').textContent,label.querySelector('small')?.textContent||''
    ];
  });
  const a=['Window','work-1.webp'],b=['Pond','work-2.webp'],c=['Bench','work-3.webp'];
  assert.equal(await ev(()=>document.querySelector('.ts-tray').getAttribute('aria-label')),text);
  assert.deepEqual(await state(),[a,b,c,'Window','D’Orsay']);
  await media(false);
  await ev(async()=>{
    await Promise.all([...document.querySelectorAll('.ts-prints img')].map(img=>img.decode()));
  });
  await paint();
  // Check real keyframes in the click task. Both crops must keep their
  // proportions. A reverse starts here, before either animation settles.
  const films=await ev(s=>{
    const button=document.querySelector(s);
    button.focus();button.click();
    return document.getAnimations().map(anim=>{
      anim.pause();anim.currentTime=anim.effect.getTiming().duration*.5;
      const frames=anim.effect.getKeyframes();
      return frames.length>2 && frames.every(frame=>{
        const m=new DOMMatrixReadOnly(frame.transform);
        return m.a>0 && Math.abs(m.a-m.d)<.00001 && frame.clipPath.startsWith('inset(');
      });
    });
  },next);
  assert.deepEqual(films,[true,true]);
  assert.deepEqual(await state(),[b,a,c,'Pond','']);
  await click(next);
  assert.deepEqual(await state(),[a,b,c,'Window','D’Orsay']);
  assert(await ev(s=>document.activeElement.matches(s),next));
  await media(true);await paint();
  assert.equal(await ev(()=>document.getAnimations().length),0);

  // Hold a slow image through A, B, A, then fail only the latest request.
  const late=await ev(async()=>{
    const [main,a,b]=document.querySelectorAll('.ts-prints button');
    const img=a.firstElementChild,wait=[],fail=document.querySelector('.ts-error');
    Object.defineProperty(img,'complete',{value:false,configurable:true});
    img.decode=()=>new Promise((resolve,reject)=>wait.push({resolve,reject}));
    a.click();b.click();a.click();
    wait[0].resolve();await Promise.resolve();
    const busy=a.hasAttribute('aria-busy');
    wait[1].reject(new Error('test'));await Promise.resolve();
    const failed=!!fail.textContent && !a.hasAttribute('aria-busy');
    delete img.complete;delete img.decode;
    return [busy,failed,main.getAttribute('aria-label')];
  });
  assert.deepEqual(late,[true,true,'Bench']);
  assert.deepEqual(await state(),[c,b,a,'Bench','Editor']);
  await click(next);
  assert.deepEqual(await state(),[b,c,a,'Pond','']);
  assert.equal(await ev(()=>document.querySelector('.ts-error').textContent),'');
  await click('.ts-prints button:last-child');
  await ev(s=>document.querySelector(s).focus(),main);
  await click(main);
  assert.deepEqual(await ev(()=>[document.querySelector('dialog').open,
    document.querySelector('dialog img').alt]),[true,alt]);
  await key('Escape');await paint();
  assert(await ev(s=>document.activeElement.matches(s)&&!document.querySelector('dialog').open,main));

  for(const width of [320,390,671,672,1360]){
    await size(width);
    for(const font of [16,32]){
      await ev(n=>{document.documentElement.style.fontSize=n+'px';},font);
      await paint();
      const bounds=await ev(s=>{
        const tray=document.querySelector('.ts-tray');
        const fit=()=>[tray.offsetHeight,...[...tray.querySelectorAll('.ts-prints button')].map(el=>{
          const {x,y,width,height}=el.getBoundingClientRect();
          return [x,y,width,height];
        })];
        const before=fit();
        document.querySelector(s).click();
        const d=document.documentElement;
        return [before,fit(),d.scrollWidth<=d.clientWidth+1,document.getAnimations().length];
      },next);
      const [before,after,fits,playing]=bounds;
      assert.deepEqual(after,before,'exchange moved at '+width+'px');
      assert(fits && !playing);
      assert(after.slice(1).every(([x,,w,h])=>x>=0 && w>=40 && h>=40 && x+w<=width+1));
    }
  }
}
