// node tests/field/stacked.mjs
// Measure the rendered ink in an independent document, using exported
// markup and CSS. Color separates the two masks. The solver never sees it.
import assert from 'node:assert/strict';
import { pictureLab } from '../../skills/taste-skill/scripts/lib/style-picture.mjs';
import { typeTrial } from '../../skills/taste-skill/scripts/lib/style-type.mjs';
import { withDisplay } from '../../skills/taste-skill/scripts/lib/lettering.mjs';
import { fontFiles } from '../../skills/taste-skill/scripts/lib/lettering-files.mjs';
import { makeProof, widths, checkWords, openingWords } from '../../skills/taste-skill/scripts/lib/words-fit.mjs';
import { frame } from '../../skills/taste-skill/scripts/lib/frame-engine.mjs';

const names=['NORTH SEA','Leni Auer','SÜD WEST','Neue Welle','OPEN AIR','Große Bühne',
  'Klang Viertel','Haus August','Filme\nam See','Édition\nd’été','Hüte &\nMützen','Freitag\nÖffnung'];
const kinds=['manifest','broadside','playbill','stencil','register','cutout'];
const trials=Array.from({length:3},(_,i)=>withDisplay(typeTrial('site',undefined,'edition',i,true),'stacked'));
const labels=type=>names.map(title=>checkWords({title,lang:'de',context:'Zwei Bühnen am See.',menu:['Programm','Anreise'],action:'Karten kaufen'},type));
const data=(id,type,words)=>({id,type,...frame(id,undefined,type),fontCSS:fontFiles(type)['font.css'],words,widths});
async function sample(page) {
  const view=await globalThis.makeProof({...page,words:page.words[0]});
  const result=[];
  for(const words of page.words){
    view.supply(words);
    const {after,patch}=view.test(page.widths);
    const problems=after.filter(r=>r.broken || r.around.length);
    if(page.zoom) {
      const root=view.frame.contentDocument.documentElement;
      root.style.fontSize='32px';
      for(const width of page.zoom) {
        const row=view.review(width);
        if(row.broken || row.around.length || row.lines!==2)problems.push({...row,zoom:true});
      }
      root.style.fontSize='';
    }
    result.push({title:view.root.querySelector('h1').textContent,patch,problems,extra:after.filter(r=>r.lines!==2).length});
  }
  view.frame.remove();
  return result;
}

const tile={width:654,height:275,cols:3};
async function paint({tile,styles,batch,baseline}) {
  const {width,height,cols}=tile;
  document.head.replaceChildren();
  document.body.replaceChildren();
  document.body.style='display:grid;grid-template-columns:repeat('+cols+',1fr);margin:0';
  const base=document.createElement('style');
  base.textContent=styles;
  document.head.append(base);
  for(const [i,{css,fragment,align}] of batch.entries()){
    const section=document.createElement('div'),id='name'+i;
    section.id=id;
    section.innerHTML=fragment;
    const style=document.createElement('style');
    const sel='#'+id+' .ts-manifest';
    style.textContent=(baseline?'':css.replaceAll('.ts-manifest',sel))+
      sel+' { display:block; min-height:0; margin:0; padding:0; height:'+height+'px; width:'+width+'px; overflow:hidden; }'+
      sel+' > :not(.title) { display:none; }'+
      sel+' > .title { margin:0; padding:36px 0 0; text-align:'+align+'; font-size:96px; color:red; }'+
      sel+' > .title > .line { display:block; color:blue; }';
    section.append(style);
    document.body.append(section);
  }
  document.body.offsetWidth;
  await document.fonts.ready;
  return Array.from(document.querySelectorAll('h1'),e=>e.textContent);
}

async function edges({image,tile,count}) {
  const picture=new Image();
  picture.src='data:image/png;base64,'+image;
  await picture.decode();
  const c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true});
  c.width=picture.width;c.height=picture.height;
  g.drawImage(picture,0,0);
  const {width,height,cols}=tile;
  const results=[];
  for(let i=0;i<count;i++){
    const a=g.getImageData(i%cols*width,Math.floor(i/cols)*height,width,height).data;
    const left=[width,width],right=[-1,-1];
    let gap=height,overlap=0;
    for(let x=0;x<width;x++){
      let down=-1,up=height;
      for(let y=0;y<height;y++){
        const j=4*(y*width+x);
        const delta=a[j]-a[j+2];
        if(Math.abs(delta)<128)continue;
        const row=delta<0?1:0;
        left[row]=Math.min(left[row],x);
        right[row]=Math.max(right[row],x);
        if(row)up=Math.min(up,y);else down=y;
      }
      if(down!==-1&&up!==height){
        gap=Math.min(gap,up-down-1);
        overlap++;
      }
    }
    const error=Math.max(Math.abs(left[0]-left[1]),Math.abs(right[0]-right[1]));
    results.push({gap,overlap,error,left,right});
  }
  return results;
}

await pictureLab(async tab=>{
  const viewport={width:tile.width*tile.cols,height:tile.height*Math.ceil(names.length/tile.cols)};
  await tab.call('Emulation.setDeviceMetricsOverride',{...viewport,mobile:false,deviceScaleFactor:1});
  await tab.call('Runtime.evaluate',{expression:'globalThis.makeProof='+makeProof});
  const all=[],miss=[],fails=[];
  const zoom=[280,320,350,380,412,760,761];
  let fits=0;
  for(const [i,type] of trials.entries()){
    const list=labels(type);
    const wanted=names.map(t=>t.replaceAll('\n',' '));
    for(const id of kinds){
      const page=data(id,type,list);
      const measured=await tab.evaluate(sample,{...page,zoom});
      assert.deepEqual(measured.map(m=>m.title),wanted);
      for(const row of measured) {
        if(row.problems.length)fails.push([id,row.title,type.title,row.problems.map(q=>q.width)]);
        if(row.patch.includes('text-indent'))fits++;
        else miss.push([id,row.title,type.title,row.extra]);
      }
      if(id!=='manifest')continue;
      const batch=measured.map(({patch},j)=>({
        css:patch,fragment:openingWords(page.fragment,list[j]),align:['start','center','end'][(i+j)%3]
      }));
      async function run(baseline) {
        const styles=page.fontCSS+'\n'+page.css;
        const text=await tab.evaluate(paint,{tile,styles,batch,baseline});
        assert.deepEqual(text,wanted);
        const {data:image}=await tab.call('Page.captureScreenshot',{format:'png',clip:{x:0,y:0,...viewport,scale:1}});
        return tab.evaluate(edges,{image,tile,count:batch.length});
      }
      const before=await run(true),after=await run(false);
      for(let j=0;j<after.length;j++)all.push({name:wanted[j],weight:type.display.weight,align:batch[j].align,before:before[j].error,...after[j]});
    }
  }
  const total=trials.length*names.length*kinds.length;
  const worst=Math.max(...all.map(x=>x.error)),min=Math.min(...all.map(x=>x.gap));
  const baseline=Math.max(...all.map(x=>x.before));
  assert.deepEqual(fails,[]);
  assert.deepEqual(miss,[]);
  assert.equal(fits,total);
  assert(baseline>80 && new Set(trials.map(t=>t.display.weight)).size===3);
  for(const sample of all)assert(sample.error<=4 && sample.gap>=4 && sample.overlap>=30,JSON.stringify(sample));
  console.log('ok -',total*widths.length,'fitted views across',kinds.length,'layouts');
  console.log('ok -',total*zoom.length,'extra views with 32px root text');
  console.log('ok -',all.length,'rendered pairs at 96px. Largest edge difference',baseline,'to',worst,'px, minimum gap',min,'px');

  const words=['Open','A much longer title about a summer evening','I\nMOTORSPORT','Kurz\nEin sehr langer Satz für einen langen Tag.'].map(title=>checkWords({title},trials[0]));
  const fallback=await tab.evaluate(sample,data('manifest',trials[0],words));
  for(const {patch,title} of fallback)assert(!patch.includes('text-indent'),title);
  assert.deepEqual(fallback.map(r=>r.title),words.map(w=>w.title.replaceAll('\n',' ')));
  console.log('ok - length mismatch, single word, long phrase and long second line stay in the base cut');
});
