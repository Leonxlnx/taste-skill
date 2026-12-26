// Load only pages generated from this test's fixture in a temporary folder.
import assert from 'node:assert/strict';
import { checkEditorPolicy } from './lib/inline-program.mjs';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { runCheck } from './run-check.mjs';
import { picture } from './fixture-picture.mjs';
import { exposedLabels } from './lib/preview-surfaces.mjs';
import { pictureLab } from '../skills/taste-skill/scripts/lib/style-picture.mjs';

const root=mkdtempSync(join(process.env.TASTE_SKILL_TMP||tmpdir(),'taste-editors-'));
const image='study.png';
const cases={
  aperture:[image,'--box','25,32,79,69','--mode','light','--fill','hull'],
  button:['Book tickets','--href','#tickets'],
  cast:['Drift','--material','chrome','--motion'],
  gradient:['121d21,046c74,66d8bf,faf8bf','--shape','fold','--seed','5'],
  ink:['--editor'],
  layout:[image,'--keep','42,20,56,82','--title','Field work','--at','low-left,low-right,mid-left'],
  mascot:['--from','moth','--seed','53'],
  paint:[image,'--title','Drift'],
  poster:['Drift','--figure','hoopoe'],
  sign:['Drift','--cut','block','--motion','--align','left'],
  story:['portfolio','horizon','--task','built','--seed','17'],
  style:['site','Concert','--from','register','--start','--type','--title','Shift','--seed','9',
    '--kinetic','161529,fffbef,ff482c','--sheet']
};

// Check what each emitted page actually grants before opening it.
// Each editor has one inline program. Keep the image, font, worker
// and iframe exceptions local to the tools that need them.
function checkPolicy(path,html){
  const [tool,kind]=path.split('/');
  const image='img-src data:', blob=image+' blob:', font='font-src data:';
  const resources={
    aperture:[blob], button:[], cast:[image,font,'worker-src blob:'], gradient:[],
    ink:[blob,font], layout:[image,font], mascot:[], paint:[image], poster:[image,font],
    sign:[], story:[blob], start:kind==='sheet'?[image]:[blob,font,"frame-src 'self'"]
  };
  checkEditorPolicy(html,resources[tool],path);
}

async function build(){
  writeFileSync(join(root,image),picture(480,350));
  for(const [name,args] of Object.entries(cases)){
    const cli=fileURLToPath(new URL('../skills/taste-skill/scripts/'+name+'.mjs',import.meta.url));
    const r=await runCheck([cli,...args],root,90000);
    assert.equal(r.status,0,name+' '+(r.stderr||r.error||''));
  }
  const out=join(root,'.taste-skill');
  const pages=readdirSync(out,{recursive:true}).map(s=>s.replaceAll('\\','/'))
    .filter(s=>s.endsWith('/index.html')||s==='start/register/proof.html');
  for(const name of Object.keys(cases)){
    if(name!=='style')assert(pages.some(s=>s.startsWith(name+'/')),name);
  }
  assert(pages.includes('start/sheet/index.html')&&pages.includes('start/register/proof.html'));
  for(const path of pages)checkPolicy(path,readFileSync(join(out,path),'utf8').replace(/\r\n?/g,'\n'));
  return pages.map(path=>({path,url:pathToFileURL(join(out,path)).href}));
}

async function check({call,evaluate},pages){
  for(const {path,url} of pages){
    await call('Page.navigate',{url});
    for(let i=0;i<150;i++){
      if(await evaluate(u=>location.href===u&&document.readyState==='complete',url))break;
      await new Promise(resolve=>setTimeout(resolve,40));
    }
    assert.equal(await evaluate(()=>location.href),url);
    for(const width of [1188,390]){
      await call('Emulation.setDeviceMetricsOverride',{width,height:844,mobile:width<600,deviceScaleFactor:1});
      await evaluate(async()=>{
        await document.fonts.ready;
        await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
      });
      const labels=['header h1','main'];
      if(path.startsWith('cast/'))labels.push('body details summary');
      if(path.endsWith('/proof.html'))labels.push('#report','figcaption');
      if(path.startsWith('start/sheet/'))labels.push('article h2','.cap a','footer');
      assert.deepEqual(await evaluate(exposedLabels,labels),[],path+' at '+width);
    }
  }
}

try{
  const pages=await build();
  await pictureLab(tab=>check(tab,pages));
  console.log('ok - '+pages.length+' offline editors keep their text and backgrounds under host overrides at 1188 and 390 px');
}finally{
  rmSync(root,{recursive:true,force:true,maxRetries:3});
}
