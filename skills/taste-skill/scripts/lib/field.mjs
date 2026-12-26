// Pull out to a group of pictures. Keep the text, focus order and image descriptions in the page.
import './help.mjs';
import { cameraScript } from './chapter-stage.mjs';

export const fieldCue='Pull back from a full view. Enlarge one detail to reach the next place. Only group pictures already available.';
export const fieldMatch=summary=>/\b(?:studio|collection|workshop|factory|makers?|farm|harvest|grove|manufaktur|werkstatt|kollektion|ernte)\b/i.test(summary);

export const fieldStyle=`[data-taste-chapter=field]{
  --tf-h:calc(100svh - var(--tc-top,0px));
  --tf-stride:calc(1.45 * var(--tf-h));
  background:var(--tf-paper,#f1f0e9);color:var(--tf-ink,#25352f);
  position:relative;isolation:isolate
}
[data-taste-chapter=field] :is(section,.tc-art,.tc-copy){margin:0;box-sizing:border-box;min-width:0}
[data-taste-chapter=field] > section{display:grid;position:relative;padding:0;scroll-margin-top:var(--tc-top,0px)}
[data-taste-chapter=field] .tc-art{display:flex;gap:.45rem;align-items:center}
[data-taste-chapter=field] .tc-art > *{flex:1;min-width:0}
[data-taste-chapter=field] .tc-art img{width:100%;height:auto;max-height:80svh;display:block;object-fit:cover}
[data-taste-chapter=field] .tc-copy{display:grid;justify-items:center;gap:1.45rem;text-align:center;padding:clamp(2rem,4vw,5rem) 6vw;overflow-wrap:anywhere}
[data-taste-chapter=field] h2{color:inherit;font-size:clamp(2.5rem,min(6vw,10svh),9rem);line-height:.96;letter-spacing:-.043em;margin:0;text-wrap:balance}
[data-taste-chapter=field] .tc-copy p {color:inherit;font-size:clamp(1.1rem,1.55vw,1.6rem);line-height:1.36;max-width:31ch;margin:0;text-wrap:pretty}
[data-taste-chapter=field] .tc-copy a{color:inherit;text-underline-offset:.2em}
[data-taste-chapter=field] .tc-copy :is(p+*,h2+*+*){margin-top:1.2rem}
[data-taste-chapter=field][data-tc-run]{
  display:grid;grid-template-columns:minmax(0,1fr);
  grid-template-rows:calc(.5 * var(--tf-h)) repeat(var(--tf-n),var(--tf-stride)) calc(.5 * var(--tf-h));overflow:clip;
}
[data-taste-chapter=field][data-tc-run] > section{
  grid-column:1;grid-row:var(--tf-row);pointer-events:none;
  place-items:center;scroll-margin-top:calc(var(--tc-top,0px) - var(--tf-h) * .225)
}
[data-taste-chapter=field][data-tc-run] .tc-art{position:absolute;height:1px;width:1px;clip-path:inset(50%)}
[data-taste-chapter=field][data-tc-run] .tc-copy{
  padding:0;width:36%;gap:clamp(.85rem,2svh,2rem);
  transform:translate3d(var(--tf-x,0px),var(--tf-y,0px),0);
  pointer-events:auto;transition:opacity 105ms ease-out;
}
[data-taste-chapter=field][data-tc-run] .tc-copy:focus-within{transition:none}
[data-taste-chapter=field][data-tc-run] [data-tf-hide] .tc-copy{opacity:0;pointer-events:none}
[data-taste-chapter=field] .tf-room{
  position:sticky;top:var(--tc-top,0px);align-self:start;grid-area:1 / 1 / -1;
  height:var(--tf-h);overflow:hidden;pointer-events:none;z-index:2;
}
[data-taste-chapter=field] .tf-photo{
  position:absolute;display:block;left:0;top:0;margin:0;max-width:none;max-height:none;object-fit:cover;
  box-shadow:0 .2vmin .3vmin -.1vmin #2019093d, .7vmin 2vmin 2.8vmin -1vmin #2019093d;
  transform-origin:50% 50%;
}
[data-taste-chapter=field][data-tc-run]::before{
  content:"";position:sticky;top:var(--tc-top,0px);align-self:start;grid-area:1 / 1 / -1;
  height:var(--tf-h);pointer-events:none;
  background:linear-gradient(119deg,#192d411f 0 11%,transparent 23% 60%,#192d4110 69% 71%,transparent 75%,#192d411a 87%),
    radial-gradient(ellipse at 38% 30%,#fffdfa22,transparent 58%);
}
[data-taste-chapter=field] .tc-copy:focus-visible {outline:2px solid currentColor;outline-offset:.45rem}
@media (max-width:860px),(max-aspect-ratio:11/10){
 [data-taste-chapter=field][data-tc-run] .tc-copy{width:min(84%,35rem)}
 [data-taste-chapter=field] h2{font-size:clamp(2.1rem,min(11.25vw,7.3svh),4.3rem)}
 [data-taste-chapter=field] .tc-copy p{font-size:clamp(1.02rem,2.1svh,1.35rem)}
}
@media (max-width:550px){
 [data-taste-chapter=field]:not([data-tc-run]) .tc-art{display:grid;grid-template-columns:1fr}
 [data-taste-chapter=field]:not([data-tc-run]) .tc-art img{width:100%}
}
[data-taste-chapter=field] .tf-photo[hidden]{display:none}
`;

function field({root,steps,text,n,pictures,img,wall,unit,smooth,mix}){
  const autoRoot=!root.hasAttribute('tabindex');
  const auto=text.map(t=>!t.hasAttribute('tabindex'));
  wall.className='tf-room';
  const cards=img.map(()=>{
    const photo=document.createElement('img');photo.alt='';photo.className='tf-photo';
    wall.append(photo);return photo;
  });
  let shiftFocus=false,mount=false,H,W,stride,small,last=-3,chosen=-1,frames;
  function off(){
    mount=false;wall.remove();last=-3;chosen=-1;shiftFocus=false;
    if(autoRoot)root.removeAttribute('tabindex');
    root.removeAttribute('data-tc-run');root.style.removeProperty('--tf-n');
    for(const [i,t] of text.entries()){
      steps[i].style.removeProperty('--tf-row');
      if(auto[i])t.removeAttribute('tabindex');
      steps[i].removeAttribute('data-tf-hide');t.style.removeProperty('--tf-y');t.style.removeProperty('--tf-x');
    }
  }
  function layout(){
    if(!mount){
      if(autoRoot)root.tabIndex=-1;
      root.style.setProperty('--tf-n',n);
      for(let i=0;i<n;i++){
        steps[i].style.setProperty('--tf-row',i+2);
        if(auto[i])text[i].tabIndex=-1;
      }
      root.setAttribute('data-tc-run','');root.prepend(wall);
    }
    H=wall.getBoundingClientRect().height;W=wall.clientWidth;
    stride=steps[0].getBoundingClientRect().height;
    small=matchMedia('(max-width:860px),(max-aspect-ratio:11/10)').matches;
    const hh=Math.max(...text.map(t=>t.offsetHeight));
    if(H<465||W<285||stride<1||hh>H*(small ? .366 : .488)||text.some(t=>t.scrollWidth>t.clientWidth+1))return off();
    for(const [k,im] of img.entries()){
      const p=cards[k],src=im.currentSrc||im.src;
      if(p.src!==src)p.src=src;
      p.style.objectPosition=getComputedStyle(im).objectPosition;
    }
    frames=pictures.map((pile,i)=>{
      // The next spread opens on its first photograph. At the end,
      // close on a second local detail or return to this same picture.
      const next=pictures[i+1]?.[0]??pile[1]??pile[0];
      const local=new Set([pile[0],next]);
      for(let d=0;d<n;d++){
        const set=pictures[(i+d)%n];
        for(const im of set)local.add(im);
      }
      const list=Array.from(local,im=>img.indexOf(im));
      const count=list.length,even=i%2===0;
      const split=i%3,dir=(even?1:-1);
      // Keep a contiguous reading area. Give the next image its own edge.
      const places=small?[
        [.33,.115,count>2 ? .62 : .87,.30,-3],
        [.68,.9,count>3 ? .65 : .86,.31,4],
        [.86,.065,.37,.31,7],
        [.127,.956,.39,.39,-6]
      ]:split===1?[
        [.198,.474,.49,.82,4],[.837,.988,.44,.38,-2],
        [.771,.04,.32,.205,-5],[.953,.045,.14,.29,5],
        [.413,.972,.239,.251,-8],[.015,.031,.215,.247,-7]
      ]:split===2?[
        [.725,.41,.436,.71,-3],[.445,.948,.247,.321,5],
        [.083,.014,.238,.28,-6],[.91,.934,.28,.26,7],
        [.3,.028,.117,.146,4],[.057,.929,.24,.25,-6]
      ]:[
        [.132,.423,.297,.565,-4],
        [.858,.607,.29,.534,4],
        [.735,.037,.302,.288,-6],
        [.279,.947,.27,.25,3],
        [.017,.884,.183,.253,-7],
        [.986,.127,.144,.29,5]
      ];
      const x=small ? 0 : split===1 ? .203 : split===2 ? -.239 : 0;
      const tiles=list.slice(0,places.length).map((idx,k)=>{
        const [x,y,w,h,angle]=places[k];
        return {idx,x:(!even&&small?1-x:x)*W,y:y*H,w:w*W,h:h*H,r:dir*angle*Math.min(1,1.9*H/W)};
      });
      return {tiles,x:x*W,exit:next===pile[0]?0:1};
    });
    mount=true;last=-3;
  }
  function camera(at){
    const i=Math.min(n-1,Math.max(0,Math.round(at)));
    const t=at-i,d=Math.abs(t),space=frames[i].tiles,aim=space[t<0?0:frames[i].exit];
    const p=smooth((d-.15)/.33),zoom=1+(Math.max(W/aim.w,H/aim.h)-1)*p;
    const grow=p+(small ? .83 : .58)*p*(1-p);
    const cx=mix(aim.x,W*.5,p),cy=mix(aim.y,H*.5,p);
    for(const [k,card] of cards.entries()){
      const a=space.find(v=>v.idx===k);
      card.hidden=!a;
      if(!a)continue;
      const target=a===aim;
      const z=target?1:zoom;
      const x=target?cx:cx+(a.x-aim.x)*z,y=target?cy:cy+(a.y-aim.y)*z;
      const w=target?mix(a.w,W+1,grow):a.w,h=target?mix(a.h,H+1,grow):a.h;
      const r=target?a.r*(1-p):a.r-aim.r*p;
      const style=card.style;
      style.zIndex=target&&p>0?'2':'1';
      style.width=w+'px';style.height=h+'px';
      style.transform='translate3d('+(x-w*.5)+'px,'+(y-h*.5)+'px,0) rotate('+r+'deg) scale('+z+')';
    }
    const offset=frames[i].x;
    const horiz=!small&&Math.abs(aim.x-W*.5-offset)>W*.27;
    const dx=horiz?Math.sign(W*.5+offset-aim.x)*p*W*.92:0;
    const dy=horiz?0:Math.sign(H*.5-aim.y)*p*H*(small?1.12:.9);
    const edge=horiz ? (offset ? .183 : .286) : .22;
    const active=p>edge?-1:i;
    for(const [k,block] of text.entries()){
      steps[k].toggleAttribute('data-tf-hide',k!==active);
      block.style.setProperty('--tf-x',k===i?Math.max(-W*.298,Math.min(W*.298,offset+dx))+'px':'0px');
      block.style.setProperty('--tf-y',k===i?(t*stride+dy)+'px':'0px');
    }
    if(chosen!==active){
      const previous=text[chosen];chosen=active;
      // Keep a key press from acting on a control covered by the next picture.
      if(previous?.contains(document.activeElement)||shiftFocus&&document.activeElement===root){
        shiftFocus=active===-1;
        (shiftFocus?root:text[active]).focus({preventScroll:true});
      }else shiftFocus=false;
      root.dispatchEvent(new CustomEvent('taste:step',{detail:{section:steps[active]||null,index:active}}));
    }
  }
  function draw(resize){
    if(resize)layout();
    if(!mount)return;
    const at=Math.min(n-.5,Math.max(-.5,(wall.getBoundingClientRect().top-root.getBoundingClientRect().top)/stride-.5));
    if(Math.abs(at-last)<.00001)return;
    last=at;camera(at);
  }
  function offset(i,key){if(mount&&(i!==chosen||key))return (i+.5)*stride}
  return {draw,off,offset};
}

export function fieldScript(){
  return cameraScript('field',field);
}
