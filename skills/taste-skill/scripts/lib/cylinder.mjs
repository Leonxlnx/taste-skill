// Orthographic projection of a rolled print. Each painted column has a
// surface normal and an arc length on the original sheet, even mid-unroll.
// No pixel reads or GPU required. One draw per visible change, no idle loop.
export function projectLabel(canvas,source,options={}) {
  const {width:w,height:h}=canvas;
  const sw=source.naturalWidth||source.width,sh=source.naturalHeight||source.height;
  if(!w||!h||!sw||!sh)return;
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  const {PI,sin,cos,asin,sqrt,min,max,round}=Math;
  const {form='can',turn=0,flat=0,pitch=.21}=options;
  const tin=form==='tin';
  const unit=t=>min(1,max(0,t));
  // Lower the lid before the paper starts to open at its seam.
  const k=1-unit((flat-.2)/.8);
  const c=1-unit(5*flat),lid=c*c*(3-2*c);
  const slant=sin(unit(pitch))*lid,vertical=sqrt(1-slant*slant);
  const span=k<1e-5?PI:sin(min(PI*k,PI/2))/k;
  const radius=tin?1.033:1;
  const length=2*PI*sh/sw,top=(tin? .255:.311)*lid,base=(tin? .065:.183)*lid;
  const scale=.96*min(w/(2*(span+(radius-1)*lid)),h/((length+top+base)*vertical+2*radius*slant));
  const n=round(scale*span),mid=round(w/2);
  if(!n)return;
  const r=n/span;
  const height=r*length*vertical;
  const y=(h-height+(top-base)*r*vertical)/2;
  const arc=a=>.5+turn+(k<1e-5?a:asin(min(1,max(-1,a*k)))/k)/(2*PI);
  const brush=(x0,y0,x1,y1,stops)=>{
    const g=ctx.createLinearGradient(x0,y0,x1,y1);
    for(const [at,color]of stops)g.addColorStop(at,color);
    return g;
  };
  const path=(style,draw)=>{ctx.beginPath();draw();ctx.closePath();ctx.fillStyle=style;ctx.fill()};
  ctx.save();
  ctx.clearRect(0,0,w,h);
  ctx.translate(mid,y);
  if(!k){
    ctx.drawImage(source,-n,0,n*2,height);
    ctx.restore();
    return true;
  }
  const grain=[
    [0,'#2d3233'],[.018,'#d7d2cb'],[.042,'#555552'],[.115,'#a8a398'],[.18,'#e1e2de'],
    [.24,'#fff'],[.3,'#bfc4c6'],[.45,'#85878b'],[.64,'#dddeda'],[.73,'#919598'],
    [.82,'#45464a'],[.85,'#1c1c1d'],[.91,'#bdbdbc'],[.96,'#ecebe7'],[1,'#646362']
  ];
  const chrome=brush(-radius*r,0,radius*r,0,grain);
  const ellipse=(y,rx)=>ctx.ellipse(0,y,r*rx,r*rx*slant,0,PI,0,true);
  // A pair of ellipses follows each change in radius on the turned metal.
  function band(at,a,b,paint=chrome){
    const ya=at+a[0]*r*vertical,yb=at+b[0]*r*vertical;
    path(paint,()=>{
      ellipse(ya,a[1]);ctx.lineTo(b[1]*r,yb);
      ctx.ellipse(0,yb,b[1]*r,b[1]*r*slant,0,0,PI);
    });
  }
  function edge(at,profile){
    for(let i=1;i<profile.length;i++){
      const a=profile[i-1],b=profile[i];
      const start=[a[0]*lid,a[1]],end=[b[0]*lid,b[1]];
      band(at,[start[0]-.002,a[1]],end);
      if(b[2])band(at,start,end,b[2]);
    }
  }
  if(lid){
    ctx.globalAlpha=lid;
    edge(height,tin?[
      [-.01,1],[.001,1.005,'#0009'],[.009,1.015,'#fff7'],[.035,1.02],
      [.055,1.01,'#0005'],[.065,.975,'#0009']
    ]:[
      [-.008,1],[.023,.993,'#1112'],[.106,.905,'#0007'],
      [.119,.88,'#0c0b09cc'],[.148,.867,'#0002'],[.158,.862,'#fff8'],[.183,.827,'#0008']
    ]);
    ctx.globalAlpha=1;
  }
  // Sample an equal-width strip of the *projection*, not the paper.
  // Source intervals grow close to the silhouette. Split at the print seam.
  ctx.imageSmoothingEnabled=true;
  let left=arc(-span);
  for(let i=-n;i<n;i++){
    const right=arc((i+1)/r);
    const x=(i+.5)/r,depth=sqrt(max(0,1-(x*k)**2));
    const offset=r*slant*(depth);
    const u=(left-Math.floor(left))*sw, len=(right-left)*sw;
    const overlap=min(len,sw-u);
    ctx.drawImage(source,u,0,overlap,sh,i,offset,1,height+.4);
    if(len>overlap+.01)ctx.drawImage(source,0,0,len-overlap,sh,i,offset,1,height+.4);
    left=right;
  }
  ctx.save();
  ctx.beginPath();
  const surface=(bottom=false)=>{
    for(let i=0;i<=100;i++){
      const t=(bottom?1-i/50:i/50-1);
      const depth=sqrt(max(0,1-(span*t*k)**2));
      ctx.lineTo(t*n,(bottom?height:0)+r*slant*(depth));
    }
  };
  surface();surface(true);ctx.closePath();ctx.clip();
  ctx.globalAlpha=unit(k*span)**1.5;
  ctx.fillStyle=brush(-n,0,n,0,[
    [0,'#16110f77'],[.02,'#210c0925'],[.054,'#fff3e530'],[.135,'#2813090a'],
    [.268,'#fffaf431'],[.39,'#fff0'],[.57,'#441d0907'],[.75,'#160d0931'],
    [.857,'#0b070659'],[.95,'#13100d2e'],[.975,'#dbedff39'],[1,'#0007']
  ]);
  ctx.fillRect(-n,-r,n*2,height+2*r);
  ctx.fillStyle=brush(-n*.8,0,-n*.2,height*.58,[[0,'#fffae815'],[.25,'#fff0'],[1,'#fff0']]);
  ctx.fillRect(-n,-r,n*2,height+2*r);
  if(lid){
    ctx.globalAlpha=lid;
    band(0,[0,1],[.012,1],tin?'#20110875':'#fff1');
    band(0,[.01,1],[.038,1],tin?'#20110825':'#fff1');
    band(height,[-.021,1],[0,1],'#22100424');
  }
  ctx.restore();
  if(lid){
    ctx.globalAlpha=lid;
    edge(0,tin?[
      [-.255,1.003],[-.25,1.022,'#fff9'],[-.236,1.028,'#fff3'],
      [-.05,1.028],[-.042,1.026,'#0006'],[-.036,1.03,'#0002'],[-.029,1.033,'#fff8'],
      [-.015,1.031],[-.009,1.026,'#0004'],[0,1.012,'#221a11c9'],[.004,1,'#291712c2']
    ]:[
      [-.311,.834],[-.304,.859,'#fffa'],[-.295,.866],[-.252,.865],
      [-.24,.858,'#0006'],[-.236,.835,'#14110cdd'],[-.204,.839,'#0006'],
      [-.179,.855,'#0e1520a1'],[-.056,.978,'#fff3'],[-.026,.996,'#fff6'],[.003,1,'#fff1']
    ]);
    if(slant>0){
      const size=r*(tin?1.005:.838);
      ctx.translate(0,-top*r*vertical);
      ctx.scale(size,size*slant);
      function ring(rad,style,x=0,y=0,ratio=1){
        path(style,()=>ctx.ellipse(x,y,rad,rad*ratio,0,0,2*PI));
      }
      const rim=brush(-1,-.53,1,.65,[[0,'#73787d'],[.31,'#ece8e2'],[.42,'#909294'],[.48,'#5d6164'],[.8,'#dededc'],[1,'#656865']]);
      const metal=brush(-.78,-.7,.69,.8,[[0,'#353537'],[.18,'#b3b0a7'],[.42,'#dcdcd7'],[.56,'#b9b9b4'],[.72,'#e1e1dc'],[1,'#a6a7a5']]);
      ring(1,'#e9eee9');ring(.994,rim);ring(.966,'#565653');
      ring(.954,'#f3f4ea');ring(.944,'#686664');ring(.938,metal);
      ring(.895,'#0003');ring(.887,'#fff6');ring(.878,metal);
      if(tin){
        ring(.79,'#15161828');ring(.782,'#f6f7f1bc');ring(.765,metal);
        for(let i=0;i<38;i++){
          ring(.057+i*.0188,'#fff1');ring(.053+i*.0188,'#08050206');
        }
      } else {
        ctx.rotate(turn*2*PI-.45);
        ring(.802,'#130d0b72');ring(.79,metal);
        ring(.348,'#67685f',0,-.39,.87);ring(.329,'#eeeeea',0,-.39,.87);
        ring(.318,metal,0,-.39,.87);
        const tab=(width,style,dy)=>{
          ctx.beginPath();ctx.roundRect(-width,-.28+dy,width*2,.854,.174);
          ctx.fillStyle=style;ctx.fill();
        };
        tab(.247,'#2e2f30aa',.045);tab(.236,rim,0);tab(.218,'#fff9',.004);tab(.2,metal,.01);
        ring(.148,'#4e4e49',0,.31,1.12);ring(.128,'#adafa9',0,.319,1.09);
        ring(.081,'#504e48',0,-.072);ring(.068,rim,0,-.078);ring(.05,'#dbdacf',0,-.078);
      }
    }
  }
  ctx.restore();
  return true;
}

// The same projection runs in the offline preview and the finished page.
// Routing a new texture through an event lets a configurator supply its own
// canvas without granting access to URLs, script or a second animation loop.
export async function mountLabel(host,project) {
  const box=host.querySelector('.ts-vessel'), controls=host.querySelector('.ts-turn');
  const canvas=host.querySelector('canvas'),print=host.querySelector('[data-print]');
  const back=host.querySelector('[data-back]'),next=host.querySelector('[data-next]');
  const toggle=host.querySelector('[data-show]');
  if(!box||!controls||!canvas||!print||!back||!next||!toggle||!canvas.getContext('2d')||!window.ResizeObserver)return;
  try { await print.decode(); } catch {return;}
  const form=host.dataset.tsWrap, label=toggle.textContent;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let source=print,turn=0,flat=0,opened=false,rest=0,raf=0,drag=null;
  function paint(){
    if(!canvas.width||!canvas.height)return;
    const painted=project(canvas,source,{turn,flat,form});
    if(!painted||!controls.hidden)return;
    host.dataset.ready='';
    controls.hidden=false;
  }
  function size(){
    const w=box.clientWidth,h=box.clientHeight;
    if(!w||!h)return;
    const factor=Math.min(devicePixelRatio||1,2,1600/Math.max(w,h));
    const a=Math.round(factor*w),b=Math.round(factor*h);
    if(canvas.width!==a||canvas.height!==b){canvas.width=a;canvas.height=b;}
    paint();
  }
  function stop(){
    cancelAnimationFrame(raf);
    raf=0;
  }
  function move(ms){
    stop();
    const start=performance.now(),a=turn,b=flat;
    const angle=opened?Math.round(a):rest;
    const value=opened?1:0;
    toggle.textContent=opened?toggle.dataset.show:label;
    back.disabled=next.disabled=opened;
    host.toggleAttribute('data-flat',opened);
    function tick(now){
      const t=!ms||reduced.matches?1:Math.max(0,Math.min(1,(now-start)/ms));
      const smooth=t=>t*t*(3-2*t);
      const f=opened?Math.min(1,t*1.7):t;
      turn=a+(angle-a)*smooth(f);
      flat=b+(value-b)*smooth(t);
      paint();
      if(t<1)raf=requestAnimationFrame(tick);
      else raf=0;
    }
    tick(start);
  }
  function step(delta){
    if(opened)return;
    drag=null;
    rest+=delta;
    move(380);
  }
  back.addEventListener('click',()=>step(.125));
  next.addEventListener('click',()=>step(-.125));
  toggle.addEventListener('click',()=>{
    drag=null;opened=!opened;move(820);
  });
  box.addEventListener('pointerdown',e=>{
    if(opened||flat||drag||e.button!==0||!e.isPrimary)return;
    stop();
    box.setPointerCapture(e.pointerId);
    rest=turn;
    drag={id:e.pointerId,x:e.clientX,turn};
  });
  box.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId)return;
    rest=turn=drag.turn+(drag.x-e.clientX)/Math.max(1,box.clientWidth);
    if(!raf)raf=requestAnimationFrame(()=>{raf=0;paint()});
  });
  function release(e){
    if(drag?.id===e.pointerId)drag=null;
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])box.addEventListener(name,release);
  host.addEventListener('taste:wrap',e=>{
    const d=e.detail;
    if(!d)return;
    const img=d.source;
    if((img instanceof HTMLCanvasElement&&img.width&&img.height)||(img instanceof HTMLImageElement&&img.naturalWidth))source=img;
    if(typeof d.flat==='boolean')opened=d.flat;
    if(Number.isFinite(d.turn)){
      const delta=d.turn-turn;
      rest=turn+delta-Math.round(delta);
    }
    if(typeof d.flat!=='boolean'&&!Number.isFinite(d.turn)){paint();return;}
    drag=null;
    move(d.immediate?0:820);
  });
  reduced.addEventListener('change',()=>{if(reduced.matches)move(0)});
  new ResizeObserver(size).observe(box);
  size();
}
