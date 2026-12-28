// One photograph per place. Keep the buttons still while the selected
// print and the previous one trade places. Original links work alone.
import './help.mjs';

export function exchange(title,links,icon){
  return '<section class="ts-tray" aria-label="'+title+'" style="--slots:'+(links.length-1)+'">\n'+
    '  <div class="ts-prints">'+links.join('\n    ')+'</div>\n'+
    '  <div class="ts-caption"><div class="ts-selected" aria-live="polite" aria-atomic="true"></div></div>\n'+
    '  <span class="ts-error" role="status"></span>\n'+
    '  <template>'+icon('arrows-pointing-out')+'</template>\n'+
    '  <dialog><button type="button" aria-label="Close">'+icon('x-mark')+'</button><img alt=""></dialog>\n'+
    '</section>';
}

export function printSwap(){
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  for(const tray of document.querySelectorAll('.ts-tray:not([data-ready])')){
    if(!window.HTMLDialogElement||!CSS.supports('container-type:inline-size'))continue;
    const find=s=>tray.querySelector(s),box=find('.ts-prints'),output=find('.ts-selected');
    const error=find('.ts-error'),links=[...box.children],dialog=find('dialog'),full=find('dialog img');
    const labels=new Map(),moving=new Map();
    const fit=node=>[node.offsetLeft,node.offsetTop,node.clientWidth,node.clientHeight];
    function stop(){
      for(const {a}of moving.values())a.cancel();
      moving.clear();
      motion.removeEventListener('change',stop);
    }
    function position(photo){
      const active=moving.get(photo);
      if(active){
        const {a,at}=active,t=a.effect.getComputedTiming().progress;
        a.cancel();
        moving.delete(photo);
        if(t!==null)return at(t);
      }
      return fit(photo.parentElement);
    }
    // Project the same source rectangle into each slot. Interpolate
    // using a uniform scale. Clip at the actual focal point of this image.
    function move(photo,start,front){
      const end=fit(photo.parentElement);
      const w=photo.naturalWidth,h=photo.naturalHeight;
      if(!w||!h||!start[2]||!end[2]||!photo.animate||motion.matches||document.hidden)return;
      const [x,y]=photo.style.objectPosition.split(' ').map(v=>parseFloat(v)/100);
      // The leading edge gets there first, so the two prints never
      // meet in a tiny rectangle leaving the rest of the stage bare.
      const at=t=>{
        const edge=(a,b)=>a+(b-a)*(b<a?1-(1-t)**4:t**4);
        const [l,u,a,b]=start,[r,v,c,d]=end,x=edge(l,r),y=edge(u,v);
        return [x,y,-edge(-l-a,-r-c)-x,-edge(-u-b,-v-d)-y];
      };
      const frame=([l,t,a,b])=>{
        const z=Math.max(a/w,b/h);
        const dx=w-a/z,dy=h-b/z;
        const inset=[y*dy,(1-x)*dx,(1-y)*dy,x*dx];
        const left=l-end[0]-x*dx*z,top=t-end[1]-y*dy*z;
        return {width:w+'px',height:h+'px',zIndex:front?2:1,
          transform:'translate('+left+'px,'+top+'px) scale('+z+')',
          clipPath:'inset('+inset.map(n=>Math.max(0,n)+'px').join(' ')+')'};
      };
      const a=photo.animate(Array.from({length:13},(_,i)=>frame(at(i/12))),
        {duration:485,easing:'cubic-bezier(.48,.16,.24,1)'});
      moving.set(photo,{a,at});
      motion.addEventListener('change',stop);
      a.onfinish=()=>{
        if(moving.get(photo)?.a===a)moving.delete(photo);
        if(!moving.size)stop();
      };
    }
    let pending;
    const buttons=links.map(link=>{
      const photo=link.querySelector('img'),label=link.querySelector('span');
      label.querySelector('b').className='ts-title';
      const reserve=label.cloneNode(true);
      reserve.setAttribute('aria-hidden','true');
      output.after(reserve);
      labels.set(photo,{label,paper:link.dataset.paper,ink:link.dataset.ink});
      photo.loading='eager';
      const button=document.createElement('button');
      button.type='button';
      button.append(photo);
      link.replaceWith(button);
      return button;
    });
    const main=buttons[0];
    main.setAttribute('aria-haspopup','dialog');
    main.append(find('template').content.cloneNode(true));
    function describe(slot){
      const photo=slot.firstElementChild,{label,paper,ink}=labels.get(photo);
      slot.setAttribute('aria-label',label.querySelector('b').textContent);
      slot.setAttribute('aria-description',photo.alt);
      if(slot===main){
        output.replaceChildren(label);
        main.style.setProperty('--swatch',paper);
        main.style.setProperty('--ink',ink);
      }
    }
    for(const slot of buttons){
      describe(slot);
      slot.addEventListener('click',async()=>{
        if(pending?.slot===slot)return;
        pending?.slot.removeAttribute('aria-busy');
        const ticket=pending={slot},photo=slot.firstElementChild;
        error.textContent='';
        if(!photo.complete||!photo.naturalWidth){
          slot.setAttribute('aria-busy','true');
          try{
            if(photo.complete)photo.src=photo.src;
            await photo.decode();
          }catch{
            if(ticket===pending){
              error.textContent=(tray.dataset.unavailable||'Could not load this photo.')+' '+photo.alt;
              slot.removeAttribute('aria-busy');
              pending=null;
            }
            return;
          }
        }
        if(ticket!==pending)return;
        pending=null;
        slot.removeAttribute('aria-busy');
        if(!slot.isConnected||photo!==slot.firstElementChild)return;
        if(slot===main){
          stop();
          full.src=photo.src;full.alt=photo.alt;
          dialog.setAttribute('aria-label',main.getAttribute('aria-label'));
          if(!dialog.open)dialog.showModal();
          return;
        }
        const original=main.firstElementChild,small=position(photo),large=position(original);
        main.prepend(photo);slot.replaceChildren(original);
        describe(slot);describe(main);
        move(original,large,false);
        move(photo,small,true);
      });
    }
    tray.dataset.ready='';
    dialog.querySelector('button').addEventListener('click',()=>dialog.close());
    dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
    if(window.ResizeObserver)new ResizeObserver(stop).observe(box);
  }
}

export const printCSS=`
.ts-tray {
  --gap: clamp(.45rem, 1.15vw, 1.25rem);
  container-type: inline-size;
  isolation: isolate;
  font: 500 1rem/1.35 "Instrument Sans", system-ui, sans-serif;
  overflow-wrap: anywhere; color-scheme: only light;
}
.ts-tray *, .ts-tray { box-sizing: border-box }
.ts-tray .ts-prints {
  display: grid;
  grid-template-columns: repeat(auto-fit,minmax(min(100%,16rem),1fr));
  gap: var(--gap);
}
.ts-tray .ts-prints a { color: inherit; text-decoration: none }
.ts-tray .ts-prints a img { display: block; width: 100%; aspect-ratio: 1.3; object-fit: cover; margin-bottom: .6rem }
.ts-tray small { display: block; font-size: 1rem; line-height: 1.3 }
.ts-tray[data-ready] .ts-prints {
  position: relative; overflow: clip; isolation: isolate;
  grid-template-columns: repeat(var(--slots), minmax(0,1fr));
  grid-template-rows: clamp(17rem, 90cqi, 70svh) clamp(3.25rem, 18cqi, 7rem);
}
.ts-tray button {
  position: relative; min-width: 0; min-height: 0; margin: 0; padding: 0;
  border: none; border-radius: 0; color: inherit; cursor: pointer;
  background: color-mix(in srgb,currentColor 8%,transparent);
  overflow: visible;
}
.ts-tray button:focus-visible { outline: none }
.ts-tray button:focus-visible::after {
  content: ""; position: absolute; inset: 3px; z-index: 4;
  border: 3px solid white; outline: 2px solid black; box-shadow: inset 0 0 0 2px black;
}
.ts-tray [aria-haspopup] { grid-column: 1/-1; cursor: zoom-in }
.ts-tray .ts-prints button img {
  pointer-events: none; position: absolute; left: 0; top: 0;
  width: 100%; height: 100%; max-width: none; max-height: none; object-fit: cover; transform-origin: 0 0;
}
.ts-tray svg {
  background: var(--swatch,#fff); color: var(--ink,#151515); position: absolute;
  width: 2.85rem; height: 2.85rem; right: var(--gap); top: var(--gap);
  padding: .8rem; border-radius: 50%; z-index: 3;
}
.ts-tray [aria-haspopup]:is(:focus-visible,:hover) svg { padding: .63rem }
.ts-tray[data-ready] .ts-caption {
  display: grid; grid-template-columns: minmax(0,1fr); align-items: start;
  padding-top: max(1rem,var(--gap));
  font-size: clamp(1.75rem,4.4cqi,4.5rem); line-height: 1.06;
}
.ts-tray .ts-caption > * { grid-area: 1/1 }
.ts-tray .ts-caption [aria-hidden] { visibility: hidden }
.ts-tray .ts-caption span { display: flex; align-items: baseline; flex-wrap: wrap; gap: .55rem 1.1rem }
.ts-tray dialog {
  padding: 0; border: 0; background: transparent;
  max-width: 98vw; max-height: 96svh; overflow: visible;
}
.ts-tray dialog::backdrop { background: rgb(0 0 0 / .92) }
.ts-tray dialog img { display: block; max-width: 98vw; max-height: 96svh }
.ts-tray dialog button { position: absolute; top: var(--gap); right: var(--gap); width: 3rem; height: 3rem }
.ts-tray dialog svg { inset: 0; width: 100%; height: 100% }
@container (min-width: 42rem) {
  .ts-tray[data-ready] .ts-prints {
    grid-template-columns: minmax(0,1fr) clamp(9rem,20cqi,22rem);
    grid-template-rows: repeat(var(--slots),minmax(0,1fr));
    height: clamp(25rem, 56cqi, 82svh);
  }
  .ts-tray [aria-haspopup] { grid-column: 1; grid-row: 1/-1 }
  .ts-tray[data-ready] .ts-prints:has(> :nth-child(2):last-child) { grid-template-columns: 1.65fr 1fr }
}
`;
