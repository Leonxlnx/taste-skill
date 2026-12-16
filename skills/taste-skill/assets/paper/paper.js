/* Defer this file and link paper.css. Use 2–12 links or buttons, each with
   one equally sized print. Set width, height and alt on the original images.
   For one wide image use one link and panels="auto" or a count from 2 to 12. */
(() => {
  if (customElements.get('taste-paper')) return;
  const {min,max,cos,sin,abs,exp}=Math, rad=Math.PI/180;
  const limit=(v,a,b)=>max(a,min(v,b));
  const svg=tag=>document.createElementNS('http://www.w3.org/2000/svg',tag);

  function mount(book, prior) {
    const links=[...book.children], wide=book.hasAttribute('panels');
    if (!links.length||links.length>12||(wide&&links.length!==1)) return;
    if (!getComputedStyle(book).getPropertyValue('--ts-paper')) return;
    const art=links.map(a=>a.firstElementChild);
    if (!links.every((a,i)=>a.matches('a[href],button') && a.children.length===1 && art[i].matches('img[alt][width][height]'))) return;
    const proportion=img=>Number(img.getAttribute('height'))/Number(img.getAttribute('width'));
    const panels=book.getAttribute('panels');
    const count=!wide?links.length:panels==='auto'?limit(Math.round(1.7/proportion(art[0])),2,12):Number(panels);
    if(!Number.isInteger(count)||count<2||count>12)return;
    const ratio=proportion(art[0])*(wide?count:1);
    if (!(ratio>=.3&&ratio<=4) || art.some(img=>!(abs(1-proportion(img)/proportion(art[0]))<.02))) return;
    const rtl=getComputedStyle(book).direction==='rtl';
    const paths=[svg('path'),svg('path')], floor=svg('svg');
    floor.setAttribute('data-paper','');
    floor.setAttribute('aria-hidden','true');
    floor.append(...paths);
    book.append(floor);
    const leaves=wide?Array.from({length:count},(_,i)=>{
      const piece=document.createElement('span'), image=new Image(), original=art[0];
      piece.setAttribute('aria-hidden','true');
      piece.style.setProperty('--ts-slice',(i/(count-1)*100)+'%');
      image.alt='';
      image.draggable=false;
      for(const key of ['referrerpolicy','crossorigin','sizes','srcset','src']) {
        if(original.hasAttribute(key)) image.setAttribute(key,original.getAttribute(key));
      }
      piece.append(image);
      links[0].append(piece);
      return piece;
    }):rtl?[...links].reverse():links;
    for(const leaf of leaves) leaf.setAttribute('data-leaf','');
    book.setAttribute('data-open','');
    const actions=new AbortController(), options={signal:actions.signal};
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    const level=links.map(()=>0), speed=links.map(()=>0);
    const pair=count===2, d=max(6,1.56*count,ratio*4);
    let scale,run,rise,origin,previous=0,tick=0,target=-1;

    // Every hinge is shared. Project the bottom edge through the same
    // camera as the CSS transforms, so even the shadow follows the folds.
    function pose(values) {
      const total=values.reduce((a,b)=>a+b,0);
      const tilt=(pair?-10:-17)*rad*(1-(wide ? .91 : .32)*total);
      let x=0,z=0;
      const edges=[];
      for(let i=0;i<count;i++) {
        const open=wide||pair?total:values[i]+.55*(values[i^1]||0);
        const angle=(pair?(i?-25:25):(i%2?40:-40)+(i*2/(count-1)-1)*6)*rad*(1-.92*open);
        edges.push({x,z,angle});
        x+=cos(angle);
        z-=sin(angle);
      }
      edges.push({x,z});
      const depth=edges.map(p=>p.z), center=(max(...depth)+min(...depth))/2;
      for(const p of edges) {
        p.x-=x/2;
        p.z-=center;
      }
      function project({x,z},y) {
        const k=d/(d-z*cos(tilt)-y*sin(tilt));
        return [k*x,k*(y*cos(tilt)-z*sin(tilt))];
      }
      const line=sign=>edges.map(p=>project(p,sign*ratio/2));
      return {edges,tilt,total,bottom:line(1),top:line(-1)};
    }

    function paint() {
      const {edges,tilt,top,bottom,total}=pose(level);
      // A long panorama opens towards the edges of the available space.
      const far=max(...top.concat(bottom).map(([v])=>abs(v)));
      const size=wide?min(scale,run/(2*far+.32)):scale;
      for(const [i,leaf] of leaves.entries()) {
        const {x,z,angle}=edges[i];
        const shade=(.075-.105*sin(angle))*(1-(wide?total:level[i]))+.05*(wide?0:total-level[i]);
        leaf.style.setProperty('--ts-dim',max(0,shade).toFixed(3));
        leaf.style.setProperty('--ts-lit',angle<0?'90deg':'270deg');
        leaf.style.setProperty('--ts-pose','translateY('+origin+'px) perspective('+d*size+'px) rotateX('+tilt+
          'rad) translate3d('+x*size+'px,0,'+z*size+'px) rotateY('+angle+'rad) scale('+size/scale+')');
      }
      const line=(dx,dy)=>bottom.map(([x,y])=>[(run/2+(x+dx)*size).toFixed(2),(rise/2+origin+(y+dy)*size).toFixed(2)].join(' '));
      const base=line(0,0);
      paths[0].setAttribute('d','M'+base.concat(line(.11,.065).reverse()).join('L')+'Z');
      paths[1].setAttribute('d','M'+base.concat(line(.024,.014).reverse()).join('L')+'Z');
    }

    // Reserve room once. Keep the edges stable when a page opens.
    let x=0,top=0,bottom=0;
    for(let i=-1;i<links.length;i++) {
      const p=pose(level.map((_,j)=>Number(j===i)));
      for(const [a,b] of [...p.top,...p.bottom]) {
        if(!wide||i<0)x=max(x,abs(a));
        top=min(top,b); bottom=max(bottom,b);
      }
    }
    const width=(wide?2.16:2)*x+.36, height=bottom-top+.4;
    function center() {
      if (!wide && run>book.clientWidth && links.includes(document.activeElement)) {
        const a=document.activeElement.getBoundingClientRect(), b=book.getBoundingClientRect();
        book.scrollLeft+=a.x+a.width/2-b.x-b.width/2;
      }
    }
    let previousWidth,previousLimit,progress=prior??(wide ? .5 : Number(rtl));
    book.addEventListener('scroll',()=>{
      if(run>previousWidth&&previousWidth===book.clientWidth)
        progress=limit(book.scrollLeft/(run-previousWidth),0,1);
    },options);
    function size() {
      const w=book.clientWidth, cap=parseFloat(getComputedStyle(floor).maxHeight)||620;
      if (!w || (previousWidth===w&&previousLimit===cap)) return;
      previousWidth=w; previousLimit=cap;
      const suggested=pair?0:wide?min(156,w*.4,(840-w)*.55):min(238,w*.62,(1130-w)*.47);
      const floorWidth=getComputedStyle(book).getPropertyValue('--ts-page-min').trim();
      scale=min(cap/height,max(w/width,floorWidth&&isFinite(+floorWidth)?+floorWidth:suggested));
      rise=height*scale;
      run=max(w,Math.ceil(width*scale-.001));
      origin=-(bottom+top+.10)*.5*scale;
      for(const [key,value] of Object.entries({run,rise,page:scale,tall:scale*ratio,haze:scale*.041,near:scale*.009}))
        book.style.setProperty('--ts-'+key,value+'px');
      paint();
      book.scrollLeft=progress*(run-w);
      center();
    }

    // Closed-form critical damping. Reversals keep their current velocity.
    function frame(t) {
      const dt=limit((t-(previous||t-16))/1000,.001,.065), k=17,m=exp(-k*dt);
      previous=t; tick=0;
      let live=false;
      for(let i=0;i<level.length;i++) {
        const aim=Number(target===i),gap=level[i]-aim,v=speed[i]+k*gap;
        level[i]=limit(aim+(gap+v*dt)*m,0,1);
        speed[i]=(speed[i]-k*v*dt)*m;
        if(abs(level[i]-aim)>.0007||abs(speed[i])>.015) live=true;
        else { level[i]=aim; speed[i]=0; }
      }
      paint();
      if(live) tick=requestAnimationFrame(frame);
      else previous=0;
    }
    function choose(index) {
      if(index===target||reduce.matches) return;
      target=index;
      if(!tick)tick=requestAnimationFrame(frame);
    }
    function still() {
      cancelAnimationFrame(tick);
      tick=previous=0;
      target=-1;
      level.fill(Number(wide&&reduce.matches));speed.fill(0);
      if(scale) paint();
    }
    let pointer=-1,keyboard=-1,focusTick;
    const listen=(name,fn)=>book.addEventListener(name,fn,options);
    listen('pointermove',e=>{
      if(e.pointerType==='touch'||e.buttons||!e.isPrimary) return;
      pointer=wide&&e.target!==book?0:leaves.indexOf(e.target.closest('[data-leaf]'));
      choose(pointer<0?keyboard:pointer);
    });
    listen('pointerleave',()=>{pointer=-1;choose(keyboard)});
    listen('focusin',e=>{
      if(!e.target.matches(':focus-visible'))return;
      keyboard=wide?0:leaves.indexOf(e.target);
      choose(keyboard);
      cancelAnimationFrame(focusTick);
      focusTick=requestAnimationFrame(center);
    });
    listen('focusout',e=>{
      if(book.contains(e.relatedTarget))return;
      keyboard=-1;choose(pointer);
    });
    listen('keydown',e=>{
      if(wide||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
      const i=leaves.indexOf(e.target);
      const next={ArrowRight:i+1,ArrowLeft:i-1,Home:rtl?count-1:0,End:rtl?0:count-1}[e.key];
      if(i<0||!Number.isInteger(next))return;
      e.preventDefault();
      leaves[limit(next,0,count-1)].focus();
    });
    reduce.addEventListener('change',still,options);
    window.addEventListener('resize',size,options);
    const observer=new ResizeObserver(size);
    observer.observe(book);
    still();
    size();
    return ()=>{
      actions.abort(); observer.disconnect();
      cancelAnimationFrame(tick);
      cancelAnimationFrame(focusTick);
      floor.remove();
      book.removeAttribute('data-open');
      for(const leaf of leaves) {
        if(wide)leaf.remove();
        else {
          leaf.removeAttribute('data-leaf');
          for(const k of ['--ts-pose','--ts-dim','--ts-lit'])leaf.style.removeProperty(k);
        }
      }
      for(const k of ['run','rise','page','tall','haze','near'])book.style.removeProperty('--ts-'+k);
      return progress;
    };
  }
  customElements.define('taste-paper',class extends HTMLElement {
    connectedCallback() {
      const refresh=()=>{
        this.watch.disconnect();
        this.stop=mount(this,this.stop?.());
        this.watch.observe(this,{childList:true,subtree:true,attributes:true,
          attributeFilter:['panels','dir','alt','width','height','src','srcset','sizes']});
      };
      this.watch=new MutationObserver(refresh);
      this.pending=requestAnimationFrame(refresh);
    }
    disconnectedCallback() {
      this.watch.disconnect();
      cancelAnimationFrame(this.pending);
      this.stop?.();
      this.stop=undefined;
    }
  });
})();
