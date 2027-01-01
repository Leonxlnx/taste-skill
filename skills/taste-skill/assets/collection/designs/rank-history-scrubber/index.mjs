// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#fffefa",
  "ink": "#20221f",
  "colors": [
    "#194dd1",
    "#f64a23",
    "#187455",
    "#8e6db3",
    "#988c3c"
  ],
  "teams": [
    {
      "name": "Tokyo",
      "scores": "4,7,9,10,12,15,16,17,18,20,22,25"
    },
    {
      "name": "Valencia",
      "scores": "7,8,11,13,14,14,14,15,17,18,25,28"
    },
    {
      "name": "Accra",
      "scores": "6,6,6,6,16,17,17,18,19,21,21,25"
    },
    {
      "name": "Oslo",
      "scores": "3,5,8,9,10,11,12,13,16,20,21,22"
    },
    {
      "name": "Dubai",
      "scores": "5,9,10,12,13,16,20,21,23,23,23,24"
    }
  ],
  "dates": "Jan,Feb,Mar,Apr,May,Jun,Jul,Aug,Sep,Oct,Nov,Dec",
  "order": "Highest",
  "period": 0.7,
  "window": 12,
  "start": 12,
  "view": "Replay",
  "stroke": 1,
  "bend": 0.36
}
const { PI, sin, cos, tan, asin, atan2, pow, exp, floor, ceil, round, abs, min, max, sqrt, hypot, log } = Math
const tau=2*PI, rad=PI/180
const clamp=(x,lo=0,hi=1)=>max(lo,min(hi,x))
const lerp=(a,b,t)=>a+(b-a)*t
const fract=x=>x-floor(x)
const mod=(n,d)=>(n%d+d)%d
const smooth=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u)}
const range=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
function random(seed){
  let s=seed|0
  return ()=>{s=(Math.imul(s,1664525)+1013904223)|0;return (s>>>0)/4294967296}
}
const rgb=hex=>[1,3,5].map(i=>parseInt(String(hex).slice(i,i+2),16)||0)
const hex=v=>'#'+v.map(x=>round(clamp(x,0,255)).toString(16).padStart(2,'0')).join('')
const mix=(from,to,n)=>{
  const a=rgb(from),b=rgb(to)
  return hex(a.map((x,i)=>lerp(x,b[i],clamp(n))))
}
const rgba=(color,alpha)=>'rgba('+rgb(color).join(',')+','+clamp(alpha)+')'
function colors(o,defaults){
  const valid=s=>typeof s==='string'&&/^#[a-f0-9]{6}$/i.test(s)
  const pal=Array.isArray(o.colors)?o.colors.filter(valid):[]
  const seq=pal.length?pal:defaults.colors
  return i=>seq[mod(i,seq.length)]
}
function stops(paint,list){
  for(let i=0;i<list.length;i++){
    const a=list[i]
    if(typeof a==='string')paint.addColorStop(i/max(list.length-1,1),a)
    else paint.addColorStop(clamp(a[0]),a[1])
  }
  return paint
}
function circle(ctx,x,y,r,fill){
  if(!(r>0))return
  ctx.beginPath();ctx.arc(x,y,r,0,tau)
  ctx.fillStyle=fill;ctx.fill()
}
function lettering(ctx,o){
 const family=o.font||'Inter Tight, sans-serif',face=o.captionFont||family
 function set(size,weight=500,font=family,spacing=-.018){
   ctx.font=weight+' '+max(size,.1)+'px '+font
   ctx.letterSpacing=(size*spacing)+'px'
 }
 function width(str,size,weight,font,spacing){
   set(size,weight,font,spacing)
   return ctx.measureText(String(str)).width
 }
 function txt(str,x,y,size,color,weight=500,align='center',limit=Infinity,font=family,spacing=-.018){
   if(!(size>0&&limit>0)||str==null)return
   const value=String(str)
   set(size,weight,font,spacing)
   if(limit<1e6){
     const n=ctx.measureText(value).width
     if(n>limit)set(size*limit/n,weight,font,spacing)
   }
   ctx.textAlign=align
   ctx.textBaseline='middle'
   ctx.fillStyle=color
   ctx.fillText(value,x,y+size*.012)
   ctx.letterSpacing='0px'
 }
 const cap=(str,x,y,size,color,align='center',limit=Infinity)=>txt(str,x,y,size,color,500,align,limit,face,.012)
 function rect(x,y,w,h,fill,r=0,stroke='',lw=1){
    if(!(w>0&&h>0))return
    ctx.beginPath()
    if(r>0)ctx.roundRect(x,y,w,h,min(r,w*.5,h*.5))
    else ctx.rect(x,y,w,h)
    if(fill){ctx.fillStyle=fill;ctx.fill()}
    if(stroke&&lw>0){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}
 }
 const ink=(color,lw=1,end='round')=>{
   if(color&&lw>0){ctx.strokeStyle=color;ctx.lineWidth=lw;ctx.lineCap=end;ctx.lineJoin='round';ctx.stroke()}
 }
 const line=(x,y,X,Y,color,lw=1,end='round')=>{
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ink(color,lw,end)
 }
 const poly=(points,fill='',color='',lw=1,close=!!fill)=>{
   ctx.beginPath()
   for(const [x,y] of points)ctx.lineTo(x,y)
   if(close)ctx.closePath()
   if(fill){ctx.fillStyle=fill;ctx.fill()}
   if(color)ink(color,lw)
 }
 const arc=(x,y,r,start,finish,color,lw=1,end='butt')=>{
   if(!(r>0&&abs(finish-start)>.00001))return
   ctx.beginPath();ctx.arc(x,y,r,start,finish,finish<start);ink(color,lw,end)
 }
 return {txt,cap,width,rect,line,poly,ink,arc}
}
function readSamples(data,signed=false,otherwise='0,1,0'){
  const parse=v=>Array.isArray(v)?v.slice(0,100000):String(v??'').trim().slice(0,2000000).split(/[\s,;]+/)
  const samples=parse(data).map(Number).filter(x=>Number.isFinite(x)).map(x=>signed?x:abs(x))
  if(samples.length<2)return parse(otherwise).map(Number)
  return samples
}
function sampleAt(arr,u,wrap=false){
  const n=arr.length,a=wrap?mod(u,n):clamp(u,0,n-1),i=floor(a)
  return lerp(arr[i],arr[(i+1)%n],a-i)
}
function reduceSamples(arr,n,mode='peak'){
  return range(n,i=>{
    if(n>=arr.length)return sampleAt(arr,i*(arr.length-1)/max(1,n-1))
    const a=floor(i*arr.length/n),b=floor((i+1)*arr.length/n)
    let sum=0,peak=0
    for(let j=a;j<b;j++){
      sum+=arr[j]*arr[j]
      if(abs(arr[j])>abs(peak))peak=arr[j]
    }
    return mode==='rms'?sqrt(sum/(b-a)):peak
  })
}
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"start":[1,120,1],"window":[2,72,1],"period":[0.16,4,0.01],"stroke":[0.4,2.4,0.01],"bend":[0,0.66,0.01]}
  for(const [key,[lo,hi,step]] of Object.entries(limits)){
    let n=Number(o[key])
    if(!Number.isFinite(n))n=defaults[key]
    o[key]=clamp(step===1?round(n):n,lo,hi)
  }
  const element=(tag,parent,name)=>{
    const node=doc.createElement(tag)
    if(name)node.className=name
    if(parent)parent.append(node)
    return node
  }
  const host=element('div',root,'view-rank-history-scrubber')
  const canvas=element('canvas',host),ctx=canvas.getContext('2d')
  canvas.setAttribute('aria-hidden','true')
  const off=[],dispose=fn=>off.push(fn)
  const on=(node,type,fn,opts)=>{node.addEventListener(type,fn,opts);dispose(()=>node.removeEventListener(type,fn,opts))}
  const query=win.matchMedia('(prefers-reduced-motion: reduce)')
  const description=s=>{if(s){canvas.setAttribute('role','img');canvas.setAttribute('aria-label',s);canvas.removeAttribute('aria-hidden')}}
  const point=ev=>{
    const box=host.getBoundingClientRect()
    return [(ev.clientX-box.left)*w/max(box.width,.01),(ev.clientY-box.top)*h/max(box.height,.01)]
  }
  let w=1,h=1,ratio=1,reduced=query.matches,alive=true,visible=true,frame=0,last=0,wall=0,t=0
  let dirty=true,again=false,drawing=false
  const speed=()=>reduced?0:clamp(Number(o.speed)||0,0,6)
  // A decoded image or font can arrive after the host leaves the viewport.
  // Allow one static repaint. Never drive animation from an offscreen draw.
  const schedule=()=>{if(alive&&(visible||dirty&&!drawing)&&!doc.hidden&&!frame)frame=win.requestAnimationFrame(update)}
  const request=()=>{dirty=true;schedule()}
  const animate=()=>{if(!reduced){again=true;schedule()}else request()}
  function update(now){
    frame=0
    if(!alive||doc.hidden)return
    if(!visible){if(dirty)paint(0);return}
    if(!dirty&&!again&&!speed())return
    const dt=last?clamp((now-last)/1000,0,.06):0
    if(last&&!dirty&&!again&&dt<1/54){schedule();return}
    t+=dt*speed();wall+=dt;last=now
    paint(dt)
    if(speed()||again||dirty)schedule()
  }
  function paint(dt){
    again=false;dirty=false
    ctx.setTransform(ratio,0,0,ratio,0,0)
    ctx.clearRect(0,0,w,h)
    ctx.save()
    drawing=true
    try{draw(w,h,t,dt,ratio)}finally{drawing=false;ctx.restore()}
  }
  const draw=initialize()
  const resize=()=>{
    if(!alive)return
    const x=max(1,host.clientWidth),y=max(1,host.clientHeight)
    const r=min(2,win.devicePixelRatio||1,sqrt(4800000/(x*y)))
    if(x===w&&y===h&&r===ratio&&canvas.width===round(w*r))return
    w=x;h=y;ratio=r
    canvas.width=max(1,round(w*r));canvas.height=max(1,round(h*r))
    paint(0)
    if(speed()||again)schedule()
  }
  const observer=new win.ResizeObserver(resize)
  observer.observe(host)
  if(win.IntersectionObserver){
    const io=new win.IntersectionObserver(entries=>{
      visible=entries.at(-1)?.isIntersecting??true
      last=0
      if(visible&&(dirty||again||speed()))schedule()
    })
    io.observe(host)
    dispose(()=>io.disconnect())
  }
  on(query,'change',()=>{reduced=query.matches;last=0;request()})
  on(doc,'visibilitychange',()=>{last=0;if(!doc.hidden&&(dirty||again||speed()))schedule()})
  resize()
  return ()=>{
    if(!alive)return
    alive=false
    if(frame)win.cancelAnimationFrame(frame)
    observer.disconnect()
    for(const fn of off.reverse())fn()
    host.remove()
    canvas.width=canvas.height=1
  }
  function initialize(){
    const c=colors(o,defaults),paper=o.paper
    const {txt,cap,width,rect,line,poly,ink,arc}=lettering(ctx,o)
    const num=(n,otherwise=0)=>Number.isFinite(Number(n))?Number(n):otherwise
    const values=(key,n=20,minSize=1)=>(Array.isArray(o[key])&&o[key].length>=minSize?o[key]:defaults[key]).slice(0,n)
    const format=(v,d=0)=>v.toLocaleString(o.locale||'en-US',{minimumFractionDigits:d,maximumFractionDigits:d})
    const face=o.font,smallFace=o.captionFont||face
    for(const f of new Set([face,smallFace].filter(Boolean))){
      try{doc.fonts?.load('500 16px '+f).then(request,()=>{})}catch{}
    }
    const labels=o.dates.split(',').map(d=>d.trim()).filter(Boolean).slice(0,120),series=values('teams',12),n=series.length
    if(!labels.length)labels.push('—')
    const months=labels.length,tracks=series.map(a=>readSamples(a.scores,true)),value=(i,j)=>tracks[i][min(tracks[i].length-1,j)]
    const ranks=range(months,j=>{
     const sorted=series.map((_,i)=>i).sort((a,b)=>(value(a,j)-value(b,j))*(o.order==='Lowest'?1:-1)||a-b)
     return series.map((_,i)=>sorted.indexOf(i))
    })
    // The last sample fixes label positions, including on the first frame.
    // Every series shares an x coordinate. The moving edge always crosses
    // the same point in time for each team. Reversing the scroll rewinds it.
    if(o.view==='Trace'){
     let drawn=1
     const top=months-1
     const places=ranks[top].map((k,i)=>1+min(...ranks[top].filter((v,j)=>value(i,top)===value(j,top))))
     const order=range(n,i=>i).sort((a,b)=>ranks[top][b]-ranks[top][a])
     description(labels[top]+'. '+[...order].reverse().map(i=>places[i]+'. '+series[i].name).join(', '))
     on(root,'rank:draw',event=>{
        if(event.target!==root)return
        if(event.detail==null)drawn=1
        else if(Number.isFinite(event.detail.progress))drawn=clamp(event.detail.progress)
        request()
     })
     return (w,h)=>{
       const p=reduced?1:drawn
       rect(0,0,w,h,paper)
       const start=max(0,months-max(2,round(o.window)))
       const header=clamp(min(h*.11,w*.059),16,43),pad=clamp(min(w,h)*.019,5,20)
       const row=(h-header-pad)/n
       const size=clamp(min(row*.51,w*.048),10,34)
       const dx0=min(w*.16,max(19,size*1.35))
       const longest=max(...series.map((item,i)=>width(String(places[i]).padStart(n>=10?2:1,'0')+'   '+item.name,size,places[i]===1?790:510,face,.004)))
       const right=w-clamp(longest+size*1.05,w*.118,w*.324)
       const space=max(0,right-dx0),steps=max(1,top-start)
       const gap=space/steps
       const X=i=>dx0+(top===start?space:(i-start)*gap)
       const Y=(i,j)=>header+(ranks[j][i]+.5)*row
       const weight=clamp(min(gap*.3,row*.15)*o.stroke,1,13)
       const dot=clamp(min(row*.143,gap*.12),1.25,8)
       const edge=dx0+space*p
       const skip=max(1,ceil(size*2.35/max(1,gap)))
       for(let j=start;j<=top;j++){
         const x=X(j)
         const major=j===top||j===start||(!((j-start)%skip)&&top-j>=skip)
         if(!major&&gap<14)continue
         line(x,header+row*.16,x,h-pad-row*.16,rgba(o.ink,major?.18:.079),.9)
         if(major)cap(labels[j],x,header*.42,size*.82,rgba(o.ink,.86),'center',max(size*2,min(gap*skip*.96,dx0*1.9)))
       }
       for(let k=0;k<n;k++){
          const y=header+row*(k+.5)
          line(dx0,y,right,y,rgba(o.ink,.061),1)
          const who=ranks[start].indexOf(k)
          const place=1+min(...ranks[start].filter((v,j)=>value(who,start)===value(j,start)))
          txt(String(place),pad*.22,y,size*.85,rgba(o.ink,.68),510,'left',dx0*.58)
       }
       function strokePath(i,shade,weight){
         ctx.beginPath();ctx.moveTo(X(start),Y(i,start))
         for(let j=start+1;j<=top;j++){
           const x=X(j-1),y=Y(i,j-1),x2=X(j),y2=Y(i,j)
           ctx.bezierCurveTo(x+gap*o.bend,y,x2-gap*o.bend,y2,x2,y2)
         }
         ink(shade,weight)
       }
       for(const i of order){
          const shade=c(i)
          if(p<1)strokePath(i,rgba(shade,.13),weight)
          ctx.save()
          ctx.beginPath()
          ctx.rect(0,0,edge+(p===1?2*pad:0),h)
          ctx.clip()
          strokePath(i,paper,weight+max(2,weight*.86))
          strokePath(i,shade,weight)
          if(gap>max(11,dot*2.74))for(let j=start;j<top;j++){
            circle(ctx,X(j),Y(i,j),dot*1.47,paper)
            circle(ctx,X(j),Y(i,j),dot,shade)
          }
          ctx.restore()
          const y=Y(i,top),label=String(places[i]).padStart(n>=10?2:1,'0')+'   '+series[i].name
          circle(ctx,right,y,dot*1.45+1.6,paper)
          circle(ctx,right,y,dot*1.45,shade)
          txt(label,right+max(11,size*.67,dot*2.4),y,size,o.ink,places[i]===1?790:510,'left',w-right-max(14,size*.78,dot*3.1),face,.004)
       }
     }
    }
    let index=clamp(o.start-1,0,months-1),playing=false,acc=0
    const slider=element('input',host),go=element('button',host)
    slider.type='range';slider.min=0;slider.max=max(1,months-1);slider.value=index;slider.disabled=months<2
    slider.setAttribute('aria-label','Month')
    go.type='button'
    on(slider,'input',()=>{index=+slider.value;playing=false;request()})
    on(go,'click',()=>{
     if(index===months-1)index=0
     playing=!playing;acc=0;request()
    })
    let timer
    dispose(()=>win.clearTimeout(timer))
    return (w,h,t,dt)=>{
     if(playing){
       acc+=dt
       if(acc>=o.period){acc=0;index++;if(index>=months-1){index=months-1;playing=false}}
       if(playing&&!reduced)animate()
       if(playing&&reduced){win.clearTimeout(timer);timer=win.setTimeout(()=>{acc=o.period;request()},o.period*1000)}
     }
     slider.value=index;slider.setAttribute('aria-valuetext',labels[index])
     go.setAttribute('aria-label',playing?'Pause':'Play standings')
     go.setAttribute('aria-pressed',String(playing))
     const scores=series.map((_,i)=>value(i,index))
     const place=scores.map((score,i)=>min(...ranks[index].filter((_,j)=>scores[j]===score))+1)
     const tied=scores.map(score=>scores.indexOf(score)!==scores.lastIndexOf(score))
     description(labels[index]+'. '+series.map((s,i)=>s.name+(tied[i]?' tied at rank ':' rank ')+place[i]).join(', '))
     rect(0,0,w,h,paper)
     const slots=min(months,o.window,max(3,round(w/44))),left=w*.07,end=w*.732,right=w*.934
     const dx=(end-left)/max(1,slots-1),row=h*.63/n
     const size=clamp(min(row*.38,w*.036),10,20),X=i=>left+dx*(i-start),Y=k=>h*.141+(k+.5)*row
     const start=max(0,index+1-slots)
     const weight=clamp(dx*.062,1.52,3.8),r=clamp(min(dx*.092,row*.117),2.6,6.6)
     for(let d=start;d<min(start+slots,months);d++){
       const x=X(d)
       line(x,h*.142,x,h*.759,rgba(o.ink,.074))
       if(d===index||((d-start)%ceil(size*2.7/dx)===0&&abs(d-index)*dx>size*2))cap(labels[d],x,h*.091,size*.77,rgba(o.ink,d===index?1:.59),'center',dx*.99)
     }
     for(let i=0;i<n;i++){
       const trace=range(index-start+1,j=>[X(start+j),Y(ranks[start+j][i])])
       poly(trace,'',paper,weight*3)
       poly(trace,'',c(i),weight)
       for(let j=start;j<=index;j++)circle(ctx,X(j),Y(ranks[j][i]),j===index?r*1.26:r,c(i))
       const rank=ranks[index][i]
       txt(place[i]+(tied[i]?'=  ':'   ')+series[i].name,X(index)+max(10,r*2.26),Y(rank),size,c(i),555,'left',w*.19)
     }
     const y=h*.874,rr=min(h*.042,w*.037),sx=left+rr*3.1
     circle(ctx,left,y,rr*1.12,o.ink)
     if(playing)for(let k of [-1,1])rect(left+k*rr*.22-rr*.08,y-rr*.38,rr*.16,rr*.76,paper)
     else poly([[left-rr*.22,y-rr*.435],[left+rr*.455,y],[left-rr*.22,y+rr*.435]],paper)
     line(sx,y,right,y,rgba(o.ink,.14),2.8)
     const x=lerp(sx,right,index/max(1,months-1))
     line(sx,y,x,y,o.ink,2.4);circle(ctx,x,y,8,o.ink);circle(ctx,x,y,6,paper)
     Object.assign(slider.style,{left:sx-8+'px',width:right-sx+16+'px',height:'42px',top:y-21+'px'})
     Object.assign(go.style,{left:left-rr*1.42+'px',width:rr*2.84+'px',height:rr*2.84+'px',top:y-rr*1.42+'px'})
    }
  }
}
