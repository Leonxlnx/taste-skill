// End with the place, screening or performance that led to the action.
// Text and actions remain ordinary HTML. Only use supplied pictures on a site.
import './help.mjs';
import { endStyles } from './closing-style.mjs';
import { preview } from './closing-art.mjs';
import { hang } from './theatre.mjs';

export const closing={
  arch:'Open onto the view. Take its color into the footer.',
  mapfold:'Fold one panorama to show the chosen visit beside it. Keep the subject on one half.',
  curtain:'Part the curtain. Connect the chosen title to its action.'
};

function enter(host,dress){
  if(host.hasAttribute('data-te-ready')||!window.ResizeObserver||
    !getComputedStyle(host).getPropertyValue('--te-layout'))return;
  const one=host.dataset.tasteScene==='arch';
  const stage=host.querySelector(':scope > .te-walk > .te-stage');
  const lead=stage?.querySelector(':scope > .te-lead');
  const screen=stage?.querySelector(':scope > .te-screen');
  const list=host.querySelector(':scope > .te-bill');
  const rows=list?[...list.children]:[];
  const item=row=>row.querySelector(':scope > figcaption > h3');
  const note=row=>row.querySelector(':scope > figcaption > p');
  const frames=one?[screen]:rows;
  const images=frames.map(row=>row?.querySelector(':scope > img'));
  const focus='a,button,input,textarea,select,iframe,video,audio,[tabindex],[contenteditable]';
  if(!lead||!screen||stage.querySelector(focus)||!images.length||images.length>8||
     images.some(i=>!i||i.complete&&!i.naturalWidth))return;
  if(!one&&(list.querySelector(focus)||screen.children.length||
    rows.some(row=>!row.matches('figure')||!item(row)?.textContent.trim()||!note(row)||
      row.children.length!==2||row.querySelector('figcaption').children.length!==2)))return;

  // Images keep their original src, alt, focal point and load policy.
  const scope=new AbortController();
  const on=(el,key,fn)=>el.addEventListener(key,fn,{signal:scope.signal});
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const contrast=matchMedia('(forced-colors: active)');
  const buttons=[];
  const controls=document.createElement('div'),detail=document.createElement('p');
  let current=0,flight,old,ticket=0,cloth;
  const policy=images.map(img=>img.loading);
  function show(index){
    const stamp=++ticket;
    controls.removeAttribute('aria-busy');
    if(index===current)return;
    const img=images[index];
    if(img.complete&&img.naturalWidth)return change(index,true);
    // Keep the current work in place until the new selection is ready.
    controls.setAttribute('aria-busy','true');
    img.loading='eager';
    img.decode().then(()=>{
      if(stamp!==ticket||scope.signal.aborted)return;
      controls.removeAttribute('aria-busy');
      change(index,true);
    },()=>{if(stamp===ticket&&!scope.signal.aborted)close()});
  }
  function settle(){
    if(flight){flight.cancel();flight=null}
    if(old){old.hidden=true;old.removeAttribute('aria-hidden');old=null}
  }
  function change(index,announce){
    if(announce&&index===current)return;
    settle();
    const before=current;
    current=index;
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(index===i)));
    images.forEach((img,i)=>{img.hidden=index!==i});
    detail.textContent=note(rows[index]).textContent;
    if(!announce)return;
    if(!reduce.matches&&!contrast.matches&&images[before].animate){
      old=images[before];
      old.hidden=false;
      old.setAttribute('aria-hidden','true');
      flight=old.animate([{clipPath:'inset(0 0 0 0)',zIndex:1},{clipPath:'inset(0 0 100% 0)',zIndex:1}],
        {duration:500,easing:'cubic-bezier(.58,.04,.16,1)',fill:'forwards'});
      const turn=flight;
      turn.finished.then(()=>{if(flight===turn)settle()},()=>{});
    }
    host.dispatchEvent(new CustomEvent('taste:pick',{bubbles:true,detail:{index}}));
  }

  host.setAttribute('data-te-ready','');
  if(!one){
    controls.className='te-choices';
    detail.className='te-note';
    detail.setAttribute('aria-live','polite');
    list.before(controls,detail);
    for(const [index,row] of rows.entries()){
      screen.append(images[index]);
      if(rows.length===1){
        const title=document.createElement('h3');
        title.textContent=item(row).textContent;
        controls.append(title);
      }else{
        const b=document.createElement('button');
        b.type='button';b.textContent=item(row).textContent;
        on(b,'click',()=>show(index));
        buttons.push(b);
        controls.append(b);
      }
    }
    list.hidden=true;
    change(0,false);
  }

  function measure(){
    settle();
    const narrow=host.clientWidth<=740;
    // Keep an ordinary layout for long translations, large text, narrow
    // columns, reduced motion, forced colors and unsupported timelines.
    const short=one&&narrow ? .38 : .77;
    const ok=host.clientWidth>=300&&host.clientWidth>=innerWidth*.7&&innerHeight>=580&&
      lead.scrollWidth<=lead.clientWidth+1&&lead.getBoundingClientRect().height<=innerHeight*short&&
      !reduce.matches&&!contrast.matches&&CSS.supports('animation-timeline:view()');
    host.toggleAttribute('data-te-travel',ok);
    if(ok&&dress&&!cloth)cloth=dress(stage);
    if(!ok&&cloth){cloth.remove();cloth=null}
  }
  const ro=new ResizeObserver(measure);
  ro.observe(lead);
  on(window,'resize',measure);
  on(reduce,'change',measure);
  on(contrast,'change',measure);
  function close(){
    settle();scope.abort();ro.disconnect();
    controls.remove();detail.remove();cloth?.remove();
    if(!one){
      images.forEach((img,i)=>{img.hidden=false;img.loading=policy[i];rows[i].prepend(img)});
      list.hidden=false;
    }
    host.removeAttribute('data-te-ready');
    host.removeAttribute('data-te-travel');
  }
  for(const img of images)on(img,'error',close);
  on(host,'taste:detach',e=>{if(e.target===host)close()});
  measure();
}
export function ending(mode,pool,stills,seed=0){
  const one=mode==='arch',night=!one;
  const n=one?1:Math.min(4,Math.max(1,pool||3));
  const names=['Night bus','Docklands','Sunday lights','Midnight crossing'];
  const notes=['The last bus leaves with one passenger aboard.','Two neighbours on opposite sides of the canal exchange letters.',
    'A village gets its first floodlit football pitch.','One empty ferry trip before the season begins.'];
  function markup(sample){
    const count=sample&&stills?stills.length:n;
    const cases=Array.from({length:one?1:count},(_,i)=>i);
    const image=i=>{
      const src=sample?stills?.[i]??preview(one,i):'view-'+(i+1)+'.webp';
      const alt=sample?(stills?'Picture '+(i+1):one?'Sailboat at the foot of the mountains':'Study for '+names[i]):'';
      return '<img src="'+src+'" alt="'+alt+'" loading="lazy">';
    };
    const title=sample?(one?'The view from the room':'Coming up'):'<!-- Short heading -->';
    const words=sample?'From the window you can see the first ferry pull in.':'<!-- One detail from the view -->';
    const work=one?'':cases.map(i=>
      '    <figure>\n      '+image(i)+'\n      <figcaption><h3>'+
      (sample?stills?'View '+(i+1):names[i]:'<!-- Title -->')+'</h3><p>'+
      (sample?stills?'Add the description.':notes[i]:'<!-- One passage -->')+'</p></figcaption>\n    </figure>').join('\n');
    return '<section data-taste-scene="'+mode+'">\n'+
      '  <div class="te-walk">\n    <div class="te-stage">\n'+
      '      <div class="te-lead"><h2>'+title+'</h2>'+(one?'<p>'+words+'</p>':'')+'</div>\n'+
      '      <div class="te-screen">'+(one?image(0):'')+'</div>\n'+
      '    </div>\n  </div>\n'+
      (one?'':'  <div class="te-bill">\n'+work+'\n  </div>\n')+
      '  <div class="te-next">'+(sample?'<a href="#study">Back to the start</a>':'<!-- Existing choice, terms and working action -->')+'</div>\n</section>\n';
  }
  const css=endStyles(mode,seed);
  const script="(()=>{\n'use strict';\n"+enter+(one?'':'\n'+hang)+
    '\nfor(const el of document.querySelectorAll(\'[data-taste-scene="'+mode+'"]\'))enter(el'+(one?'':',hang')+');\n})();\n';
  const hints=one?
    'Keep the subject near the center. Check both crops. Set object-position on the img.\n  If the view suggests a change of ground, carry its color into .te-next and the footer.':
    'Use 1–8 figures. Keep the title and description plain. Set object-position per film.\n  On taste:pick use event.detail.index (from 0) to update the existing action if needed.\n  Set --te-cloth for the curtain. Choose a dark color and check the title.';
  const template='<!-- End the page before the footer. Use at full width outside .ts-flow.\n'+
    '  Link scene.css and defer scene.js. Send taste:detach to this section before removal.\n'+
    '  Supply src, alt and real copy. Keep controls in .te-next.\n  '+hints+' -->\n'+markup(false);
  const hint=stills?'Private picture preview. Replace the sample copy.':'Study only. Replace art and copy.';
  return {'scene-template.html':template,'scene.css':css,'scene.js':script,
    'scene.html':'<!doctype html>\n<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">\n'+
      '<title>Last view · '+mode+'</title><link rel="stylesheet" href="scene.css"><script defer src="scene.js"></script>\n'+
      '<style>body{margin:0;font:110%/1.45 system-ui;color:'+(night?'#fff5ed':'#113e41')+';background:'+(night?'#1a1216':'#f7f1df')+'}'+
      'main>p{margin:0;padding:7svh 5vw}a{color:inherit;text-underline-offset:.2em}.te-next{text-align:center}</style>\n'+
      '<body><main id="study"><p>'+hint+' Scroll to the end.'+(night?' Choose a title.':'')+'</p>\n'+markup(true)+'</main></body></html>\n'};
}
