// Check review hints in the same Chrome world and at the same sizes as the
// rest of look. Site text must never appear in the report.
import assert from 'node:assert/strict';
import { checkArtwork } from '../../skills/taste-skill/scripts/lib/look-art.mjs';

export async function inspectArtwork(call, frameId) {
  const see=async(markup,kind='site',width=1440)=>{
    await call('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:false});
    const html='<!doctype html><meta charset="utf-8"><style>body{margin:0}*{box-sizing:border-box}</style>'+markup;
    await call('Page.setDocumentContent',{frameId,html});
    const expression='Promise.all(Array.from(document.images,i=>i.decode())).then(()=>('+checkArtwork.toString()+')('+JSON.stringify(kind)+'))';
    const reply=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
    assert(!reply.exceptionDetails,reply.exceptionDetails?.exception?.description);
    const notes=reply.result.value;
    assert(!JSON.stringify(notes).includes('Private'));
    assert(notes.every(n=>n.level==='review'&&/^scroll \d+px$/.test(n.where)));
    return notes.map(n=>n.code);
  };
  const host='<div style="font:21px Arial;writing-mode:vertical-rl">Private project name</div>';
  assert.deepEqual(await see(host),['sideways-copy']);
  assert.deepEqual(await see(host,'site',390),['sideways-copy']);
  assert.deepEqual(await see(host,'dashboard'),[]);
  assert.deepEqual(await see(host.replace('Private project name','美術館の展覧会へようこそ')),[]);
  assert.deepEqual(await see('<div style="display:none">'+host+'</div>'),[]);
  assert.deepEqual(await see('<div style="transform:translate(100px,0) rotate(90deg);transform-origin:top left;width:max-content">Private project name</div>'),['sideways-copy']);
  const rule='<div aria-hidden="true" style="height:600px;background:black;width:1px"></div>';
  const grid=a=>'<div style="display:flex;justify-content:space-evenly">'+a.repeat(3)+'</div>';
  assert.deepEqual(await see(grid(rule)),['vertical-rules']);
  assert.deepEqual(await see(grid(rule),'site',390),['vertical-rules']);
  assert.deepEqual(await see(grid(rule.replace('aria-hidden="true"','role="separator" tabindex="0"'))),[]);
  assert.deepEqual(await see('<div style="margin-left:40px">'+rule+'</div>'),[]);
  assert.deepEqual(await see('<div role="img">'+grid(rule)+'</div>'),[]);
  const border='<div style="height:560px;border-left:1px solid;width:22vw">Private</div>';
  assert.deepEqual(await see(grid(border)),['vertical-rules']);
  assert.deepEqual(await see(grid(border.replace('border-left','border'))),[]);
  assert.deepEqual(await see('<style>.plan{position:relative;height:70vh}.plan::before,.plan::after{content:"";position:absolute;top:0;left:34%;width:1px;height:100%;background:#000}.plan::after{left:66%}</style><main class="plan"></main>'),['vertical-rules']);
  const selector=border.replace('Private','<button aria-pressed="false">Private</button>');
  assert.deepEqual(await see(grid(selector),'software'),[]);
  assert.deepEqual(await see(grid(border.replace('Private','<button>Private</button>')),'software'),['vertical-rules']);
  assert.deepEqual(await see(grid(selector)+grid(rule),'software'),['vertical-rules']);
  const img='<img alt="Private picture" style="width:100px;height:540px;object-fit:cover" src="data:image/svg+xml,'+
    encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="900" height="600"/>')+'">';
  assert.deepEqual(await see(grid(img)),['photo-slits']);
  assert.deepEqual(await see(img),[]);
  assert.deepEqual(await see(grid(img.replace('cover','contain'))),[]);
  assert.deepEqual(await see(grid(img.replace('100px','400px'))),[]);
  const still=img.replace('100px','330px').replace('540px','370px');
  const pair=(content,mask='hidden')=>'<section style="width:100%;overflow:'+mask+'"><div style="width:max-content;display:flex;gap:12px">'+content+'</div></section>';
  assert.deepEqual(await see(pair(still+still),'portfolio',390),['photo-edge']);
  assert.deepEqual(await see(pair(still+still).replace('gap:12px','gap:12px;transform:translateX(-294px)'),'site',390),['photo-edge']);
  assert.deepEqual(await see(pair(still+still,'clip'),'site',390),['photo-edge']);
  assert.deepEqual(await see(pair(still+still,'auto'),'site',390),[]);
  assert.deepEqual(await see(pair(still+still),'dashboard',390),[]);
  assert.deepEqual(await see(pair(still+still),'site',1440),[]);
  assert.deepEqual(await see(pair(still+still).replace('<section','<section aria-roledescription="carousel"'),'site',390),[]);
  assert.deepEqual(await see(pair(still+still.replace('cover','contain')),'site',390),[]);
  assert.deepEqual(await see(pair(still+still.replace('370px','115px')),'site',390),[]);
  assert.deepEqual(await see(pair(still.replace('330px','555px')),'site',390),[]);
  assert.deepEqual(await see(pair(still+still).replaceAll('330px','250px'),'site',390),[]);
  assert.deepEqual(await see(pair(still+still).replaceAll('330px','378px'),'site',390),[]);
  const code='<section style="height:68vh"><pre style="height:270px;max-width:560px">Private code</pre></section>';
  assert.deepEqual(await see(code.repeat(2),'software'),[]);
  assert.deepEqual(await see(code.repeat(3),'software'),['repeat-code']);
  assert.deepEqual(await see(code.repeat(3),'portfolio'),[]);
  assert.deepEqual(await see('<article>'+code.repeat(3)+'</article>','software'),[]);
  assert.deepEqual(await see('<nav role="doc-toc"></nav>'+code.repeat(3),'software'),[]);
  assert.deepEqual(await see(code.repeat(3).replace('<pre ','<pre hidden '),'software'),[]);
  {
    const rule='linear-gradient(to right,#bbb 1px, transparent 1px)';
    const wall='<section style="height:61vh;background-image:'+rule+';background-size:20% 100%"></section>';
    assert.deepEqual(await see(wall),['vertical-rules']);
    assert.deepEqual(await see(wall,'place',390),['vertical-rules']);
    assert.deepEqual(await see(wall,'dashboard'),[]);
    assert.deepEqual(await see(wall.replace(rule,'repeating-linear-gradient(90deg,black 2px,transparent 2px,transparent 110px)').replace('20%','100%')),['vertical-rules']);
    assert.deepEqual(await see('<style>header::before{content:"";position:absolute;inset:0;background:'+rule+';background-size:18%}</style><header style="height:85vh"></header>'),['vertical-rules']);
    for(const piece of [
      wall.replace('20%','2%'),wall.replace('20%','100%'),wall.replace('right','bottom'),
      wall.replace('20% 100%','20% 100%;background-repeat:no-repeat'),
      wall.replaceAll('1px','8px'),wall.replace('transparent 1px','transparent 89px'),'<figure>'+wall+'</figure>'
    ])assert.deepEqual(await see(piece),[]);
    const opening=img.replace('100px','100vw').replace('540px','100vh');
    const pitch='<section style="height:60vh"><h2>Private title</h2><p>An explanation of the entire project. Some more information about it.</p></section>';
    assert.deepEqual(await see(opening+pitch.repeat(3)),['lost-subject']);
    assert.deepEqual(await see(opening+pitch.repeat(3),'portfolio',390),['lost-subject']);
    assert.deepEqual(await see(opening+pitch.repeat(3),'software'),[]);
    assert.deepEqual(await see(opening+pitch.repeat(3),'dashboard'),[]);
    for(const piece of [
      pitch.repeat(4),opening+pitch.repeat(2),opening+pitch.repeat(4).replaceAll('60vh','25vh'),
      opening+pitch.repeat(3).replaceAll('<h2>','<h2 style="font-size:10vw">'),
      opening+pitch+pitch.replace('</p>','</p>'+still)+pitch,
      opening+pitch+pitch.replace('</p>','</p><form></form>')+pitch,
      opening+pitch+pitch.replace('</p>','</p><input type="range">')+pitch,
      opening+pitch+pitch.replace('</p>','</p><div style="font-size:260px">Aa</div>')+pitch,
      opening+pitch+pitch.replace('</p>','</p><button>Next print</button>')+pitch,
      opening+pitch+pitch.replace('</p>','</p><p contenteditable="true">Try the type</p>')+pitch,
      opening+pitch+pitch.replace('</p>','</p><svg width="500" height="180"></svg>')+pitch,
      opening+pitch+pitch.replace('height:60vh','height:60vh;background-image:url(data:,x)')+pitch,
      opening+'<article>'+pitch.repeat(4)+'</article>',
      opening+pitch.repeat(4).replaceAll('<p>','<details><summary>Private</summary></details><p>')
    ])assert.deepEqual(await see(piece),[]);
    console.log('ok - repeated background guides and runs of copy below a large photograph');
  }
  console.log('ok - upright type, dividers, photo crops and repeated code with controls and phone checks');
}
