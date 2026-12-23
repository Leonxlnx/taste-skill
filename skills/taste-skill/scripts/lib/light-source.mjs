// Public, ornamental light studies. Only the explicit colors, generated
// shapes and their seeds ever reach light.js. No text, URLs or project code.
import './help.mjs';
import { fieldStudy } from './optics.mjs';
import { optics } from './light-optics.mjs';
import { landing } from './light-arrival.mjs';
import { animate } from './light-motion.mjs';
import { layout } from './light-layout.mjs';
import { artCSS } from './light-css.mjs';
import { paintTools } from './paint-engine.mjs';
import { swatches, paint, forms, reserve, shading, focusPoint } from './gradient-engine.mjs';

export const formats = {
  instrument:[1672,562,'comb turn bridge'],
  track:[1080,754,'turn bridge comb'],
  window:[1024,1060,'iris stack fan'],
  viewport:[1536,590,'bridge comb turn'],
  showcase:[992,1056,'stack iris folios'],
  afterimage:[1050,850,'folios iris fan'],
  spectrum:[1640,1025]
};

export function colorsOf(light){
  const colors = typeof light==='string' && light.split(',').map(s=>s.trim().replace(/^#/,'').toLowerCase());
  if (!colors || colors.length>6 || new Set(colors).size<2 || colors.some(c=>!/^[0-9a-f]{6}$/.test(c)))
    throw Error('Use --light with 2–6 comma-separated hex colors (RRGGBB), two distinct.');
  return colors;
}

export function lighting(options, kind, facts) {
  const { light, from, start, words, title } = options;
  if (!start || (!words && !title) || kind==='dashboard' ||
      ['media','invent','image','single','pool'].some(k=>options[k]!==undefined))
    throw Error('Use --light on public pages with --start --type and --words or --title.');
  const ids = from?.split(',').map(s=>s.trim());
  if (!ids?.length || ids.some(id=>!Object.hasOwn(formats,id)))
    throw Error('Use --light with '+Object.keys(formats).join(', ')+'.');
  const colors=colorsOf(light);
  const audio=/\b(sound|audio\w*|music\w*|noise|voice|rhythm\w*|beat[s]?|podcast\w*|drum\w*|musik\w*|klang\w*|stimme\w*|tonspur)\b/iu.test(facts);
  const print=/\b(books?|zine\w*|pages?|paper|editions?|ink[s]?|print\w*|riso\w*|bücher|buch\w*|seite\w*|druck\w*|papier)\b/iu.test(facts);
  const focus=/\b(search\w*|scan\w*|cameras?|lenses|lens|photo\w*|film\w*|zoom|suche|kamera\w*|foto\w*)\b/iu.test(facts);
  const flow=/\b(tracing|trace\w*|latency|sequence|route\w*|timeline|stream\w*|ablauf|fluss|latenz)\b/iu.test(facts);
  const pool = 'iris fan bridge turn comb folios stack'.split(' ');
  // Weight by what the piece can express and by the proportions of the opening.
  // Restoring one draw only needs its own effective seed and the original brief.
  const bins = new Map();
  for (const id of ids) {
    if(id==='spectrum'){bins.set(id,forms);continue}
    const fit=formats[id][2].split(' ');
    const wide=['instrument','track','viewport'].includes(id);
    const set=[...pool,...fit,...fit];
    if(audio)set.push(...Array(wide?20:4).fill('pulse'),'comb','comb');
    if(print)set.push('stack','folios','fan','folios','stack','fan');
    if(focus)set.push(...Array(wide?3:12).fill('iris'));
    if(flow)set.push('bridge','turn','comb','bridge','turn','comb');
    bins.set(id,set);
  }
  const pick=(id,seed)=>{
    const bin=bins.get(id);
    return bin[(seed>>>4)%bin.length];
  };
  const finishes=print?['ink','ink','ink','satin','glass']:['satin','glass','ink'];
  function arrange({id,position,seed}){
    const [w,h]=formats[id], kind=pick(id,seed);
    if(id==='spectrum')return [{w,h,colors,seed,shape:kind,at:position,ink:'auto',angle:seed%61-30,grain:1}];
    const finish=finishes[(seed>>>15)%finishes.length];
    const base={w,h,colors,seed,kind,finish};
    if(id==='track')return [base,{...base,w:1920,h:252,strip:true,view:w/h}];
    if(id==='afterimage')return [{...base,p:.09,finish:'ink'},
      {...base,w:1330,h:887,p:.81,finish:finish==='ink'?'glass':finish}];
    return [base];
  }
  return {layout,pick,arrange,draw:(p,f,tab)=>illustrate(p,f,tab,arrange)};
}

async function makeArtwork(o) {
  const {w,h,colors,shape,p}=o;
  const canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d');
  if(shape){
    const image=ctx.createImageData(w,h);
    image.data.set(paint(o,w,h).bytes);
    ctx.putImageData(image,0,0);
  }else optics(o,swatches(colors),w/h)(ctx,p);
  return canvas.toDataURL('image/webp',.94);
}

export async function canvasArt(tab){
  const setup=[optics,fieldStudy,shading,focusPoint,swatches,paint,reserve].map(f=>'globalThis.'+f.name+'='+f).join(';\n');
  await tab.call('Runtime.evaluate',{expression:setup});
  return o=>tab.evaluate(makeArtwork,o);
}

async function illustrate(picks,files,tab,arrange){
  const render=await canvasArt(tab);
  const {ink}=paintTools();
  for(const [i,p]of picks.entries()){
    const file=files[i],{id,seed}=p;
    const plans=arrange(p), first=plans[0], colors=first.colors;
    const assets={},moving=[];
    async function record(name,spec){
      const url=await render(spec);
      if(!url?.startsWith('data:image/webp;base64,'))throw Error('Check WebP support.');
      assets[name]=url;
      file.assets[name]=Buffer.from(url.slice(url.indexOf(',')+1),'base64');
    }
    const sizes=o=>' width="'+o.w+'" height="'+o.h+'"';
    for(const [k,o]of plans.entries()){
      const name=o.strip?'light-strip.webp':k?'light-end.webp':'light.webp';
      await record(name,o);
      const slot=k?'other':'work';
      if(!o.shape){
        o.key=id+'-'+seed+'-'+k;
        moving.push(o);
      }
      let item='<img alt=""'+sizes(o)+' src="'+name+'"'+(o.key?' data-ts-light="'+o.key+'"':'')+'>';
      if(['instrument','viewport','spectrum'].includes(id)){
        const when='(max-width: 760px)'+(id==='instrument'?' and (max-aspect-ratio: 3/2)':'');
        const tall=o.tall={w:864,h:id==='spectrum'?1016:804,when};
        await record('light-tall.webp',{...o,...tall,at:'none'});
        item='<picture><source media="'+when+'"'+sizes(tall)+' srcset="light-tall.webp">'+item+'</picture>';
      }
      file.fragment=file.fragment.replace(new RegExp('(<div class="'+slot+'">)<!--.*?-->'),'$1'+item);
    }
    const paper='#'+colors[0],primary='#'+colors[Math.floor(colors.length/2)];
    file.css+=artCSS(id,colors[0],ink(paper,primary,10),ink(paper,primary,5,.24),p.position);
    const link=landing(id);
    const note='Keep light*.webp by the HTML.'+(moving.length?' Defer light.js for hover and focus.':'')+link.note;
    file.cue+=' '+note;
    file.fragment='<!-- '+note+' -->\n'+file.fragment;
    // Inline only our own trusted art in the offline editor. Saved fragments
    // use relative paths and retain intrinsic width and height in both crops.
    file.art=file.fragment.replace(/"(light[-a-z]*\.webp)"/g,(_,name)=>'"'+assets[name]+'"');
    if(moving.length)file.assets['light.js']='('+animate+')('+JSON.stringify(moving)+','+optics+','+swatches+link.script+');\n';
    if(id==='track')Object.assign(p,{
      opening:'Keep the action by the name. Repeat in close-up.',
      phone:'Center the close-up.',
      turn:'Put controls by the example.'
    });
    if(id==='afterimage')Object.assign(p,{
      opening:'Compare flat and lit. Put the action by the title.',
      phone:'Stack below the action.',
      turn:'Show one real change.'
    });
    p.light=first.shape?{shape:first.shape}:{shape:first.kind,finish:moving.at(-1).finish};
    delete p.gradient;
    delete p.paint;
  }
}
