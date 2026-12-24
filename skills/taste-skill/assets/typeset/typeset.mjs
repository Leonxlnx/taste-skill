// Typeset. Read the actual words and their positions, without splitting
// or replacing text nodes. The temporary picture has no semantics.
export const movements = Object.freeze(['proof','orbit','press','swell','reel']);
const clamp=(x,low=0,high=1)=>Math.min(high,Math.max(low,x));
const mix=(a,b,t)=>a+(b-a)*t;
const tau=Math.PI*2;
function curve(a,b,t){
  const n=clamp((t-a)/(b-a));
  return n*n*(3-2*n);
}

function measure(view,base,ctx,sx,sy){
  if(view.textContent.length>2600||view.querySelectorAll('*').length>180)return;
  const doc=view.ownerDocument,scope=doc.defaultView;
  const wordBreak=new Intl.Segmenter(undefined,{granularity:'word'});
  const letterBreak=new Intl.Segmenter(undefined,{granularity:'grapheme'});
  const walk=doc.createTreeWalker(view,4);
  const range=doc.createRange(),styles=new Map(),words=[],letters=[];
  const fonts=new Map();
  let chars=0,line=0,lines=[];
  for(let node=walk.nextNode();node;node=walk.nextNode()){
    const raw=node.data,parent=node.parentElement;
    if(!raw.trim())continue;
    if(!styles.has(parent)){
      const style=scope.getComputedStyle(parent);
      if(style.writingMode!=='horizontal-tb'||style.direction!=='ltr'||
          style.textTransform!=='none'||style.transform!=='none'||style.fontVariantCaps!=='normal')return;
      const em=parseFloat(style.fontSize);
      if(!(em>0&&em<=600))return;
      styles.set(parent,{em,color:style.color,font:[style.fontStyle,style.fontWeight,em+'px',style.fontFamily].join(' ')});
    }
    const style=styles.get(parent);
    ctx.font=style.font;
    if(!fonts.has(style.font)){
      const test=ctx.measureText('Mg');
      const aos=test.fontBoundingBoxAscent,dos=test.fontBoundingBoxDescent;
      fonts.set(style.font,Number.isFinite(aos+dos)?(aos-dos)/2:style.em*.35);
    }
    const offset=fonts.get(style.font);
    for(const word of wordBreak.segment(raw)){
      if(!word.segment.trim())continue;
      if((chars+=word.segment.length)>550)return;
      // Retain a whole joined script as live copy. Never detach marks
      // from their base. A direct switch is preferable to a broken line.
      if(/[\u0590-\u10ff\u1780-\u18af\u200c\u200d\u202a-\u202e\ufb1d-\ufeff]/u.test(word.segment))return;
      let part;
      for(const token of letterBreak.segment(word.segment)){
        if(!token.segment.trim())continue;
        const start=word.index+token.index;
        range.setStart(node,start);range.setEnd(node,start+token.segment.length);
        const box=range.getBoundingClientRect();
        if(!(box.width>0&&box.height>0))continue;
        const x=(box.left-base.left)*sx,y=(box.top-base.top)*sy,w=box.width*sx,h=box.height*sy;
        const before=letters.at(-1);
        if(before&&Math.abs(before.y-(y+h/2))>Math.max(3,Math.min(h,before.h)*.5))line++;
        const row=lines[line]??={lo:x,hi:x+w};
        row.lo=Math.min(row.lo,x); row.hi=Math.max(row.hi,x+w);
        if(!part||part.line!==line){
          part={value:'',x,y:y+h/2,w:0,h,line,style,offset,letters:[],pos:words.length};
          words.push(part);
        }
        part.value+=token.segment;
        part.w=x+w-part.x;
        const glyph={
          value:token.segment,x:x+w/2,y:y+h/2,w,h,line,offset,style,
          advance:clamp(w/style.em,.12,2),space:part.letters.length?0:(before?
            before.line===line?clamp((x-before.x-before.w/2)/style.em,0,.55):.31:0)
        };
        part.letters.push(glyph);
        letters.push(glyph);
      }
    }
  }
  if(!words.length||words.length>180||letters.length>420)return;
  return {words,letters,lines};
}

// Match stable words in reading order first. Repeated terms with several
// possible destinations get a local, unused counterpart on the second pass.
export function pairWords(a,b){
  if(!Array.isArray(a)||!Array.isArray(b)||a.length>180||b.length>180)throw Error('Use up to 180 words.');
  const lengths=Array.from({length:a.length+1},()=>new Uint16Array(b.length+1));
  for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)
    lengths[i][j]=a[i-1]===b[j-1]?lengths[i-1][j-1]+1:Math.max(lengths[i-1][j],lengths[i][j-1]);
  const match=Array(a.length).fill(-1),used=new Set();
  for(let i=a.length,j=b.length;i&&j;){
    if(a[i-1]===b[j-1]){
      match[--i]=--j;
      used.add(j);
    }else if(lengths[i-1][j]>lengths[i][j-1])i--;
    else j--;
  }
  for(const [i,x] of a.entries())if(match[i]<0&&x.length>1){
    let delta=Infinity;
    for(let j=0;j<b.length;j++)if(!used.has(j)&&x===b[j]){
      const cost=Math.abs(i/a.length-j/b.length);
      if(cost<delta){match[i]=j;delta=cost;}
    }
    if(match[i]>=0)used.add(match[i]);
  }
  return match;
}

// For two linearly moving words, each overlapping edge describes an
// interval of the trip. Only keep pairs whose intervals never intersect.
function crossing(a,b,c,d){
  let lo=0,hi=1;
  function later(x,y){
    if(x<=0&&y<=0)return false;
    if(x<=0)lo=Math.max(lo,x/(x-y));
    if(y<=0)hi=Math.min(hi,x/(x-y));
    return lo<hi;
  }
  const right=(x,y)=>x.x+x.w-y.x-.25;
  const lower=(x,y)=>x.y-y.y+.445*(x.style.em+y.style.em);
  return later(right(a,c),right(b,d))&&later(right(c,a),right(d,b))&&
    later(lower(a,c),lower(b,d))&&later(lower(c,a),lower(d,b));
}

function proof(a,b,ctx){
  const words=s=>s.words.map(n=>n.value);
  const index=pairWords(words(a),words(b)),kept=[];
  const both=i=>[a.words[i],b.words[index[i]]];
  // Prefer a whole phrase to a crossing one-word move.
  const score=i=>a.words[i].value.length+7*((index[i]>0&&index[i-1]===index[i]-1?1:0)+(index[i+1]===index[i]+1?1:0));
  const order=index.map((_,i)=>i).filter(i=>index[i]>=0).sort((i,j)=>score(j)-score(i));
  for(const i of order){
    if(!/[\p{Letter}\p{Number}]/u.test(a.words[i].value)||kept.some(j=>crossing(...both(i),...both(j))))index[i]=-1;
    else kept.push(i);
  }
  const survive=new Set(index);
  for(const word of [...a.words,...b.words]){
    ctx.font=word.style.font;
    word.natural=ctx.measureText(word.value).width||word.w;
  }
  return t=>{
    const f=curve(.24,.76,t);
    function word(n,x=n.x,y=n.y,w=n.w,h=n.h,opacity=1){
      if(opacity<.003||!n.natural)return;
      ctx.font=n.style.font;ctx.fillStyle=n.style.color;
      ctx.setTransform(w/n.natural*ratio,0,0,h/n.h*ratio,x*ratio,y*ratio);
      ctx.globalAlpha=opacity;ctx.fillText(n.value,0,n.offset);
    }
    const ratio=ctx.getTransform().a;
    ctx.textAlign='left';
    // With no shared term, use a moving cut. Avoid an empty midpoint.
    if(!kept.length){
      const w=ctx.canvas.width/ratio,h=ctx.canvas.height/ratio;
      const x=curve(.06,.94,t)*(w+20);
      for(const [passage,left,right] of [[a,x,w],[b,0,x-20]]){
        ctx.save();ctx.beginPath();ctx.rect(left,0,Math.max(0,right-left),h);ctx.clip();
        for(const n of passage.words)word(n);
        ctx.restore();
      }
      return;
    }
    for(const [i,n] of a.words.entries()){
      const dest=b.words[index[i]];
      if(!dest){
        const off=(n.line+.6*i/a.words.length)/(a.lines.length+1);
        word(n,n.x,n.y,n.w,n.h,1-curve(.09*off,.15+.09*off,t));
      }else{
        word(f<.5?n:dest,mix(n.x,dest.x,f),mix(n.y,dest.y,f),mix(n.w,dest.w,f),mix(n.h,dest.h,f));
      }
    }
    for(const [i,n] of b.words.entries())if(!survive.has(i)){
      const off=(n.line+.6*i/b.words.length)/(b.lines.length+1);
      word(n,n.x,n.y,n.w,n.h,curve(.76+.09*off,.91+.09*off,t));
    }
  };
}


// Keep the actual line breaks. Each baseline travels as a unit. The
// width of every cluster is measured in the page font, including gaps.
function lines(view,second,ctx){
  const rows=view.lines.map(({lo,hi},j)=>({
    lo,hi,second,span:0,cap:0,width:hi-lo,order:j,run:[]
  }));
  ctx.textAlign='center';
  for(const c of view.letters){
    const row=rows[c.line];
    ctx.font=c.style.font;
    if(row.span)row.span+=c.space;
    const advance=c.advance+.025;
    const metrics=ctx.measureText(c.value);
    const half=Math.max(metrics.actualBoundingBoxLeft,metrics.actualBoundingBoxRight);
    const tall=Math.max(metrics.actualBoundingBoxAscent-c.offset,metrics.actualBoundingBoxDescent+c.offset);
    row.run.push({c,s:row.span+advance/2,font:metrics.width||c.w,half:half||c.w/2,tall:tall||c.h/2});
    row.span+=advance;
    row.cap=Math.max(row.cap,c.style.em);
  }
  return rows;
}

function shape(source,dest,ctx,w,h,mode,seed) {
  const orbit=mode==='orbit',dim=Math.min(w,h);
  const a=lines(source,false,ctx),b=lines(dest,true,ctx);
  const rows=[...a,...b],count=rows.length;
  const sign=seed%2?-1:1,phase=(seed%137)/137*tau;
  const bottom=Math.max(...[a.at(-1),b.at(-1)].flatMap(n=>n.run.map(g=>g.c.y)));
  if(orbit){
    // Put the shorter passage in the centre. Leave a cap height between
    // adjacent baselines. Preserve the order even for a short final line.
    const [inside,outside]=a.length<=b.length?[a,b]:[b,a];
    const short=Math.max(...inside.map(n=>n.span)),core=inside.length<=3&&short<14;
    let radius=core?clamp(.185*short+inside.length*.58,1.93,3.88):.63;
    if(core){
      const size=Math.min(radius*1.6/short,radius*1.29/inside.length);
      for(const row of inside){row.core=true;row.radius=0;row.size=size;row.middle=row.order+.5-inside.length/2;}
    }
    for(const row of [...(core?[]:inside.slice().reverse()),...outside.slice().reverse()]){
      const size=clamp(radius*tau/Math.max(1,row.span-2),.2,Math.min(2.1,radius*.88));
      row.radius=radius+.56*size;
      row.size=Math.min(size,row.radius*tau/(row.span+.6));
      radius+=size*1.18;
    }
    const scale=dim*.476/radius;
    for(const row of rows){row.size*=scale;row.radius*=scale;}
  }
  const sides=w/h>1.3?5:3,pleat=(w*.91)/sides;
  const wave=Math.min(h*.122,w*.16);
  const lineH=h*(mode==='swell'?.706:.795)/count;
  const length=w*(mode==='reel'?.85:.91);
  for(const [j,row] of rows.entries()){
    row.y= (j+.5-count/2)*lineH;
    row.size??=Math.min(lineH*.96,length/row.span);
    row.stretch=Math.min(length/row.span,row.size*1.13);
    row.spin=(j%2?1:-1)*sign;
    row.origin=(seed%9-4)*.26;
    for(const g of row.run){
      g.q=g.s/row.span-.5;
      g.x=g.q*row.stretch*row.span;
      g.slope=g.c.w/g.font;
    }
  }
  const ink=[];
  return t=>{
    ink.length=0;
    let bound=1;
    const dpr=ctx.getTransform().a;
    const turn=(t-.5)*sign;
    ctx.textAlign='center';
    for(const row of rows){
      const {second,run}=row;
      // The incoming passage appears only once both passages have room.
      // Reverse the same path exactly when scrubbing back.
      const clock=second?1-t:t;
      const bend=curve(.015,.355,clock);
      const alpha=1-curve(.55,.65,clock);
      if(alpha<.001)continue;
      const twist=curve(.26,.65,clock)*row.spin*3.4+row.origin*curve(.23,.41,clock);
      const phaseY=mix(bottom,h/2,bend);
      const keep=(1-bend);
      // A circular arc whose radius tends to infinity at the flat end.
      const base=keep*w/(tau*Math.max(.000001,bend));
      for(const g of run){
        const {c}=g;
        let x=g.x,y=row.y,u=row.stretch,v=row.size,angle=0,shear=0,light=1;
        let gx,gy,ax,ay;
        if(orbit&&row.core){
          gx=mix(c.x,w/2+g.q*row.size*row.span,bend);
          gy=mix(c.y,h/2+row.middle*row.size,bend);
          ax=mix(g.slope,row.size/c.style.em,bend);
          ay=mix(1,row.size/c.style.em,bend);
        }else if(orbit&&bend>.00001){
          const end=row.size*row.span/row.radius;
          const span=mix(1,end/tau,bend);
          const radius=base+keep*(bottom-c.y)+row.radius*bend;
          const fraction=mix((c.x-w/2)/w,g.q,bend);
          angle=fraction*bend*span*tau+twist;
          const along=clamp((base+radius)*.5*span*bend*tau/w,0,1.3);
          gx=w/2+radius*Math.sin(angle);
          gy=phaseY+base-radius*Math.cos(angle);
          ax=mix(g.slope*along,row.size/c.style.em,bend);
          ay=mix(1,row.size/c.style.em,bend);
          const fit=1-.16*Math.sin(bend*Math.PI);
          gx=w/2+(gx-w/2)*fit;
          gy=h/2+(gy-h/2)*fit;
          ax*=fit;ay*=fit;
        }else{
          if(mode==='swell'){
            const cycle=(x/w+.5)*tau*(.93+seed%5*.055)+phase+turn*6.6;
            y+=Math.sin(cycle)*wave;
            shear=Math.cos(cycle)*wave*tau*(.93+seed%5*.055)/w;
            light=.82+.18*Math.cos(cycle);
          }else if(mode==='press'){
            const shift=Math.sin(phase+turn*5)*pleat*.33;
            const k=(x+shift)/pleat+.5;
            const dir=(Math.floor(k)%2===0?1:-1);
            const z=(k-Math.floor(k)-.5)*dir;
            const p=1+z*.36;
            shear=y*.36*dir/pleat;
            y*=p;v*=p;
            light=dir===sign?1:.4+z*.18;
          }else if(mode==='reel'){
            const theta=x/length*1.88+clamp(turn,-.23,.23)*.75;
            const near=1.6/(2.6-Math.cos(theta));
            const radius=w*.64;
            x=Math.sin(theta)*radius*near;
            y*=near;
            u*=Math.max(.05,(Math.cos(theta)-Math.sin(theta)**2/(2.6-Math.cos(theta))))*
              near*1.88*radius/length;
            v*=near;
            shear=-Math.sin(theta)*y*1.88/((2.6-Math.cos(theta))*length);
            light=clamp(.19+Math.cos(theta)*.86,.22,1);
          }
          gx=mix(c.x,w/2+x,bend);gy=mix(c.y,h/2+y,bend);
          ax=mix(g.slope,u/c.style.em,bend);ay=mix(1,v/c.style.em,bend);
        }
        const cos=Math.cos(angle),sin=Math.sin(angle);
        g.a=cos*ax;g.b=(sin+shear*bend)*ax;g.l=-sin*ay;g.d=cos*ay;
        g.tx=gx-w/2;g.ty=gy-h/2;g.ink=clamp(alpha*mix(1,light,bend));
        // Reserve actual ink at the extremities, including tall accents.
        bound=Math.max(bound,
          (Math.abs(g.tx)+Math.abs(g.a)*g.half+Math.abs(g.l)*g.tall+1)*2/w,
          (Math.abs(g.ty)+Math.abs(g.b)*g.half+Math.abs(g.d)*g.tall+1)*2/h);
        ink.push(g);
      }
    }
    const fit=dpr/bound;
    for(const g of ink){
      const c=g.c;
      ctx.setTransform(g.a*fit,g.b*fit,g.l*fit,g.d*fit,w*dpr/2+g.tx*fit,h*dpr/2+g.ty*fit);
      ctx.globalAlpha=g.ink;
      ctx.font=c.style.font;ctx.fillStyle=c.style.color;
      ctx.fillText(c.value,0,c.offset);
    }
  };
}


// Own just the stage. Controls, links, timers and scroll position belong
// to the page. Unmounting restores the original readable views.
const mounted=new WeakMap();
export function typeset(root,options={}){
  if(!root?.ownerDocument||mounted.has(root))throw Error('Provide an unmounted text stage.');
  const doc=root.ownerDocument,win=doc.defaultView;
  const views=Array.from(root.children).filter(el=>el.hasAttribute('data-typeset-view'));
  if(!win||views.length<2||views.length>12||views.some(el=>
    el.hidden||el.inert||el.getAttribute('aria-hidden')==='true'||
    el.matches('a,button,[tabindex],[contenteditable]')||
    el.querySelector('input,button,textarea,select,a,iframe,canvas,svg,picture,img,audio,video,[tabindex],[contenteditable]')))
    throw Error('Provide two to twelve plain text views with the controls outside.');
  const valid=i=>{if(!Number.isInteger(i)||i<0||i>=views.length)throw Error('Unknown view.');return i;};
  let index=valid(options.index??0),mode=options.mode??'proof',seed=options.seed??0;
  let duration=options.duration??(mode==='proof'?820:1800);
  if(!movements.includes(mode))throw Error('Unknown movement.');
  if(!Number.isInteger(seed)||seed<0||seed>4294967295)throw Error('Use an unsigned 32-bit seed.');
  if(!Number.isFinite(duration)||duration<0||duration>12000)throw Error('Use a duration up to 12000 ms.');
  const still=win.matchMedia('(prefers-reduced-motion: reduce)');
  const contrast=win.matchMedia('(forced-colors: active)');
  const canvas=doc.createElement('canvas');
  canvas.setAttribute('aria-hidden','true');
  canvas.setAttribute('data-typeset-ink','');
  const ctx=canvas.getContext('2d');
  let ended=false,raf=0,refreshFrame=0,plan=null,dirty=true;
  let from=index,to=index,t=0,target=index,active=false;
  const saved=views.map(el=>el.getAttribute('aria-hidden'));
  function reveal(i){
    for(const [j,view] of views.entries()){
      view.toggleAttribute('data-typeset-current',i===j);
      if(i!==j)view.setAttribute('aria-hidden','true');
      else if(saved[j]==null)view.removeAttribute('aria-hidden');
      else view.setAttribute('aria-hidden',saved[j]);
    }
  }
  function stop(){
    if(raf)win.cancelAnimationFrame(raf);
    raf=0;
  }
  function rest(i){
    stop();
    const changed=index!==i;
    active=false;
    target=index=i;
    root.removeAttribute('data-typeset-playing');
    reveal(i);
    if(changed)options.onChange?.(i);
  }
  function reduced(){
    return !duration||still.matches||contrast.matches||!ctx||!win.Intl?.Segmenter;
  }
  function layout(){
    const base=canvas.getBoundingClientRect();
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(w<32||h<24||base.width<=0||base.height<=0||w>8192||h>8192||w*h>8500000)return;
    const dpr=clamp(Math.min(win.devicePixelRatio||1,Math.sqrt(6000000/(w*h))),.75,2);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    const get=i=>measure(views[i],base,ctx,w/base.width,h/base.height);
    const a=get(from),b=get(to);
    if(!a||!b)return;
    const draw=mode==='proof'||a.lines.length+b.lines.length>24?proof(a,b,ctx):shape(a,b,ctx,w,h,mode,seed);
    return p=>{
      ctx.setTransform(1,0,0,1,0,0);
      ctx.clearRect(0,0,canvas.width,canvas.height);
      ctx.setTransform(dpr,0,0,dpr,0,0);
      ctx.textBaseline='alphabetic';
      draw(p);
      ctx.globalAlpha=1;
    };
  }
  function frame(p){
    t=p;
    if(ended)return;
    if(!p||from===to||p===1||reduced()){
      rest(p<.5?from:to);
      return;
    }
    if(dirty){
      plan=layout();
      dirty=false;
    }
    if(!plan){rest(raf?target:p<.5?from:to);return;}
    active=true;
    plan(p);
    root.setAttribute('data-typeset-playing','');
  }
  function connect(a,b){
    if(from!==a||to!==b){dirty=true;from=a;to=b;}
  }
  function seek(p,a=0,b=1){
    if(ended)return;
    if(!Number.isFinite(p))throw Error('Give a finite progress value.');
    valid(a);valid(b);stop();
    connect(a,b);
    target=b;
    if(index!==a&&index!==b){index=a;reveal(a);}
    frame(clamp(p));
  }
  function go(i,immediate=false){
    if(ended)return;
    valid(i);
    if(immediate||reduced()){
      t=0;connect(i,i);rest(i);return;
    }
    if(raf&&target===i)return;
    stop();
    if(active&&i!==from&&i!==to)rest(t<.5?from:to);
    if(!active){
      if(index===i){target=i;return;}
      connect(index,i);t=0;
    }
    target=i;
    const end=i===from?0:1,begin=t,delta=end-begin;
    if(!delta){rest(i);return;}
    const start=win.performance.now(),ms=Math.abs(delta)*duration;
    const advance=now=>{
      if(ended)return;
      const progress=clamp((now-start)/ms);
      if(progress>=1||reduced()){t=end;rest(i);return;}
      if(progress)frame(begin+delta*progress);
      if(raf)raf=win.requestAnimationFrame(advance);
    };
    raf=win.requestAnimationFrame(advance);
  }
  function refresh(){
    if(ended)return;
    dirty=true;
    if(active&&!refreshFrame)refreshFrame=win.requestAnimationFrame(()=>{
      refreshFrame=0;
      if(active&&!ended&&dirty)frame(t);
    });
  }
  function reduce(){
    if((active||raf)&&reduced())rest(raf?target:t<.5?from:to);
  }
  function leave(){
    if(doc.hidden&&raf)rest(target);
  }
  const size=new win.ResizeObserver(refresh);
  const changes=new win.MutationObserver(refresh);
  const api={
    seek,go,refresh,
    get state(){return {index,from,to,progress:t,playing:active,target,mode};},
    destroy(){
      if(ended)return;
      ended=true;
      stop();
      win.cancelAnimationFrame(refreshFrame);
      size.disconnect();changes.disconnect();
      doc.fonts?.removeEventListener('loadingdone',refresh);
      win.removeEventListener('resize',refresh);
      still.removeEventListener('change',reduce);
      contrast.removeEventListener('change',reduce);
      doc.removeEventListener('visibilitychange',leave);
      root.removeAttribute('data-typeset-playing');
      root.removeAttribute('data-typeset-ready');
      canvas.remove();
      for(const [i,v] of views.entries()){
        v.removeAttribute('data-typeset-current');
        if(saved[i]===null)v.removeAttribute('aria-hidden');
        else v.setAttribute('aria-hidden',saved[i]);
      }
      plan=null;
      mounted.delete(root);
    }
  };
  mounted.set(root,api);
  root.appendChild(canvas);
  root.setAttribute('data-typeset-ready','');
  reveal(index);
  size.observe(root);
  for(const v of views){
    size.observe(v);
    changes.observe(v,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['class','style','lang','dir']});
  }
  doc.fonts?.addEventListener('loadingdone',refresh);
  doc.fonts?.ready?.then(refresh);
  win.addEventListener('resize',refresh);
  still.addEventListener('change',reduce);
  contrast.addEventListener('change',reduce);
  doc.addEventListener('visibilitychange',leave);
  return api;
}
