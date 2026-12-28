// A small physical index for pages where searching a collection matters.
import './help.mjs';

export const drawerCue='Answer one question. Lift the source from the index. Show the result in the same colors.';
export const drawerMatch=summary=>/\b(?:archives?|records?|documents?|help (?:pages?|cent(?:er|re))|web pages|sites|web data|indexing|knowledge base|search|catalog(?:ue)?s?|dokumente?|webseiten?|suche|einträge?|kataloge?)\b/i.test(summary);

const style=`[data-taste-chapter=drawer]{
 --td-ink:#30363d;--td-paper:#fcfaf5;--td-bits:#c4cbd3;--td-copy:#111b23;
 --td-height:calc(100svh - var(--tc-top,0px));
 position:relative; isolation:isolate;
}
[data-taste-chapter=drawer] > section{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:center;padding:5vw;gap:6vw}
[data-taste-chapter=drawer] .tc-copy{min-width:0;overflow-wrap:anywhere}
[data-taste-chapter=drawer] .tc-art{min-width:0;overflow-wrap:anywhere}
[data-taste-chapter=drawer] .tc-art ol{padding:0;list-style-type:none;columns:2;column-gap:1.75rem}
[data-taste-chapter=drawer] .tc-art li{padding-block:.3em;font-size:1.05rem}
[data-taste-chapter=drawer] .tc-art li[data-current]{font-weight:750}
[data-taste-chapter=drawer] .tc-art pre{font:500 1.05rem/1.5 ui-monospace,Consolas,monospace;white-space:pre-wrap;overflow-wrap:anywhere;max-width:100%}
[data-taste-chapter=drawer] .tc-art article h3{font-size:clamp(1.6rem,2.1vw,3rem);line-height:1.13}
[data-taste-chapter=drawer] .tc-art article p{font-size:1.2rem;line-height:1.5}
[data-taste-chapter=drawer] mark{color:var(--td-copy);background:var(--td-bits)}
[data-td-run]{display:grid;grid-template-columns:100%;grid-template-rows:repeat(var(--td-n),auto)}
[data-taste-chapter=drawer][data-td-run] > section {display:contents}
[data-td-run] .tc-copy{display:grid;grid-column:1;align-content:center;justify-items:start;grid-row:var(--td-row);scroll-margin-top:var(--tc-top,0px);width:45%;box-sizing:border-box;padding:3rem 0 3rem 6vw;min-height:max(21rem,calc(var(--td-height)*.55));z-index:1}
@media(min-width:801px){
 [data-td-run] section:is(:first-of-type,:last-of-type) .tc-copy{min-height:calc(var(--td-height)*.71)}
}
[data-td-run] section:first-of-type .tc-art{position:absolute;height:1px;width:1px;overflow:hidden;clip-path:inset(50%);white-space:normal}
[data-td-run] .td-desk{grid-column:1;grid-row:1/-1;align-self:start;position:sticky;top:var(--tc-top,0px);height:var(--td-height);pointer-events:none;overflow:clip;user-select:none;isolation:isolate}
[data-td-run] .td-space{position:absolute;width:720px;height:660px;left:var(--td-x);margin:-330px 0 0 -360px;top:50%;perspective:1920px;transform:scale(var(--td-unit));font: inherit;color:var(--td-copy)}
[data-td-run] .td-space *{box-sizing:border-box}
[data-td-run] .td-rig,[data-td-run] .td-tray,[data-td-run] .td-sheets{width:0;height:0;position:absolute;transform-style:preserve-3d}
[data-td-run] .td-rig{left:50%;top:50%}
[data-td-run] .td-rig div, .td-rig span{position:absolute;display:block}
[data-td-run] .td-rig .td-dust{width:850px;height:680px;left:-392px;top:-140px;transform:rotateX(90deg) translateZ(-5px);background:radial-gradient(closest-side,#0c2e1cd1 0%,#14362683 46%,#153c2e2e 75%,transparent 100%)}
[data-td-run] .td-rig .td-shadow{width:390px;height:382px;left:-195px;top:10px;transform:rotateX(90deg) translateZ(3px);background:#10261bbc;border-radius:20px;box-shadow:0 6px 26px 26px #152b1d6e, 14px 0 50px #11302146}
[data-td-run] .td-tray{--a:color-mix(in srgb,var(--td-ink) 70%,black);--b:color-mix(in srgb,var(--td-ink) 92%,white);--c:color-mix(in srgb,var(--td-ink) 46%,black)}
[data-td-run] .td-wall{width:402px;height:150px;left:-201px;top:50px;background:linear-gradient(165deg,#fff1,transparent 55%,#0002),var(--td-ink);box-shadow:inset 0 2px #ffffff52, inset 0 5px 5px #fff1,inset 2px 0 2px #fff3,inset -2px -1px 3px #0005, inset 0 -4px 2px #0002}
[data-td-run] .td-right{width:394px;left:-197px;background:linear-gradient(16deg,#0004,#0000),var(--a);transform:translateX(200px) rotateY(90deg)}
[data-td-run] .td-left{width:394px;left:-197px;background:var(--c);transform:translateX(-200px) rotateY(-90deg)}
[data-td-run] .td-tail{background:var(--c);transform:translateZ(-196px)}
[data-td-run] .td-front{border-radius:4px;transform:translateZ(197px)}
[data-td-run] .td-cap{width:406px;height:398px;left:-203px;top:-150px;transform:rotateX(90deg);box-sizing:border-box;border:13px solid var(--b);border-radius:6px;box-shadow:inset 0 3px 4px #0006,0 1px 2px #fff7}
[data-td-run] .td-floor{width:398px;height:393px;left:-199px;top:4px;transform:rotateX(90deg);background:var(--c)}
[data-td-run] .td-metal{height:86px;width:235px;left:82px;top:30px;border-radius:7px;background:linear-gradient(105deg,#ede9cb,#b4b1a1 19%,#e0dbbe 46%,#fdfcf3 65%,#908973 96%);box-shadow:2px 3px 0 #5f5e54,1px 1px 3px 3px #101e17b5,0 8px 11px #0e20195e,inset 1px 2px 2px #fff9,inset -2px -1px 3px #4e493cad}
[data-td-run] .td-metal b{display:grid;place-items:center;position:absolute;inset:10px 24px;color:var(--td-copy);background:var(--td-paper);font-size:35px;font-weight:650;letter-spacing:-.045em;line-height:1;white-space:nowrap;box-shadow:0 1px 1px 1px #fffa,inset 1px 2px 5px 1px #211d15ab,inset 0 -2px 3px #0002}
[data-td-run] .td-metal:before,[data-td-run] .td-metal:after{content:"";position:absolute;top:38px;left:7px;box-shadow:1px 1px 2px #3b3127,inset 1px 1px #fff9;background:linear-gradient(35deg,#a4a295 44%,#4c4a43 48% 56%,#ebe8d3 63%);width:10px;height:10px;border-radius:50%}
[data-td-run] .td-metal:after{left:auto;right:7px;transform:rotate(70deg)}
[data-td-run] .td-card{width:364px;height:274px;left:-182px;top:-115px;border-radius:5px;background:linear-gradient(155deg,#0000 5%,#2c200b16 34%,#3829105c 76%,#38291092 100%),var(--td-stock,var(--td-paper));box-shadow:inset 0 1.5px 0 #fffe, inset 1px 0 0 #fff7, inset -1px 0 2px #0c180b55,0 2px 0 #857c6f}
[data-td-run] .td-card:before{content:"";position:absolute;inset:0;border-radius:inherit;background:linear-gradient(#f5eedb00,#21170c42 7%,#21170c5e);opacity:.6}
[data-td-run] .td-tab{left:var(--td-tab);top:-25px;height:27px;width:102px;clip-path:polygon(0 100%,4% 12%,8% 0,92% 0,96% 12%,100% 100%);background:var(--td-stock,var(--td-paper));border-top:2px solid #fff9}
[data-td-run] .td-card:first-of-type{box-shadow:inset 0 1px #fff,0 3px 4px #27301238}
[data-td-run] .td-card:first-of-type:before{background:linear-gradient(#271a0900 50%,#271a09dc)}
[data-td-run] .td-card:first-of-type:not([data-hit]):after {content:"";position:absolute;inset:23px 15px 19px;opacity:.095;background:repeating-linear-gradient(transparent 0 22px,currentColor 22px 23px)}
[data-td-run] .td-card:not([data-hit]) .td-cover{display:none}
[data-td-run] .td-cover{top:18px;left:20px;right:20px;font-weight:650;letter-spacing:-.055em;font-size:39px;line-height:1.04;overflow-wrap:anywhere;}
[data-td-run] .td-card[data-hit]{--td-stock:var(--td-bits)}
[data-td-run] .td-card[data-hit]:before{opacity:0}
[data-td-run] .td-card[data-hit] .td-tab{background:var(--td-ink);opacity:var(--td-cover)}
[data-td-run] .td-card[data-hit] .td-cover{opacity:var(--td-cover)}
[data-td-run] .td-card[data-hit] .td-cover:after{content:"";display:block;width:75%;height:78px;margin-top:24px;opacity:.38;background:repeating-linear-gradient(transparent 0 13px,currentColor 13px 15px)}
[data-td-run] .td-card[data-hit]{background:linear-gradient(122deg,#fff8,transparent 68%),var(--td-bits)}
[data-td-run] section:not(:first-of-type) .tc-art {
  z-index:var(--td-index);opacity:var(--td-appear,0);transform:var(--td-move);position:sticky;top:calc(var(--tc-top,0px) + (var(--td-stage) - var(--td-h))/2);
  width:var(--td-w);height:var(--td-h);grid-area:1/1/-1/2;align-self:start;
  display:grid;align-content:center;box-sizing:border-box;justify-items:stretch;
  margin:0;justify-self:center;translate:var(--td-offset) 0;letter-spacing:-.01em;
  padding:0 calc(var(--td-w)*.085);pointer-events:none;
  transform-origin:center;
  box-shadow:0 1px 0 #fff8 inset,0 1px 0 #0f4326a0,1px 7px 10px #0e2c131c,4px 10px 24px #14260c24;
  border-radius:calc(var(--td-w)*.014);background:linear-gradient(122deg,#fff8,transparent 68%),var(--td-bits);
  color:var(--td-copy);
}
[data-td-run] section:nth-of-type(3) .tc-art{
 background:linear-gradient(120deg,#0002,transparent 58%),var(--td-ink);
 color:var(--td-paper);
}
[data-td-run] section:not(:first-of-type) .tc-art[data-td-focus]{pointer-events:auto}
[data-td-run] .tc-art article, [data-td-run] .tc-art pre{min-width:0;margin:0;}
[data-taste-chapter=drawer][data-td-run] .tc-art article h3{margin:0;font-size:calc(var(--td-w)*.065);font-weight:655;letter-spacing:-.045em;line-height:1.04;}
[data-taste-chapter=drawer][data-td-run] .tc-art article p{margin:1em 0 0;font-size:max(1rem, calc(var(--td-w)*.037));line-height:1.34;}
[data-taste-chapter=drawer][data-td-run] .tc-art pre{white-space:pre-wrap;overflow-wrap:anywhere;font-size:max(1rem, calc(var(--td-w)*.035));line-height:1.5;}
[data-taste-chapter=drawer][data-td-run] mark{background:var(--td-paper);box-shadow:0 0 0 .11em var(--td-paper);box-decoration-break:clone;}
[data-td-run] .td-card[data-hit] {box-shadow:0 1px 0 #fff8 inset,0 1px 0 #0f4326a0,1px 7px 10px #0e2c131c,4px 10px 24px #14260c24}
@media(max-width:800px){
 [data-taste-chapter=drawer] > section{display:block}
 [data-td-run]{--td-room:min(47svh,97vw)}
 [data-td-run] .tc-copy{width:100%;min-height:calc((var(--td-height) - var(--td-room))*.72);padding:1.5rem 1.25rem 3rem;clip-path:inset(var(--td-clip,0px) 0 0);mask-image:linear-gradient(transparent var(--td-clip,0px), black calc(var(--td-clip,0px) + 1.2rem))}
 [data-td-run] > section:first-of-type .tc-copy{margin-top:var(--td-room)}
 [data-td-run] :is(.tc-copy,.tc-copy *){scroll-margin-block:calc(var(--tc-top,0px) + var(--td-room) + 2rem) 2rem}
 [data-td-run] .td-desk{height:var(--td-room);mask-image:linear-gradient(transparent, #000 4%,#000 91%,transparent)}
}
`;

// A document leaves its index. The article and the result are selectable HTML.
function drawer(){
  if(!('IntersectionObserver' in window&&'ResizeObserver' in window&&'AbortController' in window&&
    CSS.supports('height:1svh')&&CSS.supports('transform-style:preserve-3d')&&
    CSS.supports('color:color-mix(in srgb, red, blue)')))return;
  const q=(root,sel)=>[...root.querySelectorAll(sel)];
  for(const root of document.querySelectorAll('[data-taste-chapter=drawer]')){
    if(root.hasAttribute('data-tc-mounted'))continue;
    const parts=[...root.children];
    if(parts.length<2||parts.length>3||parts.some(s=>s.tagName!=='SECTION'||s.children.length!==2))continue;
    const words=parts.map(s=>s.querySelector(':scope > .tc-copy'));
    const art=parts.map(s=>s.querySelector(':scope > .tc-art'));
    if(words.some(w=>!w)||art.some(a=>!a||a.children.length!==1||
        a.querySelector('a,button,input,select,iframe,canvas,textarea,video,audio,summary,[tabindex],[contenteditable]')))continue;
    if(!art[0].firstElementChild.matches('ol')||
       art.slice(1).some(a=>!a.firstElementChild.matches('article,pre')))continue;
    const arr=q(art[0],':scope > ol > li');
    if(arr.length<2||arr.length>32||arr.some(a=>a.children.length))continue;
    const reduce=matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active), print, (max-height: 530px)');
    const narrow=matchMedia('(max-width: 800px)');
    const actions=new AbortController(),opts={passive:true,signal:actions.signal};
    const set=(el,key,v)=>{
      const s=String(v);
      if(el.style.getPropertyValue('--td-'+key)!==s)el.style.setProperty('--td-'+key,s);
    };
    const unset=(el,key)=>el.style.removeProperty('--td-'+key);
    const limits=(n,lo=0,hi=1)=>Math.min(hi,Math.max(lo,n));
    const ease=x=>{x=limits(x);return x*x*(3-2*x)};
    let active=0,frame=0,near=false,live=false,ended=false,levels=[],failed=false;
    let click=0,from=[];
    const draw=()=>{if(!frame&&!ended&&!failed&&near)frame=requestAnimationFrame(render)};
    function off(){
      if(!live)return;
      live=false;
      desk.remove();
      root.removeAttribute('data-td-run');
      for(const k of ['x','offset','unit','stage','cover','w','h','n'])unset(root,k);
      for(const w of words){unset(w,'row');unset(w,'clip')}
      for(const a of art.slice(1)){
        a.removeAttribute('data-td-focus');
        for(const k of ['move','index','appear'])unset(a,k);
      }
    }
    function make(parent,cls,tag='div'){
      const d=document.createElement(tag);
      d.className=cls?'td-'+cls:'';
      parent.append(d);
      return d;
    }
    const desk=document.createElement('div');
    desk.className='td-desk';
    desk.setAttribute('aria-hidden','true');
    const space=make(desk,'space');
    const rig=make(space,'rig');
    const rest=make(rig,'tray');
    make(rest,'dust');
    make(rest,'shadow');
    const tray=make(rest,'tray');
    for(const k of ['tail','right','floor','left','cap','front']){
      const wall=make(tray,k);
      if(!['cap','floor'].includes(k))wall.classList.add('td-wall');
      if(k==='front'){
        make(make(wall,'metal'),'','b');
      }
    }
    const sheets=make(rig,'sheets');
    const cards=arr.map((_,i)=>{
      const paper=make(sheets,'card');
      make(paper,'tab','span');
      make(paper,'cover','span');
      paper.style.setProperty('--td-tab',(i%3)*120+12+'px');
      return paper;
    });
    function select(){
      if(arr.length!==art[0].firstElementChild?.children.length||
        arr.some((el,i)=>el!==art[0].firstElementChild.children[i]||el.children.length)||
        arr.filter(a=>a.hasAttribute('data-current')).length!==1)return false;
      const title=art[0].dataset.title?.trim();
      const names=arr.map(item=>item.textContent.trim());
      if(!title||title.length>18||names.some(s=>!s||s.length>42)||
         art.slice(1).some(a=>!a.textContent.trim()||a.children.length!==1||
           !a.firstElementChild.matches('article, pre')||
           a.querySelector(':not(article,pre,p,code,mark,strong,b,em,i,span,br,h3)')||
           a.querySelector('[tabindex],[contenteditable]')))return false;
      active=arr.findIndex(el=>el.hasAttribute('data-current'));
      const label=tray.querySelector('.td-metal b');
      label.textContent=title;
      label.style.fontSize=Math.min(35,230/title.length)+'px';
      for(const [i,c] of cards.entries()){
        const cover=c.lastChild;
        c.toggleAttribute('data-hit',i===active);
        cover.textContent=names[i];
        cover.style.fontSize=Math.min(39,340/Math.min(16,names[i].length))+'px';
      }
      return true;
    }
    let dirty=true;
    function render(){
      frame=0;
      if(ended||reduce.matches||!near||failed)return;
      if(dirty||!live){
        if(!select()){off();return}
        dirty=false;
      }
      if(!live){
        levels=[];click=0;live=true;
        words.forEach((s,i)=>set(s,'row',i+1));
        set(root,'n',parts.length);
        root.setAttribute('data-td-run','');
        root.append(desk);
      }
      const W=desk.clientWidth,H=desk.clientHeight;
      if(W<280||H<202){failed=true;off();return}
      const phone=narrow.matches;
      const rect=desk.getBoundingClientRect();
      const bounds=words.map(w=>w.getBoundingClientRect());
      const inset=parseFloat(getComputedStyle(desk).top)||0;
      const center=(innerHeight+inset+(phone?H:0))/2;
      const vals=bounds.map(r=>r.top+r.height/2-center);
      const t=limits(-vals[0]/(vals[1]-vals[0])),u=art.length===3?limits(-vals[1]/(vals[2]-vals[1])):0;
      // Let the tray drop while the selected sheet turns to face the reader.
      const f=ease((t-.08)/.63),g=ease((t-.078)/.385),j=ease((u-.19)/.62);
      const pos=phone ? .5 : .72;
      const size=Math.min((phone?W*.97:W*.55)/720,H*.912/660);
      const width=Math.min(W*(phone ? .9 : .421),H*(phone?1.02:.715));
      const height=width*274/364;
      const close=ease((t-.56)/.17);
      const show=ease((t-.599)/.079);
      for(const [k,v] of Object.entries({x:(pos*100)+'%',offset:(pos-.5)*W+'px',w:width+'px',h:height+'px',stage:H+'px',
        cover:1-ease((t-.532)/.087)}))set(root,k,v);
      // Keep both sheets large enough to follow the same value between them.
      const arc=Math.sin(Math.PI*j);
      const fit=Math.min(.91,H*.424/height);
      const shift=phone?0:width*.092*arc;
      const rise=(height*fit+H*.045)*.5*arc;
      const scale=1-(1-fit)*arc;
      for(let i=1;i<art.length;i++){
        const s=i===1 ? -1 : 1;
        const top=j<.5 ? i===1 : i===2;
        const plate=art[i];
        set(plate,'index',top?2:1);
        const k=scale*(top?1:1-.08*(1-arc))*(364*size/width*(1-close)+close);
        set(plate,'move','translate3d('+s*shift+'px,'+s*rise+'px,0) rotate('+(s*arc*(phone?1:1.75))+'deg) scale('+k+')');
        set(plate,'appear',show*(top?1:ease((arc-.1)/.4)));
        plate.toggleAttribute('data-td-focus',show>.999&&top&&arc<.04);
      }
      set(desk,'unit',size);
      if(phone)words.forEach((w,i)=>set(w,'clip',Math.max(0,rect.bottom-bounds[i].top)+'px'));
      const turn=ease((t-.14)/.454);
      rig.style.transform='translate3d('+((1-turn)*4)+'px,'+((-24-(phone?0:56)*(1-g))*(1-turn))+'px,0) rotateX('+(-25*(1-turn))+'deg) rotateY('+(-29*(1-turn))+'deg)';
      rest.style.transform='translate3d('+(-65*g)+'px,'+890*g+'px,'+(-450*g)+'px) rotateX('+(-12*g)+'deg)';
      rest.style.display=g>.999?'none':'';
      const n=arr.length;
      const zoom=1+(width/(364*size)-1)*close;
      const remaining=click&&t<=.25?limits(1-(performance.now()-click)/180)**3:0;
      if(!remaining)click=0;
      let moving=false;
      for(const [i,d] of cards.entries()){
        const a=i===active?1:0;
        const w=levels[i]=a+((from[i]??a)-a)*remaining;
        if(w!==a)moving=true;
        const z=161-i*314/(n-1);
        const angle=(5.4-12.4*i/(n-1))*(1-w);
        d.style.display=a&&show<1||g<.999?'':'none';
        const delta=(-4-i%4*2+g*960)*(1-w)+w*(-124-50*Math.sin(f*Math.PI)+102*turn);
        d.style.transform='translate3d(0,'+delta+'px,'+(z*(1-turn*w)-(1-w)*400*g)+'px) rotateX('+angle+'deg) scale('+(1+(zoom-1)*w)+')';
      }
      if(moving)draw();
    }
    // The drawer is decorative. If it would have to crop a heading or shrink
    // body copy, use the whole list and the two real examples in normal flow.
    const reset=()=>{
      failed=false;dirty=true;
      if(reduce.matches)off();
      else draw();
    };
    const watch=new IntersectionObserver(list=>{
      near=list.at(-1).isIntersecting;
      draw();
    },{rootMargin:'110% 0px'});
    const size=new ResizeObserver(()=>{
      if(!live)return;
      const label=tray.querySelector('.td-metal b');
      const tooTall=label.scrollWidth>label.clientWidth||cards[active].lastChild.scrollHeight>235||art.slice(1).some(p=>{
        const body=p.firstElementChild;
        return !body||body.offsetHeight+12>p.clientHeight||body.scrollWidth>body.clientWidth;
      });
      if(tooTall){failed=true;off()}
      else draw();
    });
    watch.observe(root);
    for(const row of words)size.observe(row);
    for(const p of art.slice(1)){size.observe(p);size.observe(p.firstElementChild)}
    const edit=new MutationObserver(reset);
    for(const p of art)edit.observe(p,{subtree:true,attributes:true,attributeFilter:['data-current','data-title','tabindex','contenteditable'],childList:true,characterData:true});
    // Only a pointer click lifts a choice. On a new click resume at its current height.
    root.addEventListener('click',e=>{
      click=live&&e.detail>0?performance.now():0;
      from=levels.slice();
    },{...opts,capture:true});
    root.addEventListener('keydown',()=>{click=0},opts);
    document.addEventListener('scroll',draw,{...opts,capture:true});
    window.addEventListener('resize',reset,opts);
    window.addEventListener('beforeprint',off,opts);
    window.addEventListener('afterprint',reset,opts);
    reduce.addEventListener('change',reset,opts);
    root.setAttribute('data-tc-mounted','');
    root.addEventListener('taste:change',reset,opts);
    root.addEventListener('taste:detach',e=>{
      if(e.target!==root)return;
      ended=true;
      actions.abort();watch.disconnect();size.disconnect();edit.disconnect();
      cancelAnimationFrame(frame);off();
      root.removeAttribute('data-tc-mounted');
    },opts);
  }
}

// The generated example uses invented records. The template contains no copy or data.
const key='data-taste-chapter="drawer"';
const group=rows=>'<div '+key+'>\n'+rows.map(([art,copy])=>
  '  <section>\n    <div class="tc-copy">'+copy+'</div>\n    <div class="tc-art"'+art+'</div>\n  </section>').join('\n')+'\n</div>\n';

export function drawerFiles(){
  const blank=group([
    [' data-title=""><ol><li></li><li data-current></li></ol>','<h2><!-- Actual question --></h2>'],
    ['><article><h3></h3><p></p></article>','<p><!-- What depends on the excerpt? --></p>'],
    ['><pre></pre>','<p><!-- Answer in context --></p>']
  ]);
  const study=group([
    [' data-title="Fold"><ol>'+['Delivery','Returns','Sizing','Care','Refunds','Repairs','Gift cards','Tracking','Exchanges','Local pickup','Payments','Warranty']
      .map((label,i)=>'<li'+(i===1?' data-current':'')+'>'+label+'</li>').join('')+'</ol>',
      '<h2>Can I still return my coat?</h2><p>A customer asks on 6 June. They ordered on 3 May and the coat arrived on 9 May.</p>'],
    ['><article><h3>How long do I have to return a coat?</h3><p>Send it back within <mark>30 days of delivery</mark>. Print the label in your account.</p></article>',
      '<p>Counting from the order date would give the customer six fewer days.</p>'],
    ['><pre>{\n  "delivered": "9 May",\n  "due": "8 June",\n  "source": "/help/returns"\n}</pre>',
      '<p>Yes. You can send your coat back until 8 June. You’ll find the return label in your account.</p>']
  ]);
  return {
    'chapter-template.html':'<!-- Link chapter.css and defer chapter.js once. Use two or three steps.\n'+
      '  Give the first .tc-art a short data-title and 2–32 real titles. Mark one li with data-current.\n'+
      '  Use the next article for the excerpt. Put a short answer in the optional pre. Keep controls in .tc-copy.\n'+
      '  On a choice update data-current, article and result together. Use textContent. Set the first four colors in chapter.css.\n'+
      '  Keep the outer group full width. Set --tc-top for a fixed header. Send taste:detach to the group before removal. -->\n'+blank,
    'chapter.css':style,
    'chapter.js':("'use strict';\n("+drawer+")();\n").replace(/\r\n?/g,'\n'),
    'chapter.html':'<!doctype html>\n<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">\n'+
      '<title>From a help article to a date</title><link rel="stylesheet" href="chapter.css"><script defer src="chapter.js"></script>\n'+
      '<style>body{margin:0;color:#142725;background:#e6eee4;font:100%/1.45 system-ui}'+
      '[data-taste-chapter]{--td-ink:#134d39;--td-bits:#a2d5b9;--td-copy:#0e3125}'+
      'h2{font-size:clamp(2.4rem,5.25vw,6.6rem);line-height:1;letter-spacing:-.05em;margin:0;text-wrap:pretty}'+
      '.tc-copy p{font-size:clamp(1.05rem,1.52vw,1.6rem);max-width:34ch}body>p{margin:0;padding:4vw}</style>\n'+
      '<body><main>'+study+'</main><p>Sample records from a fictional shop.</p></body></html>\n'
  };
}
