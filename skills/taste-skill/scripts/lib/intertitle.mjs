// A short, real title cuts a window into the following photograph.
import './help.mjs';
import { cameraScript } from './chapter-stage.mjs';

export const intertitleCue='Let the next picture show through its name. Give it a short title. Keep faces inside the crop.';
export function intertitleMatch({kind,scene},{media,summary='',views,left=views}){
  if(kind==='software'||kind==='dashboard'||!['photo','work'].includes(media)||!(views>=2&&left>=2))return false;
  if(scene&&!['cut','loupe'].includes(scene))return false;
  if(/\b(?:quiet|calm|restrained|static|no motion|no animation|ruhig\w*|ohne (?:bewegung|animationen?)|barrierefrei)\b/i.test(summary))return false;
  return /\b(?:editorial|photograph(?:y|er)|documentary|cinematic|films?|road trip|expedition|travelogue|music festival|campaign|lookbook|fashion|photo series|photo essay|fotograf\w*|bildstrecke|filmfest\w*|kampagne|reisereportage|kollektion)\b/i.test(summary);
}
export const intertitleStyle=`[data-taste-chapter=intertitle]{
  --tg-h:calc(100svh - var(--tc-top,0px));
  --tg-pad:clamp(1.25rem,min(6vw,7.5svh),7rem);
  --tg-paper:Canvas;
  --tg-type:CanvasText;
  position:relative;isolation:isolate;
}
[data-taste-chapter=intertitle] :is(section,.tc-art,.tc-copy){margin:0;box-sizing:border-box;min-width:0}
[data-taste-chapter=intertitle] > section{display:grid;position:relative;padding:0;scroll-margin-top:var(--tc-top,0px)}
[data-taste-chapter=intertitle] .tc-art img{width:100%;height:auto;max-height:90svh;display:block;object-fit:cover}
[data-taste-chapter=intertitle] .tc-copy{padding:var(--tg-pad);overflow-wrap:anywhere}
[data-taste-chapter=intertitle] .tc-copy h2{color:inherit;font-size:clamp(2.5rem,min(10vw,15svh),14rem);line-height:.96;letter-spacing:-.04em;margin:0;text-wrap:balance}
[data-taste-chapter=intertitle] .tc-copy p{color:inherit;font-size:clamp(1.125rem,1.52vw,1.625rem);line-height:1.35;max-width:38ch;text-wrap:pretty;margin:.85em 0 0}
[data-taste-chapter=intertitle] .tc-copy a{color:inherit;text-underline-offset:.2em}
[data-taste-chapter=intertitle] .tc-copy:focus-visible{outline:2px solid currentColor;outline-offset:-1rem}
[data-taste-chapter=intertitle][data-tc-run]{
  display:grid;grid-template-columns:minmax(0,1fr);
  grid-template-rows:repeat(var(--tg-n),var(--tg-h));overflow:clip;
}
[data-taste-chapter=intertitle][data-tc-run] > section{
  align-content:end;grid-column:1;grid-row:var(--tg-row);pointer-events:none;
}
[data-taste-chapter=intertitle][data-tc-run] .tc-art{position:absolute;height:1px;width:1px;clip-path:inset(50%)}
[data-taste-chapter=intertitle][data-tc-run] .tc-copy{
  --v:clamp(5rem,17svh,12rem);padding-top:var(--v);color:white;
  background:linear-gradient(#0000,#0002 calc(.38 * var(--v)),#0007 calc(.76 * var(--v)),#000a var(--v),#000c);
  clip-path:inset(0 0 var(--tg-edge,0px));transform:translate3d(0,var(--tg-y,0px),0);pointer-events:auto;
}
[data-taste-chapter=intertitle][data-tc-run] > [data-tg-hide] .tc-copy{opacity:0;pointer-events:none}
[data-taste-chapter=intertitle] .tg-room{
  position:sticky;top:var(--tc-top,0px);align-self:start;grid-area:1 / 1 / -1;
  height:var(--tg-h);overflow:hidden;pointer-events:none;background:var(--tg-paper);color:var(--tg-type);
}
[data-taste-chapter=intertitle] .tg-room > *{width:100%;height:100%;display:block;position:absolute;inset:0;object-fit:cover}
[data-taste-chapter=intertitle] .tg-room > img:not([hidden]){will-change:transform}
[data-taste-chapter=intertitle] .tg-room > [hidden]{display:none}
`;

// Find a solid patch in the actual typeface. Advancing into a counter,
// a space or the gap between two letters would reveal the blank sheet.
// Read only our own small glyph stencil, never the pictures.
function letter(heading,W,H){
  const value=(heading.dataset.title||heading.textContent).trim().replace(/\s+/g,' ');
  if(!value||value.length>38)return;
  const f=getComputedStyle(heading);
  const stamp=document.createElement('canvas'),g=stamp.getContext('2d',{willReadFrequently:true});
  if(!g)return;
  const text=f.textTransform==='uppercase'?value.toUpperCase():value;
  const face=f.fontStyle+' '+f.fontWeight+' 110px '+f.fontFamily;
  const tracking=((parseFloat(f.letterSpacing)||0)*110/parseFloat(f.fontSize))+'px';
  const set=pen=>{pen.font=face;pen.textRendering='geometricPrecision';pen.letterSpacing=tracking;pen.textAlign='left';pen.textBaseline='alphabetic'};
  set(g);
  const m=g.measureText(text),x=m.actualBoundingBoxLeft,y=m.actualBoundingBoxAscent;
  const w=x+m.actualBoundingBoxRight,h=y+m.actualBoundingBoxDescent;
  const scale=Math.min(.876*W/w,.49*H/h);
  if(!(w>0&&h>0&&scale*h>=32&&w<2300&&h<220))return;
  stamp.width=Math.ceil(w)+4;stamp.height=Math.ceil(h)+4;
  set(g);g.fillText(text,x+2,y+2);
  const alpha=g.getImageData(0,0,stamp.width,stamp.height).data;
  const row=new Uint16Array(stamp.width);
  let size=0,a=0,b=0,best=0;
  for(let j=1;j<stamp.height;j++){
    let diag=0;
    for(let i=1;i<row.length;i++){
      const before=row[i],d=alpha[4*(j*row.length+i)+3]>249?1+Math.min(diag,before,row[i-1]):0;
      row[i]=d;diag=before;
      if(d<3)continue;
      const u=i-d/2-1,v=j-d/2-1;
      const score=d*(1-.89*Math.abs(u/w-.5)-.28*Math.abs(v/h-.5));
      if(score>best){best=score;size=d;a=u;b=v}
    }
  }
  if(size<4)return;
  const zoom=Math.max(2,2.1*Math.max(W,H)/((size-2)*scale));
  return (ctx,p,dy,ink,tint)=>{
    const z=scale*zoom**p;
    const px=W/2+scale*(a-w/2)*(1-p)**3;
    const py=H/2+scale*(b-h/2)*(1-p)**3+dy;
    ctx.translate(px,py);
    ctx.scale(z,z);set(ctx);
    ctx.globalCompositeOperation='destination-out';
    ctx.fillText(text,x-a,y-b);
    if(tint){
      ctx.globalCompositeOperation='source-over';
      ctx.fillStyle=ink;ctx.globalAlpha=tint;
      ctx.fillText(text,x-a,y-b);
    }
  };
}

function show({root,steps,text,n,img,wall,smooth,unit,project}){
  const heads=text.slice(1).map(t=>t.querySelector('h2'));
  if(heads.some(h=>!h))return;
  wall.className='tg-room';
  const shots=img.map(()=>{const el=document.createElement('img');el.alt='';wall.append(el);return el});
  const plane=document.createElement('canvas'),ctx=plane.getContext('2d');
  if(!ctx)return;
  wall.append(plane);
  const own=[root,...text].filter(t=>!t.hasAttribute('tabindex'));
  let live=false,chosen=-1,waiting=false,W,H,word,turn,ink,paper,heights,last;
  function off(){
    wall.remove();live=false;chosen=-1;waiting=false;
    root.removeAttribute('data-tc-run');root.style.removeProperty('--tg-n');
    for(const t of own)t.removeAttribute('tabindex');
    for(const [i,t] of text.entries()){
      steps[i].removeAttribute('data-tg-hide');
      steps[i].style.removeProperty('--tg-row');
      t.style.removeProperty('--tg-y');
      t.style.removeProperty('--tg-edge');
    }
  }
  function fit(){
    if(!live){
      root.style.setProperty('--tg-n',n);
      for(const [i,s] of steps.entries())s.style.setProperty('--tg-row',i+1);
      for(const t of own)t.tabIndex=-1;
      root.setAttribute('data-tc-run','');root.prepend(wall);
    }
    H=wall.getBoundingClientRect().height;W=wall.clientWidth;
    heights=text.map(t=>t.offsetHeight);
    if(W<280||H<410||Math.max(...heights)>H*.72||text.some(t=>t.scrollWidth>t.clientWidth+1))return off();
    // Spend one change of scale per sequence. A named frame takes priority.
    const marked=heads.findIndex(h=>h.hasAttribute('data-title'));
    for(turn=0;turn<heads.length;turn++){
      if(marked>=0&&turn!==marked)continue;
      word=project(heads[turn],W,H);
      if(word)break;
    }
    if(!word)return off();
    const sheet=getComputedStyle(wall);
    ink=sheet.color;paper=sheet.backgroundColor;
    const d=Math.min(devicePixelRatio||1,2.25,Math.sqrt(2350000/(W*H)));
    plane.width=Math.ceil(W*d);plane.height=Math.ceil(H*d);
    ctx.setTransform(plane.width/W,0,0,plane.height/H,0,0);
    for(const [k,im] of img.entries()){
      if(shots[k].src!==im.currentSrc)shots[k].src=im.currentSrc;
      shots[k].style.objectPosition=getComputedStyle(im).objectPosition;
    }
    last=-2;live=true;
  }
  function frame(at){
    const from=Math.min(n-2,Math.floor(at)),p=at-from;
    const type=from===turn,zoom=smooth((p-.5)/.37);
    const lift=type?smooth((p-.076)/.35):smooth((p-.12)/.61);
    const y=H*(1-lift);
    for(let i=0;i<n;i++){
      const s=shots[i],newer=i===from+1;
      s.hidden=!(i===from&&lift<1||newer&&lift>0);
      if(s.hidden)continue;
      s.style.transform='translate3d(0,'+(newer?y*.26:-H*lift*.14)+'px,0)';
      s.style.clipPath=newer&&y?'inset('+y*.74+'px 0 0)':'none';
    }
    plane.hidden=!type||!lift||zoom===1;
    if(!plane.hidden){
      ctx.clearRect(0,0,W,H);
      ctx.save();
      // Raster hinting can move an italic edge at extreme scales.
      ctx.globalAlpha=(.73+.27*smooth(zoom))*(1-smooth((zoom-.9)*10));
      ctx.fillStyle=paper;ctx.fillRect(0,y-1,W,H+2);
      ctx.globalAlpha=1;
      word(ctx,zoom,y,ink,.88*(1-smooth(zoom*3)));
      ctx.restore();
    }
    const enter=type?smooth((p-.85)/.126):smooth((p-.57)/.27);
    const index=enter?from+1:H-y<heights[from]?from:-1;
    for(const [i,t] of text.entries()){
      steps[i].toggleAttribute('data-tg-hide',i!==index);
      if(i!==index)continue;
      const dy=(at-i)*H+(enter?(1-enter)*heights[i]:0);
      t.style.setProperty('--tg-y',dy+'px');
      t.style.setProperty('--tg-edge',(enter?0:H-y)+'px');
    }
    if(index!==chosen){
      const was=text[chosen];chosen=index;
      if(was?.contains(document.activeElement)||waiting&&document.activeElement===root){
        waiting=index<0;(waiting?root:text[index]).focus({preventScroll:true});
      }else waiting=false;
      root.dispatchEvent(new CustomEvent('taste:step',{detail:{index,section:steps[index]||null}}));
    }
  }
  function draw(resize){
    try{
      if(resize)fit();
      if(!live)return;
      const at=unit((wall.getBoundingClientRect().top-root.getBoundingClientRect().top)/H/(n-1))*(n-1);
      if(at!==last){last=at;frame(at)}
    }catch{off()}
  }
  return {draw,off,offset(i,key){if(live&&(key||i!==chosen))return i*H}};
}

export function intertitleScript(){
  return cameraScript('intertitle',show,letter);
}
