import './help.mjs';

export function landing(id){
  if(id!=='instrument'&&id!=='viewport')return {script:'',note:''};
  return {
    script:','+arrival,
    note:' For scroll, start the next section with a related decorative div (data-ts-landing, aria-hidden="true", 2–64 empty spans, solid fills only).'
  };
}

// Optional bridge between an illustration and the next graphic. Only empty
// colored spans take part. Text, controls and values stay where they are.
export function arrival(still,root,media,art,take,resume) {
  const panel=root.nextElementSibling;
  const selector='div[data-ts-landing][aria-hidden="true"]';
  const end=panel?.matches(selector)?panel:panel?.querySelector(selector);
  if(!end||still.getAttribute('alt')!=='')return;
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  if(!ctx)return;
  canvas.setAttribute('aria-hidden','true');
  canvas.dataset.tsFlight='';
  canvas.style.cssText='position:absolute;inset:auto;display:block;max-width:none;max-height:none;z-index:1;pointer-events:none;margin:0;padding:0;border:0';
  const {min,max,abs,round,sign}=Math;
  const mix=(x,y,t)=>x+t*(y-x);
  const clamp=x=>min(1,max(0,x));
  const ease=x=>clamp(x)**2*(3-2*clamp(x));
  const rect=el=>el.getBoundingClientRect();
  const api={busy:false};
  const ink=still.style.opacity;
  let space,dirty=true,frame=0,last,pressure=0;
  const visibility=end.style.visibility;
  let hidden=false;
  function show(visible){
    if(visible===!hidden)return;
    end.style.visibility=visible?visibility:'hidden';
    hidden=!visible;
  }
  function clear(){
    if(!canvas.isConnected)return;
    canvas.remove();canvas.width=1;canvas.height=1;
  }
  function release(keep=false) {
    clear();
    show(!keep);
    if(api.busy){
      still.style.opacity=ink;
      api.busy=false;
      resume(pressure);
      pressure=0;
    }
  }
  function size(){
    dirty=false;
    const nodes=Array.from(end.children);
    if(!still.isConnected||!end.isConnected||!end.matches(selector)||end.hidden||end.hasAttribute('tabindex')||
       root.nextElementSibling!==panel||!panel.contains(end)||
       nodes.length<2||nodes.length>64||end.textContent.trim()||
       end.closest('[tabindex]:not([tabindex="-1"]),a,button,[contenteditable],label,summary')||
       nodes.some(e=>!e.matches('i,b,span')||e.childElementCount||e.matches('[tabindex],[contenteditable],[role]')))return;
    if(document.scrollingElement!==document.documentElement)return;
    const a=rect(still),b=rect(end);
    const width=document.documentElement.clientWidth,height=b.bottom-a.top,dy=window.scrollY;
    if(a.width<40||a.height<32||b.height<8||height>max(1520,innerHeight*2.35)||
       a.left<-.5||a.right>width+.5||b.left<-.5||b.right>width+.5||
       a.bottom>b.top||b.bottom+dy<innerHeight*.98)return;
    const start=max(0,round(a.top+dy+a.height*.5-innerHeight*.69));
    const stop=min(document.documentElement.scrollHeight-innerHeight,round(b.top+dy+b.height*.5-innerHeight*.46));
    if(stop-start<100||b.top-a.bottom>max(220,innerHeight*.42))return;
    // Leave the scroll route free of copy, links and controls.
    for(const node of [still,end]){
      const until=node===still?root:panel;
      for(let child=node;child;child=child.parentElement){
        const css=getComputedStyle(child);
        if(['fixed','sticky'].includes(css.position)||css.transform!=='none'||
           css.rotate!=='none'||css.scale!=='none'||css.translate!=='none'||
           /auto|scroll/.test(css.overflowY)&&child.scrollHeight>child.clientHeight+1)return;
        if(child===until)break;
        for(const other of child.parentElement.childNodes){
          if(other===child)continue;
          if(other.nodeType===3&&other.data.trim())return;
          if(other.nodeType!==1)continue;
          for(const r of other.getClientRects()){
            if(r.height&&r.width&&r.bottom>a.top+1&&r.top<b.bottom-1)return;
          }
        }
      }
    }
    const pic=getComputedStyle(still);
    const pos=/^50% (0|50|100)%$/.exec(pic.objectPosition);
    if(pic.objectFit!=='contain'||!pos)return;
    for(const el of [document.body,document.documentElement]){
      const css=getComputedStyle(el);
      if(css.transform!=='none'||css.rotate!=='none'||css.scale!=='none'||css.translate!=='none'||css.zoom&&Number(css.zoom)!==1)return;
    }
    const marks=[];
    for(const el of nodes){
      const r=rect(el),s=getComputedStyle(el);
      if(r.width<1||r.height<1||r.left<b.left-1||r.right>b.right+1||r.top<b.top-1||r.bottom>b.bottom+1||
         s.transform!=='none'||s.rotate!=='none'||s.translate!=='none'||s.scale!=='none'||s.backgroundImage!=='none'||s.opacity!=='1'||
         s.backgroundColor==='transparent'||s.backgroundColor.startsWith('rgba(')||s.backgroundColor.includes('/')||s.borderTopWidth!=='0px'||s.boxShadow!=='none')return;
      const w=r.width/2,h=r.height/2;
      const radius=s.borderTopLeftRadius;
      if([s.borderTopRightRadius,s.borderBottomLeftRadius,s.borderBottomRightRadius].some(x=>x!==radius))return;
      const value=parseFloat(radius),percent=radius.endsWith('%');
      if(!Number.isFinite(value)||radius.includes(' '))return;
      const k=percent?min(1,value*.02):min(value,w,h);
      marks.push({x:r.left+w,y:r.top-a.top+h,w,h,rx:percent?k:k/w,ry:percent?k:k/h,color:s.backgroundColor});
    }
    marks.sort((a,b)=>a.x-b.x||a.y-b.y);
    const dpr=min(devicePixelRatio,2,Math.sqrt(1500000/(width*height)));
    const render=art();
    const fit=min(a.width/render.aspect,a.height);
    return {start,stop,marks,draw:render.draw,width,height,dpr,y:a.top+dy,
      source:{x:a.left+a.width/2,y:fit/2+(a.height-fit)*Number(pos[1])/100,height:fit,width:fit*render.aspect}};
  }

  function paint(progress){
    const {source,marks,draw,width,height,dpr,y}=space;
    if(!canvas.isConnected){
      canvas.width=round(width*dpr);canvas.height=round(height*dpr);
      Object.assign(canvas.style,{left:'0',top:'0',width:'1px',height:'1px'});
      document.body.append(canvas);
      const ref=rect(canvas);
      Object.assign(canvas.style,{left:(-ref.left)+'px',top:(y-scrollY-ref.top)+'px',width:width+'px',height:height+'px'});
    }
    const p=pressure;
    ctx.setTransform(canvas.width/width,0,0,canvas.height/height,0,0);
    ctx.clearRect(0,0,width,height);
    draw(ctx,p,(leaves,surface,cx,cy,dx,dy,iris)=>{
      const scale=.96*min(source.width/dx,source.height/dy);
      const sorted=leaves.map((g,i)=>({i,x:g.x,y:g.y})).sort((a,b)=>a.x-b.x||a.y-b.y);
      // Match in reading order. Surplus planes merge, extras emerge from a
      // neighbour. Choose the closest orientation of the same rectangle.
      const list=[],n=max(leaves.length,marks.length);
      let prev=-1,dest=-1;
      for(let j=0;j<n;j++){
        const from=sorted[Math.floor((j+.5)*leaves.length/n)].i;
        const to=Math.floor((j+.5)*marks.length/n);
        list.push({from,to,extra:from===prev,merge:to===dest});
        prev=from;dest=to;
      }
      list.sort((a,b)=>a.from-b.from);
      const place=({from,to,extra,merge})=>{
        const g=leaves[from],m=marks[to];
        const k=ease((progress-.081*g.step)/.91),fade=ease((k-.38)/.58);
        const fx=sign(g.xx)||1,fy=sign(g.yy)||1,hx=sign(g.xy)||1,hy=sign(g.yx)||1;
        const upright=(abs(g.xx)-abs(g.yx))*m.w+(abs(g.yy)-abs(g.xy))*m.h>=0;
        const xx=mix(g.xx*scale,upright?m.w*fx:0,k);
        const xy=mix(g.xy*scale,upright?0:m.h*hx,k);
        const yx=mix(g.yx*scale,upright?0:m.w*hy,k);
        const yy=mix(g.yy*scale,upright?m.h*fy:0,k);
        const x=mix(source.x+(g.x-cx)*scale,m.x,k),y=mix(source.y+(g.y-cy)*scale,m.y,k);
        const r={x:mix(g.r,upright?m.rx:m.ry,k),y:mix(g.r,upright?m.ry:m.rx,k)};
        ctx.globalAlpha=extra?ease(k*2):merge?1-ease((k-.84)/.155):1;
        if(ctx.globalAlpha===0)return;
        if(fade<1)surface(ctx,{xx,xy,yx,yy,x,y,r,step:g.step},p);
        if(fade>0){
          ctx.save();ctx.transform(xx,xy,yx,yy,x,y);
          ctx.beginPath();ctx.roundRect(-1,-1,2,2,r);
          ctx.globalAlpha*=fade;ctx.fillStyle=m.color;ctx.fill();ctx.restore();
        }
      };
      // Keep the shutter woven as it opens. The two halves meet on a pixel.
      if(iris){
        const cut=round(source.x*canvas.width/width);
        for(let part=0;part<2;part++){
          ctx.save();ctx.resetTransform();
          ctx.beginPath();ctx.rect(part?cut:0,0,part?canvas.width-cut:cut,canvas.height);ctx.clip();
          ctx.setTransform(canvas.width/width,0,0,canvas.height/height,0,0);
          const first=round((part*.5+.084)*leaves.length);
          for(const item of list)if(item.from>=first)place(item);
          for(const item of list)if(item.from<first)place(item);
          ctx.restore();
        }
      }else list.forEach(place);
      ctx.globalAlpha=1;
    });
  }

  function sync(){
    frame=0;
    if(media.matches||document.hidden){last=undefined;dirty=true;release();return}
    const changed=dirty;
    if(dirty){
      clear();
      space=size();
    }
    if(!space){last=undefined;release();return}
    const {start,stop}=space;
    const t=clamp((scrollY-start)/(stop-start));
    if(last===t&&!changed)return;
    last=t;
    if(t===0){release(true);return}
    show(t===1);
    if(!api.busy){
      api.busy=true;
      pressure=take();
      still.style.opacity='0';
    }
    if(t===1){
      clear();pressure=0;return;
    }
    paint(t);
  }
  function request(){
    if(!frame)frame=requestAnimationFrame(sync);
  }
  function resize(){
    dirty=true;
    if(document.hidden||media.matches){
      cancelAnimationFrame(frame);frame=0;last=undefined;release();return;
    }
    request();
  }
  const observer=new ResizeObserver(resize);
  for(const node of [root,still,end,panel])observer.observe(node);
  const watched=new Set();
  function observeMarks(){
    for(const node of watched)if(node.parentElement!==end){
      observer.unobserve(node);watched.delete(node);
    }
    for(const node of Array.from(end.children).slice(0,64))if(!watched.has(node)){
      observer.observe(node);watched.add(node);
    }
  }
  observeMarks();
  const mutation=new MutationObserver(changes=>{
    if(changes.some(e=>e.type==='childList'&&e.target===end))observeMarks();
    if(changes.some(e=>e.type!=='attributes'||e.target!==end||e.attributeName!=='style'))resize();
  });
  mutation.observe(end,{childList:true,attributes:true,characterData:true,subtree:true});
  if(panel!==end)mutation.observe(panel,{childList:true});
  media.addEventListener('change',resize);
  document.addEventListener('visibilitychange',resize);
  window.addEventListener('resize',resize);
  window.addEventListener('pageshow',resize);
  window.addEventListener('scroll',request,{passive:true});
  document.fonts.ready.then(resize);
  request();
  return api;
}
