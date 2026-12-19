// Files written into the project. The ordinary image is also the fallback.
import './help.mjs';

export const plateCSS=`
[data-ts-expose][data-ts-pin]::after{content:"";display:block;height:var(--ts-travel,66svh)}
[data-ts-expose][data-ts-pin] [data-ts-still]{position:sticky;top:0}
taste-aperture{display:block;position:relative;isolation:isolate;width:100%;height:100%;overflow:hidden;overflow:clip}
taste-aperture > img:first-child{width:100%;height:100%;object-fit:contain}
taste-aperture > img[data-ts-light]{display:none}
taste-aperture[data-ts-open] > img:nth-child(n){
 display:block;position:absolute;inset:auto;top:0;left:0;max-inline-size:none;max-block-size:none;
 width:var(--ts-iw);height:var(--ts-ih);object-fit:fill;margin:0;
 transform-origin:0 0;transform:var(--ts-lens);opacity:var(--ts-room)
}
taste-aperture[data-ts-open] > img[data-ts-light]{
 -webkit-mask:var(--ts-mask) center / 100% 100% no-repeat;
 mask:var(--ts-mask) center / 100% 100% no-repeat;
 opacity:var(--ts-pane);pointer-events:none
}
`.trim()+'\n';

export function expose(){
  const tag='taste-aperture';
  if(!('customElements'in window)||customElements.get(tag)||!window.ResizeObserver||
    !(CSS.supports('mask-size','100% 100%')||CSS.supports('-webkit-mask-size','100% 100%')))return;
  const unit=t=>Math.max(0,Math.min(1,t));
  const ease=t=>unit(t)**2*(3-2*unit(t));
  class Aperture extends HTMLElement {
    static get observedAttributes(){return ['progress','bounds']}
    attributeChangedCallback(name){
      if(name==='progress'&&this.manual&&this.hasAttribute(name))this.tick();
      else this.refresh?.();
    }
    connectedCallback(){
      const signal=(this.controller=new AbortController()).signal;
      const reduced=matchMedia('(prefers-reduced-motion: reduce)');
      const image=()=>this.querySelector(':scope > img:not([data-ts-light])');
      const set=(name,value)=>this.style.setProperty('--ts-'+name,String(value));
      const size=new ResizeObserver(()=>layout());
      const watched=new Set();
      const watch=el=>{if(el&&!watched.has(el)){size.observe(el);watched.add(el)}};
      let lens=null,scene=null,range=1,last=-1,request=0,light=null;
      const paint=()=>{
        request=0;
        if(!lens||signal.aborted)return;
        const t=this.manual?unit(Number(this.getAttribute('progress'))||0):unit(-scene.getBoundingClientRect().top/range);
        if(t===last)return;
        last=t;
        const n=ease(t/.96);
        const [x,y,k]=lens.map(([a,b])=>a+(b-a)*n);
        set('lens','matrix('+k+',0,0,'+k+','+x+','+y+')');
        set('room',ease((t-.06)/.79));
        set('pane',1-ease((t-.88)/.10));
      };
      this.tick=()=>{if(!request&&lens)request=requestAnimationFrame(paint)};
      const reset=()=>{
        this.removeAttribute('data-ts-open');
        scene?.removeAttribute('data-ts-pin');
        lens=null;
      };
      const layout=this.refresh=()=>{
        if(signal.aborted||!this.isConnected)return;
        const pic=image(),frame=this.closest('[data-ts-still]');
        const manual=this.manual=this.hasAttribute('progress');
        scene=this.closest('[data-ts-expose]');
        watch(this);watch(frame);watch(scene);
        const css=getComputedStyle(this);
        const marks=(this.getAttribute('bounds')||'').trim().split(/\s+/).map(Number);
        const [l,t,r,b]=marks;
        const rect=this.getBoundingClientRect();
        const a=rect.width,d=rect.height;
        if(!pic||!pic.naturalWidth||reduced.matches||a<1||d<1||
          !css.getPropertyValue('--ts-mask').trim()||marks.length!==4||
          !(0<=l&&l<r&&r<=1&&0<=t&&t<b&&b<=1)||
          (!manual&&(!scene||!frame||frame.offsetHeight>innerHeight+4))){
          reset();return;
        }
        const w=pic.naturalWidth,h=pic.naturalHeight;
        if(!light){
          light=new Image();light.alt='';light.dataset.tsLight='';
          light.setAttribute('aria-hidden','true');
          this.append(light);
        }
        if(light.src!==pic.currentSrc)light.src=pic.currentSrc;
        const factor=(prop,def)=>Math.min(6,Math.max(.05,+css.getPropertyValue('--ts-'+prop)||def));
        const first=Math.min(a*factor('cut-width',.85)/((r-l)*w),d*factor('cut-height',.8)/((b-t)*h));
        const full=Math.min(a/w,d/h);
        const safe=Math.min(a*.92/((r-l)*w),d*.95/((b-t)*h),Math.max(a/w,d/h));
        const end=Math.max(full,Math.min(safe,full*factor('pull',1)));
        const trip=(room,len,center)=>{
          const left=room-len*end;
          return [room/2-center*first,left<0?Math.max(left,Math.min(0,room/2-center*end)):left/2];
        };
        lens=[trip(a,w,(l+r)*w/2),trip(d,h,(t+b)*h/2),[first,end]];
        scene?.toggleAttribute('data-ts-pin',!manual);
        if(!manual)range=Math.max(1,scene.offsetHeight-frame.offsetHeight);
        set('iw',w+'px');set('ih',h+'px');last=-1;paint();
        this.setAttribute('data-ts-open','');
      };
      const mutation=new MutationObserver(layout);
      mutation.observe(this,{childList:true});
      const onLoad=event=>{if(event.target===image())layout()};
      this.addEventListener('load',onLoad,{signal,capture:true});
      this.addEventListener('error',onLoad,{signal,capture:true});
      window.addEventListener('resize',layout,{signal});
      window.addEventListener('scroll',this.tick,{signal,passive:true});
      window.addEventListener('load',layout,{signal});
      reduced.addEventListener('change',layout,{signal});
      signal.addEventListener('abort',()=>{
        size.disconnect();mutation.disconnect();cancelAnimationFrame(request);
        reset();light?.remove();this.refresh=null;this.tick=()=>{};
      },{once:true});
      layout();
    }
    disconnectedCallback(){this.controller?.abort()}
  }
  customElements.define(tag,Aperture);
}

export function plateFiles({report,w,h,mask,src,alt,paper},css,js) {
  const clean=str=>str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  const box=report.bounds;
  const screen=box&&report.percent<100;
  let key=2166136261;
  for(let i=0;i<mask.length;i++)key=Math.imul(key^mask.charCodeAt(i),16777619)>>>0;
  const className='cut'+key.toString(36);
  const scope='taste-aperture.'+className;
  const url=screen?'url("'+mask+'")':'none';
  const picture=`<img width="${w}" height="${h}" src="photo.webp" alt="${clean(alt)}">`;
  const work=`<taste-aperture class="${className}" bounds="${box?box.join(' '):''}">
  ${picture}
</taste-aperture>`;
  // Keep the full image and its alpha mask separate. A static silhouette
  // can travel through other sections without the viewport-height reveal.
  let style='',cutout='';
  if(screen){
    const sel='.ts-cut.'+className;
    const [x,y,r,b]=box,W=r-x,H=b-y;
    const pct=v=>+(v*100).toFixed(5)+'%';
    cutout='<span class="ts-cut '+className+'">'+picture+'</span>\n';
    style=scope+','+sel+'{--ts-mask:'+url+'}\n'+
      sel+'{display:block;width:100%}\n'+
      sel+' > img{display:block;width:100%;height:auto;margin:0}\n'+
      '@supports (aspect-ratio:1) and ((mask-size:cover) or (-webkit-mask-size:cover)){\n'+
      sel+'{position:relative;overflow:hidden;--ts-cut-ratio:'+ +(w*W/(h*H)).toFixed(8)+';aspect-ratio:var(--ts-cut-ratio)}\n'+
      sel+' > img{position:absolute;inset:auto;top:'+pct(-y/H)+';left:'+pct(-x/W)+';max-width:none;max-height:none;'+
        'width:'+pct(1/W)+';height:'+pct(1/H)+';object-fit:fill;'+
        '-webkit-mask:var(--ts-mask) 0 0/100% 100% no-repeat;mask:var(--ts-mask) 0 0/100% 100% no-repeat}\n}\n';
  }
  const stage=`body{margin:0;background:${paper}}
[data-ts-still]{height:100svh;box-sizing:border-box;padding:4svh 4vw}
taste-aperture{--ts-cut-width:.78;--ts-cut-height:.78}
@media(max-aspect-ratio:4/5){taste-aperture{--ts-cut-width:.94;--ts-pull:1.55}}`;
  const head='<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Exposure</title>';
  const main='<main data-ts-expose><div data-ts-still>\n'+work+'\n</div></main>';
  const demo=head+'\n<link rel="stylesheet" href="aperture.css"><link rel="stylesheet" href="mask.css">\n<style>'+stage+'</style></head>\n<body>'+main+'<script src="aperture.js"><\/script></body></html>\n';
  const standalone=()=>head+'\n<style>'+css+style+stage+'</style></head>\n<body>'+main.replace('src="photo.webp"',()=> 'src="'+src+'"')+'<script>'+js+'<\/script></body></html>\n';
  const use=`Scroll example.html. Edit locally in index.html. Both contain a preview.
Use a cleared photo with credits and alt text. Keep its proportions and orientation.
${screen?'Static cutout. Paste cutout.html into a sized parent. Link mask.css. Check edges.\n':''}Reveal. Put work.html in a sized slot. Give the viewport-height parent data-ts-still.
Include any menu and title in that parent. Wrap it in a plain block with data-ts-expose.
Keep one scene per wrapper. Remove conflicting image fit rules.
Link aperture.css and mask.css, then load aperture.js once.
Set --ts-cut-width and --ts-cut-height as fractions of the slot.
Try --ts-pull:1.5 on phones and --ts-travel on the wrapper to change reveal length.
For manual control animate progress from 0 to 1 on taste-aperture. No added pin.
Call refresh() after mask changes. Reduced motion or no script shows the full image.
${screen?'Check the silhouette, halfway frame and final edges.':'Adjust the mask or use a still.'}
`;
  return {standalone,files:{...(screen&&{'cutout.html':cutout}),'example.html':demo,'aperture.css':css,'aperture.js':js,'work.html':work+'\n','mask.css':style,'use.txt':use}};
}
