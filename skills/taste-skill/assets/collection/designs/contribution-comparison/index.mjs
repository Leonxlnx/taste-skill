// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#fff8ec",
  "ink": "#40281e",
  "colors": [
    "#ed772f",
    "#eb6760",
    "#f5bf33",
    "#8eb25b",
    "#986183",
    "#995135"
  ],
  "sets": [
    {
      "name": "East Market",
      "parts": [
        {
          "name": "Orange",
          "value": 12
        },
        {
          "name": "Peach",
          "value": 20
        },
        {
          "name": "Lemon",
          "value": 16
        },
        {
          "name": "Lime",
          "value": 8
        }
      ]
    },
    {
      "name": "Riverside",
      "parts": [
        {
          "name": "Orange",
          "value": 49
        },
        {
          "name": "Peach",
          "value": 15
        },
        {
          "name": "Lemon",
          "value": 19
        },
        {
          "name": "Lime",
          "value": 13
        }
      ]
    },
    {
      "name": "Old Town",
      "parts": [
        {
          "name": "Orange",
          "value": 32
        },
        {
          "name": "Peach",
          "value": 26
        },
        {
          "name": "Lemon",
          "value": 6
        },
        {
          "name": "Lime",
          "value": 12
        }
      ]
    }
  ],
  "unit": "crates",
  "singular": "crate",
  "allLabel": "All",
  "totalLabel": "All fruit",
  "chartLabel": "Market contributions",
  "choiceLabel": "Compare a fruit",
  "unavailable": "No data",
  "ofLabel": "of",
  "markLabel": "per dot",
  "aggregateLabel": "Other",
  "first": 2,
  "markValue": 1,
  "showMarks": true,
  "precision": 2,
  "transition": 0.32,
  "lift": 0.098,
  "gap": 0.105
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
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"first":[1,241,1],"markValue":[0.001,100000,0.001],"precision":[0,4,1],"transition":[0,1.8,0.01],"lift":[0,0.19,0.005],"gap":[0.02,0.35,0.005]}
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
  const host=element('div',root,'view-contribution-comparison')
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
    const values=(key,n=20,minSize=1)=>(Array.isArray(o[key])&&o[key].length>=minSize?o[key]:defaults[key]).slice(0,n)
    const names=[],groups=[]
    const measure=v=>v!=null&&String(v).trim()&&Number.isFinite(Number(v))&&Number(v)>=0?Number(v):null
    for(const [i,set] of values('sets',12,0).entries()){
     const name=String(set?.name||i+1)
     const entries=Array.isArray(set?.parts)?set.parts.slice(0,20):[{name:o.aggregateLabel,value:set?.value}]
     const parts=new Map()
     let total=0,known=entries.length>0
     for(const item of entries){
        const key=String(item?.name||o.aggregateLabel).trim()||o.aggregateLabel
        if(!names.includes(key))names.push(key)
        const v=measure(item?.value)
        if(v==null){known=false;continue}
        parts.set(key,(parts.get(key)||0)+v)
        total+=v
     }
     groups.push({name,parts,total:known?total:null,known,rotation:-PI/2,shapes:[]})
    }
    if(!groups.length){
     const {rect,txt}=lettering(ctx,o)
     description(o.unavailable)
     return (w,h)=>{rect(0,0,w,h,paper);txt(o.unavailable,w*.5,h*.5,18,o.ink,500,'center',w-24)}
    }
    const total=groups.reduce((s,g)=>s+(g.total||0),0),maxTotal=max(...groups.map(g=>g.total||0))||1
    const fmt=(v,d=o.precision)=>v.toLocaleString('en-US',{maximumFractionDigits:d})
    const value=v=>v==null?'—':v>0&&v<.5/10**o.precision?'<'+fmt(1/10**o.precision):fmt(v)
    const unit=v=>v===1&&o.singular&&(o.unit===defaults.unit||o.singular!==defaults.singular)?o.singular:o.unit
    const percent=(v,all)=>{
     if(!(all>0))return '—'
     const k=round(v*1000/all)
     return v>0&&v<all*.001?'<0.1%':v<all&&v>all*.999?'>99.9%':fmt(k/10,1)+'%'
    }
    const amount=(g,i)=>!g.known?null:i===0?g.total:g.parts.get(names[i-1])||0
    const whole=i=>groups.some(g=>g.known)?groups.reduce((s,g)=>s+(amount(g,i)||0),0):null
    const paint=i=>c(i-1)
    const labels=[o.allLabel,...names]
    const entries=groups.map(g=>names.map((name,i)=>({i:i+1,v:amount(g,i+1)})).filter(p=>p.v>0))
    const integral=v=>abs(v-round(v))<1e-6
    const canMark=o.showMarks&&maxTotal/o.markValue<=180&&entries.every(parts=>parts.every(p=>integral(p.v/o.markValue)))
    host.style.fontFamily=o.font
    host.style.color=o.ink
    for(const f of new Set([o.font,o.captionFont].filter(Boolean))){
     try{doc.fonts?.load('500 16px '+f).then(request,()=>{})}catch{}
    }
    const header=element('div',host,'header'),summary=element('div',header,'summary')
    const amountText=element('b',summary),details=element('span',summary)
    const key=element('div',header,'key')
    key.style.fontFamily=o.captionFont
    element('span',key).textContent=fmt(o.markValue,4)+' '+unit(o.markValue)+' '+o.markLabel
    const choices=element('div',host,'choices')
    choices.setAttribute('role','radiogroup')
    choices.setAttribute('aria-label',o.choiceLabel)
    const stage=element('div',host,'stage')
    stage.setAttribute('role','group')
    stage.setAttribute('aria-label',o.chartLabel)
    const tray=element('div',stage,'tray')
    const live=element('div',host,'a11y')
    live.setAttribute('role','status')
    const facts=element('ul',host,'a11y')
    facts.setAttribute('aria-label',o.chartLabel)
    let selected=-1,from=0,start=0,lastLayout='',geometry=null
    const buttons=labels.map((text,i)=>{
     const b=element('button',choices)
     b.type='button'
     b.setAttribute('role','radio')
     b.title=text
     if(i)element('i',b).style.background=paint(i)
     element('span',b).textContent=text
     on(b,'click',()=>select(i))
     return b
    })
    function focusChoice(){
     const b=buttons[selected]
     if(!b)return
     if(b.offsetLeft<choices.scrollLeft+2||b.offsetLeft+b.offsetWidth>choices.scrollLeft+choices.clientWidth-2){
        choices.scrollLeft=b.offsetLeft-(choices.clientWidth-b.offsetWidth)*.5
     }
    }
    on(choices,'keydown',e=>{
     if(e.ctrlKey||e.altKey||e.metaKey)return
     const n=labels.length
     const keys={Home:0,End:n-1,ArrowRight:mod(selected+1,n),ArrowLeft:mod(selected-1,n),ArrowDown:mod(selected+1,n),ArrowUp:mod(selected-1,n)}
     if(Object.hasOwn(keys,e.key)){e.preventDefault();select(keys[e.key]);buttons[selected].focus({preventScroll:true});focusChoice()}
    })
    function seeds(count,sweep,seed){
     if(!canMark||count<=0)return []
     if(count===1&&sweep>=tau-.000001)return [{x:0,y:0}]
     const dots=[],rng=random(seed)
     for(let i=0;i<count;i++){
        let best=-1,winner
        for(let k=0;k<22;k++){
           const r=sqrt(.006+.974*rng()),a=rng()*sweep
           const x=cos(a)*r,y=sin(a)*r
           const edge=sweep>=tau-.000001?1-r:min(1-r,r*sin(min(a,sweep-a,PI/2)))
           let space=edge*edge*3
           for(const q of dots)space=min(space,(q.x-x)**2+(q.y-y)**2)
           if(space>best){best=space;winner={x,y}}
        }
        dots.push(winner)
     }
     return dots
    }
    for(const [i,g]of groups.entries()){
     const el=element('div',tray,'set')
     const plot=element('canvas',el)
     plot.setAttribute('aria-hidden','true')
     const words=element('div',el,'words')
     const name=element('span',words)
     name.textContent=g.name
     name.title=g.name
     const result=element('strong',words)
     const share=element('small',words)
     share.style.fontFamily=o.captionFont
     let sum=0
     const sectors=entries[i].map((p,j)=>{
        const a=tau*sum/g.total,span=tau*p.v/g.total
        sum+=p.v
        return {...p,a,span,dots:seeds(round(p.v/o.markValue),span,(i+1)*101+j+51)}
     })
     const text=g.name+', '+(g.known?[value(g.total)+' '+unit(g.total),...sectors.map(p=>labels[p.i]+' '+value(p.v))].join(', '):o.unavailable)
     element('li',facts).textContent=text
     Object.assign(g,{el,plot,p:plot.getContext('2d'),words,result,share,sectors})
     function hit(e){
       const b=plot.getBoundingClientRect()
       const x=(e.clientX-b.left)*plot.clientWidth/max(1,b.width),y=(e.clientY-b.top)*plot.clientHeight/max(1,b.height)
       for(const t of g.shapes){
          const dx=x-t.cx,dy=y-t.cy,k=mod(atan2(dy,dx)-t.a,tau)
          if(hypot(dx,dy)<=t.r&&k<=t.span)return t
       }
       return null
     }
     on(plot,'pointermove',e=>{
        const t=hit(e)
        plot.style.cursor=t?'pointer':''
        plot.title=t?g.name+' · '+labels[t.i]+' · '+value(t.v)+' '+unit(t.v)+' · '+percent(t.v,g.total):''
     })
     on(plot,'click',e=>{
        const t=hit(e)
        if(t)select(selected===t.i?0:t.i)
     })
    }
    function select(i){
     if(i===selected)return
     const initial=selected<0
     from=initial?i:selected
     selected=i
     start=initial?-o.transition:wall
     const v=whole(i)
     const title=i?labels[i]:o.totalLabel
     amountText.textContent=v==null?o.unavailable:value(v)+' '+unit(v)
     details.textContent=i&&total?title+' · '+percent(v,total)+' '+o.ofLabel+' '+value(total):title
     summary.title=amountText.textContent+' · '+details.textContent
     const parts=[]
     for(const g of groups){
       const a=amount(g,i)
       g.result.textContent=g.known?value(a)+' '+unit(a):o.unavailable
       g.share.textContent=!g.known?'—':i?(g.total>0?percent(a,g.total)+' '+o.ofLabel+' '+value(g.total):'—'):percent(g.total,total)+' '+o.ofLabel+' '+value(total)
       g.words.title=g.name+' · '+g.result.textContent+' · '+g.share.textContent
       parts.push(g.words.title)
       const target=g.sectors.find(p=>p.i===i)
       const desired=-PI*.5-(target?.a||0)
       g.start=initial?desired:g.rotation
       g.end=g.start+mod(desired-g.start+PI,tau)-PI
     }
     for(const [j,b] of buttons.entries()){
        b.setAttribute('aria-checked',String(j===i));b.tabIndex=j===i?0:-1
     }
     focusChoice()
     live.textContent=[summary.title,...parts].join('. ')
     request()
    }
    select(clamp(o.first-1,0,labels.length-1))
    function place(node,x,y,W,H){
     Object.assign(node.style,{left:x+'px',top:y+'px',width:W+'px',height:H+'px'})
    }
    function arrange(w,h,ratio){
     const pad=round(clamp(min(w*.046,h*.064),12,48))
     const W=w-2*pad
     const headerH=round(clamp(h*.139,50,82))
     const choiceH=round(clamp(h*.096,44,55))
     const top=round(clamp(h*.017,3,11))
     const stageY=top+headerH+choiceH+round(clamp(h*.018,4,12))
     const H=h-stageY-clamp(h*.02,3,15)
     const n=groups.length
     const vertical=w<510&&h>=342&&n>=2
     const maxValue=value(maxTotal)
     ctx.font='550 '+(vertical?18:16)+'px '+o.font
     const countWidth=ctx.measureText(maxValue+' '+o.unit).width
     ctx.font='500 '+(vertical?13:12)+'px '+o.captionFont
     const percentWidth=ctx.measureText('99.9% '+o.ofLabel+' '+value(total)).width
     const minWidth=ceil(max(countWidth,percentWidth)+8)
     const itemW=vertical?W:max(w<500?95:154,minWidth,W/n)
     const itemH=vertical?max(74,H/n):H
     const wide=itemW*n>W+.1&&!vertical
     const tall=vertical&&itemH*n>H+.1
     const cw=round(vertical?min(itemH-8,W*.39):itemW*(1-o.gap))
     const foot=vertical?0:round(clamp(H*.294,w<500?70:84,118))
     const ch=round(vertical?itemH-8:itemH-foot-(wide?13:0))
     const radius=max(1,min(cw,ch)/(2+2*o.lift)*.95)
     const base=ch-1
     const marks=canMark&&radius/sqrt(maxTotal/o.markValue)>=3.4
     place(header,pad,top,W,headerH)
     key.hidden=!marks||!total
     place(choices,pad,top+headerH,W,choiceH)
     place(stage,pad,stageY,W,H)
     stage.classList.toggle('vertical',vertical)
     stage.tabIndex=wide||tall?0:-1
     tray.style.width=(vertical?W-Number(tall)*14:itemW*n)+'px'
     tray.style.height=(vertical?itemH*n:itemH-(wide?13:0))+'px'
     tray.style.setProperty('--base',base+'px')
     for(const [i,g]of groups.entries()){
       const {el,plot,words}=g
       place(el,vertical?0:i*itemW,vertical?i*itemH:0,itemW-(tall?14:0),itemH-(wide?13:0))
       place(plot,vertical?0:(itemW-cw)/2,vertical?3:0,cw,ch)
       const wx=vertical?cw+10:3
       place(words,wx,vertical?0:ch,vertical?itemW-wx-(tall?18:0):itemW-6,vertical?itemH:foot)
       words.style.textAlign=vertical?'left':'center'
       words.style.gridTemplateColumns=vertical?'minmax(0,1fr) '+clamp(minWidth,(itemW-wx)*.51,(itemW-wx)*.73)+'px':''
       g.result.style.fontSize=vertical&&countWidth>100?'18px':''
       g.share.style.fontSize=vertical&&percentWidth>105?'12px':''
       plot.width=max(1,round(cw*ratio))
       plot.height=max(1,round(ch*ratio))
     }
     focusChoice()
     return {vertical,cw,ch,radius,base,marks}
    }
    function drawGroup(g,geometry,t){
     const {vertical,cw,ch,radius,base,marks}=geometry
     const {plot,p,sectors}=g
     p.setTransform(plot.width/cw,0,0,plot.height/ch,0,0)
     p.clearRect(0,0,cw,ch)
     g.shapes=[]
     const r=radius*sqrt((g.total||0)/maxTotal)
     const x=cw*.5,y=vertical?ch*.5:base-r
     if(!g.total){
        const Y=vertical?y:base-min(32,ch*.37)
        p.beginPath()
        p.moveTo(x-9,Y);p.lineTo(x+9,Y)
        p.lineWidth=2.2
        p.strokeStyle=rgba(o.ink,g.known?.72:.32)
        p.stroke()
        return
     }
     g.rotation=lerp(g.start,g.end,t)
     const depth=clamp(r*.013,.55,2.1)
     const dotR=min(4.5,.193*radius/sqrt(maxTotal/o.markValue))
     const sorted=sectors.slice().sort((a,b)=>(a.i===selected)-(b.i===selected))
     for(const q of sorted){
       const {i,span,dots}=q
       const a=q.a+g.rotation,mid=a+span*.5
       const focus=lerp(Number(i===from),Number(i===selected),t)
       const dim=lerp(Number(from>0&&i!==from),Number(selected>0&&i!==selected),t)
       const shift=span>=tau-.000001?0:focus*r*o.lift
       const cx=x+cos(mid)*shift,cy=y+(vertical?sin(mid):min(0,sin(mid)))*shift
       const fill=mix(paint(i),paper,.46*dim)
       g.shapes.unshift({i,v:q.v,cx,cy,r,a,span})
       p.save()
       p.translate(cx,cy)
       p.rotate(a)
       p.beginPath()
       if(span<tau-.000001)p.moveTo(0,0)
       p.arc(0,0,r,0,span)
       p.closePath()
       p.fillStyle=fill
       p.fill()
       if(span<tau-.000001&&span*r>depth*2.7){
          p.strokeStyle=paper
          p.lineWidth=depth
          p.lineJoin='round'
          p.stroke()
       }
       if(marks){
          p.clip()
          p.beginPath()
          for(const d of dots){
             const x=d.x*r,y=d.y*r
             p.moveTo(x+dotR,y)
             p.arc(x,y,dotR,0,tau)
          }
          p.fillStyle=rgba(o.ink,.78-.28*dim)
          p.fill()
       }
       p.restore()
     }
    }
    dispose(()=>{for(const g of groups)g.plot.width=g.plot.height=1})
    return (w,h,t,dt,ratio)=>{
     ctx.fillStyle=paper
     ctx.fillRect(0,0,w,h)
     const layoutKey=[w,h,ratio].join('-')
     if(layoutKey!==lastLayout){lastLayout=layoutKey;geometry=arrange(w,h,ratio)}
     const u=!reduced&&o.transition?clamp((wall-start)/o.transition):1
     const progress=1-(1-u)**3
     for(const g of groups)drawGroup(g,geometry,progress)
     if(u<1)animate()
    }
  }
}
