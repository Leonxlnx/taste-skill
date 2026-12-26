// Called from paint.mjs. Exercise the browser fallback separately from
// the measured lead, which already carries two complete color pairs.
import assert from 'node:assert/strict';
import { ground } from '../skills/taste-skill/scripts/lib/grounds.mjs';
import { paintTools } from '../skills/taste-skill/scripts/lib/paint-engine.mjs';
import { roles } from '../skills/taste-skill/scripts/lib/paint-roles.mjs';
import { style, printStyles } from '../skills/taste-skill/scripts/style.mjs';

const modes=Object.keys(roles);
const spec=paint=>ground({paint,summary:'Art fair'},'site');

export async function pages(cli,read){
  for(const summary of ['Existing brand palette','dark mode','Monochrom','bestehende Marke','Markenfarben',
    'Match our colours','Use #03a for links','rgb(70 0 0)','Farbpalette','schwarz-weiß','navy on sand',
    'Keep original colors','black and white','Blau auf Weiß'])
    assert.equal(ground({paint:'wash',summary},'site'),undefined,summary);
  for(const props of [{artSet:true},{notes:'Custom'},{paint:'constructor'},{paint:['paper']}])
    assert.equal(ground({paint:'paper',...props},'site'),undefined);
  assert.equal(ground({paint:'paper'},'dashboard'),undefined);
  assert.equal(new Set(modes.map(paint=>spec(paint).css)).size,modes.length);
  for(const paint of modes){
    const {hint,css}=spec(paint);
    assert.ok(css.includes('on the scene')&&!css.includes('on body'));
    assert.ok(hint.includes('--ts-dye'));
  }
  assert.match(spec('field').hint,/one scene/);
  assert.match(ground({paint:'paper',summary:'Festival on March 2, acts #1 and #2'},'site').hint,/work/);
  const colors={paper:'#ffffff',ink:'#000000',next:'#112233',other:'#eeddcc'};
  for(const paint of modes){
    const {hint,css}=ground({paint,palette:{colors}},'site');
    assert.ok(hint.startsWith(roles[paint]));
    assert.ok(!hint.includes('--ts-dye')&&!css.includes('--ts-dye'));
    for(const c of Object.values(colors))assert.ok(css.includes(c));
  }
  for(const k in colors){
    const palette={colors:{...colors,[k]:'#113355; }'}};
    assert.throws(()=>ground({paint:'edge',palette},'place'),/measured/);
  }
  const opts={from:'auto',story:true,count:5,seed:66};
  const draw=options=>style('site','Festival with six acts',{...opts,...options}).picks;
  const full=draw({});
  assert(new Set(full.map(row=>row.paint)).size>=4);
  for(const p of full){
    assert(modes.includes(p.paint));
    assert.equal(draw({seed:p.seed,from:p.id,count:1})[0].paint,p.paint);
  }
  assert(draw({story:false}).every(p=>!p.paint));
  for(const flags of [{scene:'off'},{kinetic:true},{media:'ui',image:['page.webp']}])
    assert(style('software','Tool for developers',{...opts,count:1,...flags}).picks.every(p=>!p.paint));
  const cmd=['site','Festival with six acts','--from','auto','--seed','66','--story','--json'];
  for(const skip of [false,true]){
    const args=cmd.slice();
    if(skip)args[1]+=' with an existing palette';
    const result=JSON.parse(await cli('style',args));
    const [{story,paint}]=result.picks;
    const css=read(story.folder,'body.css'),steps=read(story.folder,'sequence.txt');
    assert.equal(story.ground,skip?undefined:spec(paint).hint);
    for(const text of [css,steps,printStyles(result)])assert.equal(text.includes('data-ts-ground'),!skip);
    if(!skip)assert(css.includes(spec(paint).css));
  }
  // These two draws used to give the agent one set of inks above the
  // fold and a generic (or absent) color specification for the rest.
  for(const [kind,text,media] of [
    ['software','Try a request with an API','ui'],
    ['portfolio','Siebdruck, Schrift und Magazine','work']
  ]){
    const args=[kind,text,'--media',media,'--from','auto','--seed','80','--story','--start','--type','--json'];
    const [item]=JSON.parse(await cli('style',args)).picks;
    const {paper,ink,mark,next,other}=item.detail.color;
    const body=read(item.story.folder,'body.css');
    const start=read(item.start.folder,'opening.css');
    for(const css of [start,body]){
      for(const [name,value] of Object.entries({paper,ink,mark,'next-paper':next,'next-ink':other})){
        assert(css.includes('--'+name+': '+value+';'),kind+' '+name);
      }
    }
    assert(!body.includes('--ts-dye'));
    assert(read(item.story.folder,'sequence.txt').includes('.ts-tone'));
    assert(read(item.story.folder,'index.html').includes(mark));
    args[1]+=' with an existing palette';
    const [fixed]=JSON.parse(await cli('style',args)).picks;
    assert(!fixed.detail?.color);
    assert(!read(fixed.story.folder,'body.css').includes('.ts-tone'));
  }
  console.log('ok - page color advice, exclusions and seeded replay');
}

export async function pairs(tab){
  const {contrast}=paintTools();
  const colors=['','#000000','#ffffff','#ff0000','#00ff00','#0000ff','#2277d3','#ff1177',
    ...Array.from({length:64},(_,i)=>'#'+((i+1)*129973%0xffffff).toString(16).padStart(6,'0'))];
  const {frameTree}=await tab.call('Page.getFrameTree');
  await tab.call('Page.setDocumentContent',{frameId:frameTree.frame.id,html:
    '<!doctype html><style></style><body data-ts-ground><a href="#x">Home</a>'+
    '<main data-ts-ground="turn"><a href="#y">See work</a></main>'});
  const result=await tab.evaluate(({css,colors})=>{
    const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true});
    canvas.width=canvas.height=1;
    const convert=color=>{
      ctx.clearRect(0,0,1,1);
      ctx.fillStyle=color;
      ctx.fillRect(0,0,1,1);
      const [r,g,b,a]=ctx.getImageData(0,0,1,1).data;
      if(a!==255)throw Error('Missing ground');
      return '#'+[r,g,b].map(n=>n.toString(16).padStart(2,'0')).join('');
    };
    const pair=el=>{
      const {backgroundColor,color}=getComputedStyle(el);
      if(getComputedStyle(el.firstElementChild).color!==color)throw Error('Check link color');
      return [convert(backgroundColor),convert(color)];
    };
    const main=document.querySelector('main');
    const check=dye=>{
      document.body.style.setProperty('--ts-dye',dye);
      return [pair(document.body),pair(main)];
    };
    return css.map(code=>{
      const sheet=document.querySelector('style');
      sheet.textContent=code.replace(/@supports \(color: .+?\) \{/,'@supports (unknown: test) {');
      const fallback=check('#23b6ff');
      sheet.textContent=code;
      return {fallback,normal:colors.map(check),
        supported:CSS.supports('color',code.includes('oklch(')?'oklch(from red .5 c h)':'color-mix(in srgb, red, blue)')};
    });
  },{css:modes.map(m=>spec(m).css),colors});
  for(const [i,{fallback,normal,supported}] of result.entries()){
    if(supported) {
      assert.notDeepEqual(normal[3],normal[5],modes[i]);
      if(['edge','field'].includes(modes[i]))assert(normal.every(pairs=>pairs[1][0]==='#ffffff'));
      if(modes[i]==='wash')for(const [[first],[next]] of normal)
        assert(contrast(next,'#ffffff')<=contrast(first,'#ffffff'));
    }
    for(const pair of [fallback,...normal].flat())assert(contrast(...pair)>=4.5,modes[i]+' '+pair);
  }
  console.log('ok -',modes.length,'page treatments on',colors.length,'inputs and CSS fallbacks');
}
