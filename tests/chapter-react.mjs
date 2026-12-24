// Run node tests/chapter-react.mjs [--no-browser]. No application dependencies.
import assert from 'node:assert/strict';
import { chapterFiles } from '../skills/taste-skill/scripts/lib/chapter.mjs';
import { bindings } from '../skills/taste-skill/assets/continuity/chapter.mjs';
import { startChrome, openTab } from '../skills/taste-skill/scripts/lib/browser.mjs';
const names='register frieze cutaway planes passage field arc intertitle dial drawer album transfer reel prints drift track'.split(' ');
const cases=[];
for(const name of names){
  const files={...chapterFiles(name,'site',322),'sequence.txt':'Original.'};
  const source=files['chapter.js'];
  bindings(files);
  assert.equal(files['chapter.js'],source);
  assert.match(files['sequence.txt'],/^Original\.\nReact .*Chapter\.tsx/);
  assert(files['Chapter.tsx'].includes('data-taste-chapter="'+name+'"'));
  assert(files['Chapter.tsx'].includes('useEffect(()=>attach(root.current),[])'));
  assert.match(files['chapter-run.d.mts'],/\(\) => void/);
  assert(!files['chapter-run.mjs'].includes('document.querySelectorAll('));
  const module='data:text/javascript;base64,'+Buffer.from(files['chapter-run.mjs']).toString('base64');
  // Server import has no document, subscriptions or rendering side effects.
  const {attach}=await import(module);
  attach(null)();
  const html=files['chapter.html'].replace('<link rel="stylesheet" href="chapter.css">',
    '<style>'+files['chapter.css']+'</style>').replace('<script defer src="chapter.js"></script>','');
  assert(!html.includes('<script'));
  cases.push({name,module,html});
}
console.log('ok -',names.length,'scoped modules import before rendering');

if(!process.argv.includes('--no-browser')){
  const browser=startChrome();
  try{
    await browser.ready;
    const tab=await openTab(browser);
    await tab.call('Network.enable');
    await tab.call('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
    await tab.call('Emulation.setDeviceMetricsOverride',{width:1270,height:840,mobile:false,deviceScaleFactor:1});
    const {frameTree}=await tab.call('Page.getFrameTree');
    for(const {name,module,html} of cases){
      await tab.call('Page.setDocumentContent',{frameId:frameTree.frame.id,html});
      const result=await tab.evaluate(async url=>{
        const {attach}=await import(url);
        const a=document.querySelector('[data-taste-chapter]');
        const b=a.cloneNode(true);
        a.after(b);
        await Promise.all([...document.images].map(im=>im.decode()));
        const states=[];
        const snap=()=>states.push([a,b].map(n=>Number(n.hasAttribute('data-tc-mounted'))).join(''));
        const first=attach(a);
        snap();
        first();
        snap();
        const off=attach(a);
        const other=attach(b);
        attach(a)();
        first();
        snap();
        await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
        a.remove();
        off();
        snap();
        b.after(a);
        const last=attach(a);
        off();
        snap();
        other();
        snap();
        last();
        last();
        snap();
        return states;
      },module);
      assert.deepEqual(result,['10','00','11','01','11','10','00'],name);
    }
    await tab.close();
    console.log('ok - sibling isolation, repeated visits, removal and stale cleanup');
  }finally{await browser.close()}
}
