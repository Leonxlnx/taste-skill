// node tests/gradient.mjs [--no-browser]. Verify the pixels we ship, including
// the edge of every reserved rectangle, independently of the editor display.
import { inlineProgram } from './lib/inline-program.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { crc32, inflateSync } from 'node:zlib';
import { Script } from 'node:vm';
import fs from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runCheck } from './run-check.mjs';
import { startChrome, openTab } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { positions } from '../skills/taste-skill/scripts/lib/style-catalogue.mjs';
import { contactSheet, stops } from '../skills/taste-skill/scripts/lib/lens-sheet.mjs';
import { paintTools } from '../skills/taste-skill/scripts/lib/paint-engine.mjs';
import { forms, paint, reserve, shading, swatches, surfaceCSS } from '../skills/taste-skill/scripts/lib/gradient-engine.mjs';

const root = fs.mkdtempSync(join(process.env.TASTE_SKILL_TMP || tmpdir(), 'taste-gradient-'));
const cli = fileURLToPath(new URL('../skills/taste-skill/scripts/gradient.mjs', import.meta.url));
const file = name => join(root,'.taste-skill','gradient','study',name);
const get = name => fs.readFileSync(file(name));
const colors = ['14212c','057e70','e09652','f8eab9'];
const settings = { colors, angle:301, at:'low-left', ink:'auto', shape:'pleat', focus:null, grain:3, seed:44 };
const call = async (args, status=0) => {
  // A local picture starts Chrome, which can take 60 s on its own.
  const r = await runCheck([cli,...args],root,args.includes('--image')?150000:40000);
  assert.equal(r.status,status,[args.join(' '),r.stderr,r.error].join('\n'));
  return r.stdout+r.stderr;
};
function contrast({ink,matte}) {
  const [r,g,b] = matte.map(x => x <= 10 ? x/3294.6 : ((x/255+.055)/1.055)**2.4);
  const y=.2126*r+.7152*g+.0722*b+.05;
  return ink==='#ffffff'?1.05/y:y/.05;
}

function checkArea({bytes,width,height,safe}) {
  const [l,t,r,b] = safe.rect;
  assert(l<r && t<b && [l,t,r,b].every(v=>v>=0&&v<=100));
  const actual = contrast(safe);
  assert(actual>=4.5 && actual>=safe.contrast-1e-10 && actual-safe.contrast<.011);
  const [red,green,blue]=safe.matte;
  for(let y=Math.floor(t*height/100); y<Math.ceil(b*height/100); y++) {
    for(let x=Math.floor(l*width/100); x<Math.ceil(r*width/100); x++) {
      const i=4*(y*width+x);
      if(bytes[i]!==red || bytes[i+1]!==green || bytes[i+2]!==blue || bytes[i+3]!==255)
        assert.fail('Unexpected color under text at '+x+','+y);
    }
  }
}

function checkLibrary() {
  const ends = swatches(['ff0000','00ff00','0000ff']);
  assert.deepEqual([...ends.slice(0,3)],[255,0,0]);
  assert.deepEqual([...ends.slice(3072,3075)],[0,255,0]);
  assert.deepEqual([...ends.slice(-3)],[0,0,255]);
  const hashes = new Set();
  for(const [index,shape] of forms.entries()) {
    for (const seed of [0,11,2147483648,4294967295]) {
      const o = { ...settings,shape,seed,angle:seed%360,at:'none',grain:0 };
      const sample = shading(o);
      for(let x=-2;x<=2;x+=.05)for(let y=-2;y<=2;y+=.05)
        assert(Number.isFinite(sample(x,y)),shape);
      const {safe,bytes} = paint(o,230,139);
      assert.equal(safe,null);
      assert.deepEqual(bytes,paint(o,230,139).bytes);
      assert(new Set(bytes).size>65,shape+' has too little color variation');
      hashes.add(createHash('sha256').update(bytes).digest('hex'));
    }
    const ink=['auto','dark','light'][index%3];
    for(const at of Object.keys(positions)) {
      const o={ ...settings,shape,at,ink,grain:8,focus:[0,100] };
      checkArea(paint(o,201,125));
      checkArea(paint(o,87,192));
    }
  }
  assert.equal(hashes.size,forms.length*4);
  for (const ink of ['auto','dark','light']) for (let n=0;n<256;n++) {
    const safe=reserve({at:'high-center',ink,colors:[n.toString(16).padStart(2,'0').repeat(3),'dbeaff']},false);
    assert(contrast(safe)>=4.5);
  }
  assert(!surfaceCSS({...settings,at:'none'}).includes('--ink'));
  assert.match(surfaceCSS(settings),/--ink-left: 5%;/);
}

// Read the simple truecolor PNG stream and compare every channel with the
// uncompressed field. The alpha channel must be opaque throughout.
function decode(view,report,expected) {
  const png=get(view+'.png');
  const {width:w,height:h,safe,bytes:length} = report.views[view];
  const field=expected??paint(report.recipe,w,h);
  assert.deepEqual(safe,field.safe);
  assert.equal(png.length,length);
  assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  const types=[];
  for(let p=8;p<png.length;){
    const len=png.readUInt32BE(p);
    const type=png.toString('ascii',p+4,p+8);
    const data=png.subarray(p+8,p+8+len);
    assert.equal(crc32(png.subarray(p+4,p+8+len)),png.readUInt32BE(p+8+len));
    types.push(type);
    if(type==='IHDR'){
      assert.equal(data.readUInt32BE(),w);
      assert.equal(data.readUInt32BE(4),h);
      assert.deepEqual([...data.slice(8)],[8,2,0,0,0]);
    }
    if(type==='IDAT'){
      const rows=inflateSync(data);
      assert.equal(rows.length,h*(w*3+1));
      let i=0, cursor=0;
      for(let y=0;y<h;y++) {
        assert.equal(rows[i++],1);
        const previous=[0,0,0];
        for(let x=0;x<w;x++){
          for(let c=0;c<3;c++){
            previous[c]=(previous[c]+rows[i++])%256;
            if(previous[c]!==field.bytes[cursor++])assert.fail('Incorrect PNG at '+x+','+y);
          }
          if(field.bytes[cursor++]!==255)assert.fail('unexpected transparency');
        }
      }
    }
    p+=len+12;
  }
  assert.deepEqual(types,['IHDR','sRGB','IDAT','IEND']);
  if(safe)checkArea(field);
}

async function sheets(arg) {
  const tools=paintTools();
  const samples=['efdab0','fbffff','263542','9a3491','4b2a25','336492'].map(hex=>({color:'#'+hex,share:1/6,reach:.4}));
  const dark=stops(samples,tools,'dark');
  assert.equal(dark.length,5);
  assert.deepEqual(stops(samples,tools,'light'),dark.slice().reverse());
  assert(dark.every(code=>samples.some(s=>s.color==='#'+code)));
  assert.throws(()=>stops(samples.slice(0,1),tools,'auto'));
  const check=JSON.parse(await call([arg,'--at','high-center','--sheet','--seed','44','--json']));
  const {image,report}=contactSheet({forms,paint},{...settings,at:'high-center',angle:0,grain:0});
  assert.deepEqual(check,report);
  assert.deepEqual(check,JSON.parse(get('sheet.json')));
  assert.deepEqual(check.order.flat(),forms);
  assert.equal(forms.length,16);
  assert.equal(new Set(forms).size,forms.length);
  assert.deepEqual(fs.readdirSync(file('')).sort(),['sheet.json','sheet.png']);
  assert(!('shape' in report.options));
  const {width,height,bytes}=image;
  for(let i=0;i<forms.length;i++){
    const left=350*(i%4),top=176*Math.floor(i/4);
    for(const [x,w] of [[left,256],[left+260,74]]){
      const o={...report.options,shape:forms[i]};
      const expected=paint(o,w,160);
      for(const row of [0,42,99,159]){
        const at=((top+row)*width+x)*4;
        assert.deepEqual(bytes.subarray(at,at+4*w),expected.bytes.subarray(row*w*4,(row+1)*w*4));
      }
    }
  }
  decode('sheet',{views:{sheet:{width,height,bytes:get('sheet.png').length}}},image);
}

async function interact(html) {
  const browser = startChrome({ args: ['--disable-gpu', '--disable-extensions', '--disable-background-networking'] });
  try {
    await browser.ready;
    const tab = await openTab(browser);
    const errors = [];
    browser.on(({ method, params }) => {
      if (method === 'Runtime.exceptionThrown') errors.push(params.exceptionDetails.text);
      if (method === 'Network.requestWillBeSent' && /^https?:/.test(params.request.url)) errors.push('remote request');
    });
    await tab.call('Runtime.enable');
    await tab.call('Network.enable');
    await tab.call('Network.emulateNetworkConditions', {
      offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0
    });
    const resize = width => tab.call('Emulation.setDeviceMetricsOverride', {
      width, height: 900, deviceScaleFactor: 1, mobile: width < 600
    });
    await resize(1280);
    const { frameTree } = await tab.call('Page.getFrameTree');
    await tab.call('Page.setDocumentContent', { frameId: frameTree.frame.id, html });
    const out=await tab.evaluate(async()=>{
      const $=id=>document.getElementById(id);
      const wait=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
      const change=(id,value,event='change')=>{
        $(id).value=value; $(id).dispatchEvent(new Event(event,{bubbles:true}));
      };
      const form=$('palette');
      const states=[];
      await wait();
      const seed=$('seed').textContent;
      $('vary').click();await wait();
      const varied=$('seed').textContent!==seed;
      $('reset').click();await wait();
      const first=$('recipe').value;
      $('outline').click();
      change('sample','<x-test>Title','input');
      change('at','high-right');
      change('angle',126,'input');
      change('y',29,'input');
      change('ink','dark');
      $('codes').open=true;
      change('color-list','no colors','input');
      form.requestSubmit();
      const invalid=!$('color-list').checkValidity();
      change('color-list','#338899, fff1f3, ed6611','input');
      form.requestSubmit();
      $('reverse').click();
      for(const b of $('shapes').children) {
        b.click(); await wait();
        states.push(b.getAttribute('aria-pressed')==='true'&&$('current').textContent===b.textContent&&
          $('recipe').value.includes('--shape '+b.textContent.toLowerCase()+' '));
      }
      // Keep the example stable when the gallery grows.
      [...$('shapes').children].find(b=>b.textContent.toLowerCase()==='prism').click();
      await wait();
      const edited=$('recipe').value;
      const marked=!!document.querySelector('.outline')&&!document.querySelector('x-test')&&
        $('wide').nextElementSibling.textContent==='<x-test>Title';
      const blobs=[],files=[];
      HTMLAnchorElement.prototype.click=function(){files.push(this.download)};
      URL.createObjectURL=blob=>{blobs.push(blob);return 'blob:null/test'};
      // Hold the encoder open. Rerenders and a stale second click must not
      // start another request. A failed export can be retried.
      const button=$('export'), encode=HTMLCanvasElement.prototype.toBlob;
      let complete, requests=0;
      HTMLCanvasElement.prototype.toBlob=fn=>{complete=fn;requests++};
      $('file').value='phone';
      button.focus();
      button.click();
      const pending=[button.disabled,button.getAttribute('aria-busy')];
      change('angle',126,'input');
      for(let n=0;n<150&&!complete;n++)await wait();
      const stillBusy=button.disabled;
      button.click();
      complete(null);await wait();
      const failed=!button.disabled&&$('status').textContent.includes('failed')&&
        button.getAttribute('aria-busy')!=='true';
      complete=null;
      button.click();
      for(let n=0;n<150&&!complete;n++)await wait();
      for(const input of $('colors').children){
        input.value='#cccccc';input.dispatchEvent(new Event('input'));
      }
      await wait();complete(null);await wait();
      const blocked=button.disabled&&$('status').textContent.includes('different');
      change('color-list','ed6611,fff1f3,338899','input');
      form.requestSubmit();await wait();
      HTMLCanvasElement.prototype.toBlob=encode;
      const progress={pending,stillBusy,failed,blocked,requests};
      for(const v of ['wide','phone','css']){
        $('file').value=v; $('export').click();
        for(let n=0;n<150&&$('status').textContent.includes('Preparing');n++)await wait();
      }
      const decoded=[];
      for(const b of blobs.slice(0,2)){
        const image=await createImageBitmap(b);
        decoded.push([image.width,image.height]);
        image.close();
      }
      const sameCSS=blobs.length===3&&await blobs[2].text()===$('css').value;
      $('reset').click();await wait();
      const restored=$('recipe').value===first;
      change('at','none');await wait();
      const off=$('ink').disabled&&$('wide').nextElementSibling.hidden;
      return {progress,varied,edited,states,invalid,marked,files,decoded,sameCSS,restored,off};
    });
    assert.deepEqual(out.progress,{pending:[true,'true'],stillBusy:true,failed:true,blocked:true,requests:2});
    assert(out.varied && out.invalid && out.marked && out.sameCSS && out.restored && out.off,JSON.stringify(out));
    assert.equal(out.states.length,forms.length);
    assert(out.states.every(Boolean));
    assert.match(out.edited,/ed6611,fff1f3,338899 --shape prism .*--angle 126 --focus 69,29 --at high-right --ink dark/);
    assert.deepEqual(out.files,['wide.png','phone.png','surface.css']);
    assert.deepEqual(out.decoded,[[1440,900],[780,1688]]);
    for (const w of [1200, 980, 831, 790, 651, 390, 320]) {
      await resize(w);
      assert(await tab.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'editor overflow at '+w);
    }
    assert.deepEqual(errors,[]);
  } finally { await browser.close(); }
}

try {
  assert.match(await call(['--help']),/--shape/);
  const arg=colors.join(',');
  for (const args of [
    [],['000000'],['888888,888888'],['abcdef,ff00ee,html'],['abc123,ff00ee,</script>'],
    [arg,'--seed','-1'],[arg,'--angle','360'],[arg,'--grain','9'],[arg,'--seed','4294967296'],
    [arg,'--ink','light'],[arg,'--at','__proto__'],[arg,'--shape','constructor'],[arg,'--name','..'],
    [arg,'--sheet','--large'],[arg,'--shape','rim','--sheet'],[arg,'--image','a.jpg'],
    ['--image','https://example.org/a.jpg'],['--image','missing.png'],[arg,'--focus','5,101'],[arg,'--focus',',1'],[arg,'--focus','2,3,4']
  ]) assert.match(await call(args,1),/gradient:/);
  assert(!fs.existsSync(join(root,'.taste-skill')));
  const elsewhere=join(root,'elsewhere');
  fs.mkdirSync(elsewhere);
  fs.symlinkSync(elsewhere,join(root,'.taste-skill'),process.platform==='win32'?'junction':'dir');
  await call([arg],1);
  assert.deepEqual(fs.readdirSync(elsewhere),[]);
  fs.unlinkSync(join(root,'.taste-skill'));
  checkLibrary();
  await sheets(arg);
  console.log('ok - all gradient shapes, eight text positions, both orientations, ink, CLI and link guards');
  const args=[arg,'--angle','301','--at','low-left','--shape','pleat','--grain','3','--seed','44','--json'];
  const report=JSON.parse(await call(args));
  assert.deepEqual(report.recipe,settings);
  assert.deepEqual(report,JSON.parse(get('gradient.json')));
  decode('wide',report);decode('phone',report);
  const html=get('index.html').toString('utf8');
  const script=inlineProgram(html);
  new Script(script);
  assert(html.includes('sha256-'+createHash('sha256').update(script).digest('base64')));
  assert.equal(get('surface.css').toString('utf8'),surfaceCSS(settings));
  const files=fs.readdirSync(file('')).map(name=>[name,get(name)]);
  assert.deepEqual(report,JSON.parse(await call(args)));
  for(const [name,bytes] of files)assert.deepEqual(get(name),bytes,name);
  console.log('ok - reproducible editor, CSS and pixel-exact, checksummed PNG exports');
  if(!process.argv.includes('--no-browser')){
    const privateName=join(root,'local only.png');
    fs.copyFileSync(file('wide.png'),privateName);
    const photo=JSON.parse(await call(['--image',privateName,'--sheet','--at','mid-right','--ink','dark','--seed','2','--json']));
    assert(photo.options.colors.length>=2&&photo.options.colors.length<=5);
    assert(photo.options.colors.every(c=>/^[a-f0-9]{6}$/.test(c)));
    assert(!get('sheet.json').includes('local only'));
    assert.equal(photo.options.at,'mid-right');
    await interact(html);
    console.log('ok - color edits, new variation, reset, all forms, text proof, in-memory exports and seven widths');
  }
} finally {
  fs.rmSync(root,{recursive:true,force:true,maxRetries:3});
}
