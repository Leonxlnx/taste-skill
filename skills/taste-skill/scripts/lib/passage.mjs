// Carry an architectural opening from one photograph into the next.
import './help.mjs';

export const passageCue='Walk through an opening from one real view into the next. Set data-focal on each photo in percent. Match --tp-stone to the building.';
export const passageMatch=s=>/\b(?:hotels?|interiors?|room(?:s)?|villas?|cottages?|cabins?|guesthouses?|buildings?|palaces?|mansions?|courtyards?|gates?|lodges?|architecture|museum|innenr[aä]um\w*|zimmer\w*|architektur|ferienwohnung\w*|innenhof|villa|gebäude\w*)\b/i.test(s);

export const passageStyle=`[data-taste-chapter=passage]{
 --tp-h:calc(100svh - var(--tc-top,0px));
 --tp-stride:calc(1.13 * var(--tp-h));
 background:#152021;color:#fff;isolation:isolate;position:relative
}
[data-taste-chapter=passage] :is(section,.tc-art,.tc-copy){margin:0;box-sizing:border-box;min-width:0}
[data-taste-chapter=passage] > section{display:grid;position:relative;padding:0;scroll-margin-top:var(--tc-top,0px)}
[data-taste-chapter=passage] .tc-art img{width:100%;height:auto;max-height:80svh;display:block;object-fit:cover}
[data-taste-chapter=passage] .tc-copy{display:grid;justify-items:start;gap:1.55rem;padding:clamp(2rem,4vw,5rem) 6vw;overflow-wrap:anywhere}
[data-taste-chapter=passage] .tc-copy h2{color:inherit;font-size:clamp(3rem,min(7.5vw,11.8svh),11rem);line-height:.98;letter-spacing:-.05em;margin:0;text-wrap:balance}
[data-taste-chapter=passage] .tc-copy p {color:inherit;font-size:clamp(1.15rem,1.58vw,1.6rem);line-height:1.4;max-width:31ch;margin:0;text-wrap:pretty}
[data-taste-chapter=passage] .tc-copy a{color:inherit;text-underline-offset:.2em}
[data-taste-chapter=passage] .tc-copy :is(p+*,h2+*+*){margin-top:1.1rem}
[data-taste-chapter=passage][data-tc-run]{
  display:grid;grid-template-columns:minmax(0,1fr);
  grid-template-rows:calc(.5 * var(--tp-h)) repeat(var(--tp-n),var(--tp-stride)) calc(.5 * var(--tp-h));overflow:clip;
}
[data-taste-chapter=passage][data-tc-run] > section{
  grid-column:1;grid-row:var(--tp-row);pointer-events:none;
  place-items:center;scroll-margin-top:calc(var(--tc-top,0px) - var(--tp-h) * .065)
}
[data-taste-chapter=passage][data-tc-run] .tc-art{position:absolute;height:1px;width:1px;clip-path:inset(50%)}
[data-taste-chapter=passage][data-tc-run] .tc-copy{
  padding:0;width:38%;gap:clamp(1.1rem,2.2svh,2.2rem);z-index:3;pointer-events:auto;
  color:#fff;transform:translate3d(var(--tp-x,0px),var(--tp-y,0px),0);
}
[data-taste-chapter=passage][data-tc-run] [data-tp-hide] .tc-copy{opacity:0;pointer-events:none}
[data-taste-chapter=passage] .tp-room{
  position:sticky;top:var(--tc-top,0px);align-self:start;grid-area:1 / 1 / -1;
  height:var(--tp-h);overflow:hidden;pointer-events:none;z-index:1;
}
[data-taste-chapter=passage] .tp-wall{
  position:absolute;inset:0;z-index:1;
  overflow:hidden;background:
    linear-gradient(156deg,#2917082b,transparent 34%,#ffdfaa38 57%,transparent),
    linear-gradient(120deg,#eed396 0%,transparent 46%,#713a261a 65%),
    var(--tp-stone,#d5a77d);
  box-shadow:-.15rem 0 1.65rem #11090129,inset .12rem 0 .11rem #fff5d09c
}
[data-taste-chapter=passage] .tp-wall::before{
 content:"";position:absolute;inset:-5%;
 background:repeating-linear-gradient(121deg, #3420162b 0% 3%, #fff8cc4a 4% 16%, #23171011 17% 18%,
 #fff0c055 19% 23%,#2c190e14 24% 26%,#fff5ce2d 28% 42%,#381b141f 43% 46%);
 transform:translateX(var(--tp-graze))
}
[data-taste-chapter=passage] .tp-wall::after{
  content:"";position:absolute;inset:0;opacity:.23;mix-blend-mode:multiply;
  background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='170' height='170'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.61' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3CfeComponentTransfer%3E%3CfeFuncA type='linear' slope='3' intercept='-1'/%3E%3C/feComponentTransfer%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E")
}
[data-taste-chapter=passage] .tp-frame{
  position:absolute;display:block;left:0;top:0;overflow:hidden;
  width:100%;height:100%;margin:0;padding:0;contain:layout paint;
  border-radius:var(--tp-round,0);
  background:conic-gradient(from 6deg at 54% 36%,#5b402c,#b57845 29%,#fff2c2 40%,#ffebc5 59%,#a5683f 66%,#533b2a 90%,#5b402c);
  box-shadow:0 0 0 .5px #fff3da89,inset 0 0 .25rem #21120e54;
}
[data-taste-chapter=passage] .tp-frame[hidden]{display:none}
[data-taste-chapter=passage] .tp-frame > div{
  position:absolute;inset:var(--tp-lip);border-radius:inherit;overflow:hidden;
}
[data-taste-chapter=passage] .tp-frame > div::after{
  position:absolute;content:"";inset:0;border-radius:inherit;opacity:var(--tp-depth);
  box-shadow:inset .34vmin .61vmin .28vmin #20181466,inset 1vmin 1.65vmin 1.4vmin #0f150e66,
   inset 1.2vmin 1.4vmin 2.8vmin #0e100e54,inset 0 0 .11vmin .09vmin #ffffff9b;
}
[data-taste-chapter=passage] .tp-frame img{
  position:absolute;display:block;left:50%;top:50%;max-width:none;max-height:none;object-fit:cover;
  margin:0;transform:translate(calc(-50% + var(--tp-pan,0px)),calc(-50% + var(--tp-rise,0px))) scale(var(--tp-size));
}
[data-taste-chapter=passage] .tp-frame > div::before{
  content:"";position:absolute;inset:0;z-index:1;opacity:var(--tp-shade);
  background:linear-gradient(var(--tp-direction),#120f0cd6 0%,#100e0bb6 42%,#06090e30 72%,transparent)
}
[data-taste-chapter=passage] .tc-copy:focus-visible {outline:2px solid currentColor;outline-offset:.45rem}
@media (max-width:860px),(max-aspect-ratio:11/10){
 [data-taste-chapter=passage][data-tc-run] .tc-copy{width:min(86%,36rem)}
 [data-taste-chapter=passage] .tc-copy h2{font-size:clamp(2.35rem,min(12vw,7.9svh),5rem)}
 [data-taste-chapter=passage] .tc-copy p{font-size:clamp(1.04rem,2.18svh,1.42rem)}
}
`;

function passage(){
  if(!('ResizeObserver' in window&&'IntersectionObserver' in window&&'AbortController' in window&&
    CSS.supports('height:1svh')&&CSS.supports('overflow:clip')))return;
  const motion=matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active), print');
  const unit=t=>t<0?0:t>1?1:t;
  const smooth=t=>{t=unit(t);return t*t*(3-2*t)};
  const mix=(a,b,f)=>a+(b-a)*f;
  for(const root of document.querySelectorAll('[data-taste-chapter=passage]')){
    if(root.hasAttribute('data-tc-mounted'))continue;
    const steps=Array.from(root.children),n=steps.length;
    const text=steps.map(s=>s.querySelector(':scope > .tc-copy'));
    const pictures=steps.map(s=>Array.from(s.querySelectorAll(':scope > .tc-art > img')));
    if(n<2||n>5||pictures.some((p,i)=>!p.length||p.length>1||!text[i]||
      steps[i].tagName!=='SECTION'||steps[i].children.length!==2||
      !steps[i].firstElementChild.matches('.tc-art')||steps[i].firstElementChild.children.length!==p.length||
      p.some(im=>im.matches('[tabindex],[usemap],[contenteditable]'))))continue;
    const img=pictures.flat();
    const autoRoot=!root.hasAttribute('tabindex');
    const auto=text.map(t=>!t.hasAttribute('tabindex'));
    const wall=document.createElement('div'),actions=new AbortController();
    wall.setAttribute('aria-hidden','true');wall.className='tp-room';
    const opts={passive:true,signal:actions.signal};
    const stage=document.createElement('div');stage.className='tp-wall';wall.append(stage);
    const cards=img.map(()=>{
      const photo=document.createElement('img');photo.alt='';photo.className='tp-photo';
      const frame=document.createElement('div');frame.className='tp-frame';
      const cut=document.createElement('div');cut.append(photo);
      frame.append(cut);wall.append(frame);return frame;
    });
    let shiftFocus=false,frame=0,ended=false,near=true,mount=false,resize=true,H,W,stride,small,last=-3,chosen=-1,eyes;
    function off(){
      mount=false;wall.remove();last=-3;chosen=-1;shiftFocus=false;
      if(autoRoot)root.removeAttribute('tabindex');
      root.removeAttribute('data-tc-run');root.style.removeProperty('--tp-n');
      for(const [i,t] of text.entries()){
        steps[i].style.removeProperty('--tp-row');
        if(auto[i])t.removeAttribute('tabindex');
        steps[i].removeAttribute('data-tp-hide');t.style.removeProperty('--tp-y');t.style.removeProperty('--tp-x');
      }
    }
    function layout(){
      resize=false;
      if(motion.matches||img.some(im=>!im.naturalWidth||!im.complete))return off();
      if(!mount){
        if(autoRoot)root.tabIndex=-1;
        root.style.setProperty('--tp-n',n);
        for(let i=0;i<n;i++){
          steps[i].style.setProperty('--tp-row',i+2);
          if(auto[i])text[i].tabIndex=-1;
        }
        root.setAttribute('data-tc-run','');root.prepend(wall);
      }
      H=wall.getBoundingClientRect().height;W=wall.clientWidth;
      stride=steps[0].getBoundingClientRect().height;
      small=matchMedia('(max-width:860px),(max-aspect-ratio:11/10)').matches;
      const hh=Math.max(...text.map(t=>t.offsetHeight));
      if(H<465||W<285||stride<1||hh>H*(small ? .357 : .677)||text.some(t=>t.scrollWidth>t.clientWidth+1))return off();
      for(const [k,im] of img.entries()){
        const p=cards[k].firstChild.firstChild,src=im.currentSrc||im.src;
        if(p.src!==src)p.src=src;
        p.style.objectPosition=getComputedStyle(im).objectPosition;
      }
      eyes=img.map((im,i)=>{
        const card=cards[i],p=card.firstChild.firstChild;
        const [x,y,extra]=(im.dataset.focal||'').trim().split(/\s+/).map(v=>Number(v)/100);
        const focus=x>0&&x<1&&y>0&&y<1&&extra===undefined;
        const w=focus?im.naturalWidth:W,h=focus?im.naturalHeight:H;
        p.style.width=w+'px';p.style.height=h+'px';
        return focus?{x,y,w,h}:null;
      });
      mount=true;last=-3;
    }
    function camera(a){
      const i=Math.max(0,Math.min(n-1,Math.floor(a+.25))),u=a-i;
      const ease=t=>{t=unit(t);return t*t*t*(10+t*(-15+6*t))};
      const opening=ease((u-.15)/.54),side=i%2?-1:1;
      const arrive=ease((u+(i ? .19 : .4))/(i ? .212 : .376));
      const peek=(1-arrive)*(small ? .58 : .57);
      const edge=small?Math.min(W*.655,H*.36):Math.min(W*.32,H*.52);
      const offset=small?0:.248*W,lip=.493*(1-ease((u-.24)/.244));
      const distance=lip+peek;
      stage.style.transform=small?'translateY('+(-distance*H)+'px)':
        'translateX('+side*distance*W+'px) scaleX('+side+')';
      stage.style.setProperty('--tp-graze',((1-opening)*15-8*arrive)+'%');
      stage.hidden=i===n-1||opening===1||arrive===0;
      for(const [k,f] of cards.entries()){
        f.hidden=k!==i&&k!==i+1||k===i+1&&arrive===0;
        if(f.hidden)continue;
        const t=a-k,back=i===k;
        const grown=back?1:opening;
        const dx=side*(offset*(1-grown)+(back||small?0:W*peek));
        const dy=small?-H*(.245*(1-grown)+(back?0:peek)):0;
        const width=mix(edge,W,grown),height=mix((small ? .424 : .788)*H,H,grown);
        const bend=1-ease((grown-.42)/.55);
        const x=(W-width)*.5+dx,y=(H-height)*.5+dy;
        const corner=Math.min(width*.5,height*.485)*bend;
        const scale=1+.088*ease((t+.4)/1.1);
        const edgeSize=Math.min(W,H)*.028*bend;
        const set=(name,v)=>f.style.setProperty('--tp-'+name,v);
        f.style.width=width+'px';f.style.height=height+'px';
        f.style.zIndex=back?0:2;
        f.style.transform='translate3d('+x+'px,'+y+'px,0)';
        const point=eyes[k];
        if(point){
          // Keep the chosen point visible in the opening, then lead it away from the words.
          const {x,y,w,h}=point;
          const ax=small ? .5 : .5+(k%2 ? -.146 : .146)*grown,ay=small ? .5-.17*grown : .5;
          const cover=Math.max(width/w,height/h);
          const z=scale*Math.min(cover*1.72,Math.max(cover,
            ax*width/(x*w),(1-ax)*width/((1-x)*w),ay*height/(y*h),(1-ay)*height/((1-y)*h)));
          const pan=(a,b,target,origin)=>Math.max((a-b)*.5,Math.min((b-a)*.5,(target-.5)*a+(.5-origin)*b));
          set('size',z);set('pan',pan(width,w*z,ax,x)+'px');set('rise',pan(height,h*z,ay,y)+'px');
        }else set('size',scale*Math.max(width/W,height/H));
        set('depth',bend);set('lip',edgeSize+'px');
        set('round',corner+'px '+corner+'px 0 0');
        set('direction',small?'0deg':k%2?'270deg':'90deg');
        set('shade',(k?smooth((t+.35)/.09):1)*(k===n-1?1:1-smooth((t-.272)/.13)));
      }
      const focus=Math.max(0,Math.min(n-1,Math.round(a)));
      const active=a-focus>.246&&focus<n-1||a-focus<-.229&&focus>0?-1:focus;
      for(const [k,block] of text.entries()){
        steps[k].toggleAttribute('data-tp-hide',k!==active);
        const y=(a-k)*stride+(small?H*.255:H*.066);
        block.style.setProperty('--tp-x',(k%2?1:-1)*offset+'px');
        block.style.setProperty('--tp-y',y+'px');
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
    function draw(){
      frame=0;
      if(ended||(!near&&!resize))return;
      if(resize)layout();
      if(!mount)return;
      const at=Math.min(n-.5,Math.max(-.5,(wall.getBoundingClientRect().top-root.getBoundingClientRect().top)/stride-.5));
      if(Math.abs(at-last)<.00001)return;
      last=at;camera(at);
    }
    function request(){if(!frame&&!ended&&(near||resize))frame=requestAnimationFrame(draw)}
    function fit(){resize=true;request()}
    function jump(i){
      if(!mount)return;
      const st=parseFloat(getComputedStyle(wall).top)||0;
      const pos=root.getBoundingClientRect().top+(i+.5)*stride-st;
      if(Math.abs(pos)>1)scrollBy({top:pos,behavior:'instant'});
      cancelAnimationFrame(frame);near=true;draw();
    }
    root.addEventListener('focusin',e=>{
      const i=text.findIndex(t=>t.contains(e.target));
      if(i>=0&&e.target!==text[i]&&(i!==chosen||e.target.matches(':focus-visible')))jump(i);
    },opts);
    const size=new ResizeObserver(fit);size.observe(root);for(const t of text)size.observe(t);
    const view=new IntersectionObserver(e=>{near=e.at(-1).isIntersecting;request()},{rootMargin:'100% 0px'});
    view.observe(root);
    for(const im of img){
      im.addEventListener('load',fit,opts);im.addEventListener('error',fit,opts);
    }
    document.addEventListener('scroll',request,{...opts,capture:true});
    window.addEventListener('resize',fit,opts);motion.addEventListener('change',fit,opts);
    root.setAttribute('data-tc-mounted','');
    root.addEventListener('taste:change',fit,opts);
    root.addEventListener('taste:detach',e=>{
      if(e.target!==root)return;
      ended=true;
      cancelAnimationFrame(frame);view.disconnect();size.disconnect();actions.abort();off();
      root.removeAttribute('data-tc-mounted');
    },opts);
    request();
  }
}

export function passageScript(){
  return ("'use strict';\n("+passage+")();\n").replace(/\r\n?/g,'\n');
}
