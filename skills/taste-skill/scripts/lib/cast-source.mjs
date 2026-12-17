// The CLI, local editor and exported script use the same coverage,
// projection and light chart. No user font or remote source is opened.
import './help.mjs';
import { readFileSync } from 'node:fs';
import { surface,imprint } from './cast-shape.mjs';
import { lightStudio } from './cast-light.mjs';
import { expose,lamp,mount,lightScript } from './cast-motion.mjs';

const paths=['poster/anybody','lettering/bricolage-grotesque','lettering/anton'];
export function castFonts(indexes) {
  return paths.map((path,i)=>{
    if(indexes&&!indexes.includes(i))return null;
    const read=file=>readFileSync(new URL('../../assets/'+path+'/'+file,import.meta.url));
    return {font:read('latin.woff2').toString('base64'),notice:read('OFL.txt').toString('utf8')};
  });
}

export function castTools(kit={}) {
  const finishes={
    chrome:['wide','#eaf1ff','#153bdb',24,91],
    lacquer:['rounded','#ec3116','#ffe3cc',71,100],
    glass:['solid','#087255','#d8fae8',83,117],
    wool:['condensed','#eae60f','#211f25',68,96]
  };
  // Bundled family, weight, tracking in thousandths, width master.
  const cuts={
    wide:[0,815,-10,122], solid:[0,805,-5,100], condensed:[0,810,8,79],
    rounded:[1,775,0], poster:[2,400,12]
  };
  function color(s) {
    if(typeof s!=='string'||!/^#?[\da-f]{6}$/i.test(s))throw Error('Use six hex digits for each color.');
    return '#'+s.slice(-6).toLowerCase();
  }
  function number(v,min,max,label) {
    if(typeof v==='string'&&/^-?\d+$/.test(v))v=Number(v);
    if(!Number.isInteger(v)||v<min||v>max)throw Error('Use a whole number from '+min+' to '+max+' for '+label+'.');
    return v;
  }
  function recipe(label,options={}) {
    if(typeof label!=='string'||/[\x00-\x1f\x7f]/.test(label))throw Error('Use one line of public text.');
    const title=label.normalize('NFC').trim().replace(/ +/g,' ');
    if(!/[\p{Letter}0-9]/u.test(title)||title.length>24||title.split(' ').length>3||
      /[^\u0020-\u007e\u00a0-\u00a3\u00a5-\u00ac\u00ae-\u00ffŒœı–—‘’‚“”„•…‹›€™−]/u.test(title))
      throw Error('Use a short Latin name or title, up to 3 words and 24 characters.');
    const material=options.material??'chrome';
    if(typeof material!=='string'||!Object.hasOwn(finishes,material))throw Error('Choose chrome, lacquer, glass or wool.');
    const [base,dye,page,corner,depth]=finishes[material];
    const face=options.face??base;
    if(typeof face!=='string'||!Object.hasOwn(cuts,face))throw Error('Choose wide, solid, condensed, rounded or poster.');
    const [index,weight,tracking,stretch]=cuts[face];
    if(options.stretch!==undefined&&!stretch)throw Error('Only wide, solid and condensed have adjustable width.');
    const motion=options.motion??false;
    if(typeof motion!=='boolean'||(motion&&material==='wool'))throw Error('Moving light needs chrome, lacquer or glass.');
    return {title,material,face,color:color(options.color??dye),paper:color(options.paper??page),motion,
      ...(stretch&&{stretch:number(options.stretch??stretch,64,140,'stretch')}),
      weight:number(options.weight??weight,index===2?400:580,[900,800,400][index],'weight'),
      tracking:number(options.tracking??(material==='wool'?tracking+28:tracking),-36,120,'tracking'),
      round:number(options.round??corner,0,100,'rounding'),
      depth:number(options.depth??depth,28,155,'depth'),
      light:number(options.light??0,-100,100,'light'),
      width:number(options.width??1600,720,2400,'image width')};
  }

  const bytes=b64=>Uint8Array.from(atob(b64),c=>c.charCodeAt(0));
  async function webp(canvas,q) {
    const url=canvas.toDataURL?canvas.toDataURL('image/webp',q):
      new FileReaderSync().readAsDataURL(await canvas.convertToBlob({type:'image/webp',quality:q}));
    if(!url.startsWith('data:image/webp;base64,'))throw Error('Use Chrome or Edge for WebP export.');
    return url.slice(23);
  }
  async function render(settings,font,sample=false) {
    const opts=recipe(settings.title,settings);
    if(sample)opts.width=168;
    const {title,depth,weight,stretch,light,motion,material}=opts;
    const variations='"wght" '+weight+(stretch?', "wdth" '+stretch:'');
    const face=await new FontFace('CastFace',bytes(font),{weight:String(weight),variationSettings:variations}).load();
    const tool=kit.surface();
    const list=globalThis.document?.fonts||globalThis.fonts;
    list.add(face);
    let ink;
    try { ink=kit.imprint(opts,'CastFace',tool.blur); }
    finally { list.delete(face); }
    const {w,h,px}=ink;
    const map=tool.relief(ink);
    const studio=kit.lightStudio();
    let canvas,assets;
    if(material==='wool')canvas=studio.wool(map,opts);
    else {
      const chart=studio.sphere(opts,sample?208:896);
      const n=chart.width;
      const g=chart.getContext('2d');
      if(motion) {
        const atlas=await webp(chart,.94);
        // Match the exact chart the worker will decode.
        const bmp=await createImageBitmap(new Blob([bytes(atlas)],{type:'image/webp'}));
        g.clearRect(0,0,n,n);
        g.drawImage(bmp,0,0);
        bmp.close();
        assets={w,h,depth,px,light,atlas,mask:await webp(studio.mask(ink),.85)};
      }
      const b=g.getImageData(0,0,n,n).data;
      canvas=globalThis.document?document.createElement('canvas'):new OffscreenCanvas(w,h);
      canvas.width=w;
      canvas.height=h;
      kit.expose(map,canvas,{w:n,b},light)();
    }
    const still=await webp(canvas,material==='wool'?.82:.94);
    return {w,h,still,assets};
  }
  function files(settings,proof) {
    const {title,motion}=recipe(settings.title,settings);
    const {w,h,still,assets}=proof;
    if(motion!==!!assets)throw Error('Render again after changing the light setting.');
    const word=title.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
    let hash=2166136261;
    for(const c of JSON.stringify(settings))hash=Math.imul(hash^c.charCodeAt(0),16777619);
    const id='cast-'+(hash>>>0).toString(36);
    const html=`<span class="ts-cast"${motion?' data-cast="'+id+'"':''}>
  <span>${word}</span>
  <img src="${id}.webp" width="${w}" height="${h}" alt="${word}" aria-hidden="true">
</span>
`;
    const css=`/* Place in the heading or wordmark. Control the width from its parent. */
.ts-cast { display: inline-block; vertical-align: middle; position: relative; width: 100%; }
.ts-cast > img, .ts-cast > canvas { width: 100%; height: auto; margin: 0; }
.ts-cast > img { display: block; }
.ts-cast > span { position: absolute; width: 1px; height: 1px; overflow: hidden; white-space: nowrap; clip-path: inset(50%); }
.ts-cast > canvas { height: 100%; position: absolute; inset: 0; pointer-events: none; }
.ts-cast > canvas[hidden] { display: none; }
@media (prefers-reduced-motion: reduce) {
  .ts-cast > canvas { display: none; }
}
@media (forced-colors: active), print {
  .ts-cast { display: inline; color: CanvasText; background: Canvas; }
  .ts-cast > canvas, .ts-cast > img { display: none; }
  .ts-cast > span { position: static; width: auto; height: auto; overflow: visible; white-space: normal; clip-path: none; }
}
`;
    const out={'mark.html':html,'cast.css':css,[id+'.webp']:bytes(still)};
    if(motion)out[id+'.js']=kit.lightScript(id,assets,kit.surface,kit.expose,kit.lamp,kit.mount);
    return out;
  }
  function preview(mark,assets) {
    if(!assets)return;
    const script='('+kit.lamp+')('+kit.surface+','+kit.expose+');';
    return kit.mount(mark,script,assets);
  }
  return {recipe,render,files,cuts,finishes,preview};
}

export const printTools=()=>castTools({surface,imprint,lightStudio,expose,lamp,mount,lightScript});
export function castEngine() {
  const parts={surface,imprint,lightStudio,expose,lamp,mount,lightScript};
  return '('+castTools+')({'+Object.entries(parts).map(([k,fn])=>k+':'+fn).join(',\n')+'})';
}

export function printHTML(recipe,files,w,h) {
  const script=Object.keys(files).find(key=>key.endsWith('.js'));
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Letter proof</title>
<link rel="stylesheet" href="cast.css">
<style>
body { margin: 0; min-height: 100svh; display: grid; place-items: center; background: ${recipe.paper}; }
h1 { margin: 0; width: min(91vw, ${+(88*w/h).toFixed(2)}svh); font: bold 10vw/1 system-ui, sans-serif; text-align:center; }
</style></head>
<body><h1>${files['mark.html'].trim()}</h1>
${script?'<script defer src="'+script+'"></script>':''}
</body></html>
`;
}
