// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#171919",
  "ink": "#f7f2e7",
  "colors": [
    "#ffaf70",
    "#9bd7d1"
  ],
  "input": {
    "src": "media/retail/mallows.webp",
    "name": "Original scan",
    "view": "image",
    "label": "Source"
  },
  "output": {
    "src": "",
    "name": "Print edition",
    "view": "stack",
    "label": "Result"
  },
  "stages": [
    {
      "name": "Crop",
      "detail": "Square artwork",
      "explanation": "Leave space around the kingfisher’s beak.",
      "src": "",
      "view": "crop"
    },
    {
      "name": "Separate",
      "detail": "Two ink plates",
      "explanation": "Give the blue and red inks separate plates.",
      "src": "",
      "view": "plates"
    },
    {
      "name": "Proof",
      "detail": "Test print",
      "explanation": "Layer the two inks on a sheet to check the fit.",
      "src": "",
      "view": "proof"
    },
    {
      "name": "Inspect",
      "detail": "Approved detail",
      "explanation": "Check the feather edges before the print run.",
      "src": "",
      "view": "loupe"
    }
  ],
  "first": 2,
  "revision": {
    "from": 4,
    "to": 2,
    "name": "Adjust inks",
    "explanation": "If edges blur, reduce the ink overlap and proof again.",
    "short": "Revise"
  },
  "label": "Print workflow",
  "empty": "No steps",
  "light": "#fff4d9",
  "dark": "#14385b",
  "warm": "#ed513b",
  "cropX": 0.7,
  "cropY": 0.5,
  "zoom": 1.75,
  "gutter": 0.076,
  "radius": 14,
  "stroke": 1.55,
  "duration": 620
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
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"first":[1,12,1],"cropX":[0,1,0.005],"cropY":[0,1,0.005],"zoom":[1,3,0.01],"gutter":[0.05,0.15,0.005],"radius":[0,42,0.5],"stroke":[0.8,3.8,0.05],"duration":[0,1600,10]}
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
  const host=element('div',root,'view-workflow-with-revisions')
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
    const c=colors(o,defaults)
    const values=(key,n,minSize=1)=>(Array.isArray(o[key])&&o[key].length>=minSize?o[key]:defaults[key]).slice(0,n)
    const steps=values('stages',12,0).map((s,i)=>({...s,name:String(s?.name||i+1),index:i}))
    const n=steps.length
    host.style.fontFamily=o.font
    host.style.color=o.ink
    host.style.background=o.paper
    for(const [key,value]of Object.entries({mono:o.captionFont,bg:o.paper,accent:c(0),rev:c(1),soft:mix(o.paper,o.ink,.79),quiet:mix(o.paper,o.ink,.66)})){
     host.style.setProperty('--'+key,value)
    }
    const figure=element('figure',host)
    figure.dataset.picture=''
    figure.setAttribute('aria-label',o.label)
    if(!n){
     figure.className='empty'
     figure.textContent=o.empty
     return ()=>{}
    }
    const input={...o.input},output={...o.output}
    const nodes=[input,...steps,output]
    const start=Number(o.revision?.from)-1,finish=Number(o.revision?.to)-1
    const canRevise=!!(o.revision?.name&&steps[start]&&steps[finish]&&finish<start)
    const route=element('div',figure,'route')
    const svg=(kind,parent,attrs={})=>{
     const el=doc.createElementNS('http://www.w3.org/2000/svg',kind)
     parent.appendChild(el)
     for(const [key,v]of Object.entries(attrs))el.setAttribute(key,String(v))
     return el
    }
    const rails=svg('svg',route,{'aria-hidden':'true',fill:'none','stroke-linejoin':'round','stroke-linecap':'round'})
    const images=new Map(),layers=[]
    let layout='',active=-1,revising=false,down=false,resync=true,started=false,moving=false,flight=0
    for(const f of new Set([o.font,o.captionFont].filter(Boolean))){
     try{doc.fonts?.load('500 16px '+f).then(()=>{layout='';request()},()=>{})}catch{}
    }
    function load(src){
     if(!src)return null
     if(images.has(src))return images.get(src)
     const picture=element('img')
     const set={picture}
     images.set(src,set)
     if(/^https?:\/\//i.test(src))picture.crossOrigin='anonymous'
     picture.decoding='async'
     on(picture,'load',()=>{resync=true;request()})
     on(picture,'error',()=>{resync=true;request()})
     picture.src=src
     return set
    }
    function parts(node,parent){
     node.art=element('span',parent,'art')
     node.canvas=element('canvas',node.art)
     node.canvas.setAttribute('aria-hidden','true')
     node.image=load(node.src||input.src)
     node.text=element('span',parent,'text')
     node.el=parent
    }
    function port(node){
     const el=element('div',route,'port')
     parts(node,el)
     element('small',node.text).textContent=node.label||''
     element('strong',node.text).textContent=node.name||''
     el.title=[node.label,node.name].join(' · ')
    }
    port(input)
    const list=element('ol',route)
    const num=i=>String(i+1).padStart(2,'0')
    for(const s of steps){
     const i=s.index
     s.row=element('li',list)
     const button=element('button',s.row,'step')
     button.type='button'
     parts(s,button)
     s.line=element('span',s.text,'line')
     element('small',s.line).textContent=num(i)
     element('strong',s.line,'nodeTitle').textContent=s.name
     element('span',s.text,'value').textContent=s.detail||''
     s.explain=element('span',s.text,'explain')
     s.explain.textContent=s.explanation||''
     button.setAttribute('aria-label',[num(i),s.name,s.detail,s.explanation].filter(Boolean).join('. '))
     button.title=[s.name,s.detail,s.explanation].filter(Boolean).join(' · ')
     on(button,'click',()=>select(i))
     on(button,'keydown',e=>{
        if(e.ctrlKey||e.altKey||e.metaKey)return
        const keys={Home:0,End:n-1,ArrowRight:i+1,ArrowDown:i+1,ArrowLeft:i-1,ArrowUp:i-1}
        if(Object.hasOwn(keys,e.key)){
          e.preventDefault()
          const k=clamp(keys[e.key],0,n-1)
          select(k)
          steps[k].el.focus({preventScroll:true})
        }
     })
    }
    port(output)
    const revision=element('button',route,'revision')
    revision.type='button'
    revision.hidden=!canRevise
    const feedback=element('div',route,'visually')
    feedback.setAttribute('role','status')
    if(canRevise){
     revision.textContent=o.revision.name
     const hint=[o.revision.name,steps[start].name+' → '+steps[finish].name,o.revision.explanation].filter(Boolean).join(' · ')
     revision.setAttribute('aria-label',hint)
     revision.title=hint
     on(revision,'click',()=>select(finish,!revising))
    }
    function select(i,back=false){
     if(active===i&&revising===back)return
     active=i;revising=back
     for(const s of steps){
       const current=active===s.index
       s.el.tabIndex=current?0:-1
       s.el.setAttribute('aria-pressed',String(current))
       s.explain.textContent=current&&back&&o.revision.explanation?o.revision.explanation:s.explanation||''
     }
     if(canRevise)revision.setAttribute('aria-pressed',String(back))
     const at=steps[i]
     feedback.textContent=[back?o.revision.name:'',num(i),at.name,at.detail,at.explain.textContent].filter(Boolean).join('. ')
     layout='';resync=true
     moving=started&&!reduced&&o.duration>0
     flight=0
     started=true
     request()
    }
    select(min(o.first,n)-1)
    function layer(size){
     const el=element('canvas')
     el.width=el.height=size
     layers.push(el)
     return el
    }
    // Render each separation from the same crop so the proof aligns with both plates.
    function proof(set){
     if(set.proof)return set.proof
     const {picture}=set,N=304
     const sq=layer(N),p=sq.getContext('2d',{willReadFrequently:true})
     const W=picture.naturalWidth,H=picture.naturalHeight,d=min(W,H)/o.zoom
     const x=clamp(W*o.cropX-d*.5,0,W-d),y=clamp(H*o.cropY-d*.5,0,H-d)
     p.fillStyle=o.light;p.fillRect(0,0,N,N)
     p.drawImage(picture,x,y,d,d,0,0,N,N)
     let pixels
     try{pixels=p.getImageData(0,0,N,N).data}catch{return set.proof=[sq,sq,sq,sq]}
     const [base,dark,warm]=[o.light,o.dark,o.warm].map(rgb)
     const plates=[layer(N),layer(N),layer(N)]
     const data=plates.map(el=>el.getContext('2d').createImageData(N,N))
     for(let i=0;i<pixels.length;i+=4){
        const R=pixels[i],G=pixels[i+1],B=pixels[i+2]
        const red=clamp((R-G-23)/91+.03)
        const blue=clamp((219-(.25*R+.65*G+.1*B))/155-red*.34)
        for(let j=0;j<3;j++){
           const a=lerp(base[j],dark[j],blue),b=lerp(base[j],warm[j],red)
           data[0].data[i+j]=a
           data[1].data[i+j]=b
           data[2].data[i+j]=a*b/max(1,base[j])
        }
        for(const frame of data)frame.data[i+3]=255
     }
     plates.forEach((v,i)=>v.getContext('2d').putImageData(data[i],0,0))
     return set.proof=[sq,...plates]
    }
    function paint(node,ratio){
     const {canvas,art,view,image}=node
     const W=art.clientWidth,H=art.clientHeight
     const a=max(1,round(W*ratio)),b=max(1,round(H*ratio))
     if(canvas.width!==a||canvas.height!==b){canvas.width=a;canvas.height=b}
     const p=canvas.getContext('2d')
     p.setTransform(a/max(1,W),0,0,b/max(1,H),0,0)
     p.clearRect(0,0,W,H)
     p.translate(W/2,H/2)
     const size=min(W,H)
     const picture=image?.picture
     if(!picture?.naturalWidth){
       p.textAlign='center';p.textBaseline='middle'
       p.font='570 '+size*.66+'px '+o.font
       p.fillStyle=node.index===active?c(0):o.ink
       p.fillText(Array.from(node.name||'•')[0],0,0)
       return
     }
     const scale=down||node.index==null?1:node.index===active?1:.767
     const d=size*scale
     if(!['crop','plates','proof','loupe','stack'].includes(view)){
        const k=(view==='cover'?max:min)(d/picture.naturalWidth,d/picture.naturalHeight)
        const w=picture.naturalWidth*k,h=picture.naturalHeight*k
        p.beginPath();p.rect(-d*.5,-d*.5,d,d);p.clip()
        p.drawImage(picture,-w/2,-h/2,w,h)
        return
     }
     const [sq,blue,red,print]=proof(image)
     const paper=(source,side,pad=.07)=>{
        const start=-side*.5
        p.fillStyle=o.light
        p.fillRect(start,start,side,side)
        p.strokeStyle=rgba(o.paper,.56)
        p.lineWidth=.85
        p.strokeRect(start,start,side,side)
        const box=side*(1-2*pad)
        p.drawImage(source,-box*.5,-box*.5,box,box)
     }
     if(view==='crop'){
        const q=d*.407
        p.drawImage(sq,-q,-q,2*q,2*q)
        p.strokeStyle=o.ink;p.lineWidth=clamp(size*.012,1,1.8)
        for(let i=0;i<4;i++){
           p.beginPath();p.moveTo(-d*.49,-q);p.lineTo(-q-2,-q)
           p.moveTo(-q,-d*.49);p.lineTo(-q,-q-2);p.stroke()
           p.rotate(PI*.5)
        }
     }else if(view==='plates'){
        p.save();p.translate(-.136*d,-.089*d);p.rotate(-.08);paper(blue,.686*d);p.restore()
        p.save();p.translate(.115*d,.099*d);p.rotate(.082);paper(red,.704*d);p.restore()
     }else if(view==='loupe'){
        const r=d*.446
        p.save();p.beginPath();p.arc(0,0,r,0,tau);p.clip()
        p.drawImage(print,-d*1.1,-d*.94,d*2.15,d*2.15)
        p.restore()
        p.strokeStyle=o.light;p.lineWidth=clamp(d*.029,1,4)
        p.beginPath();p.arc(0,0,r,0,tau);p.stroke()
     }else if(view==='stack'){
        for(let j=2;j>=0;j--){
           p.save();p.translate((j-1)*d*.068,(j-1)*d*.067);paper(print,d*.847);p.restore()
        }
     }else paper(print,d*.944,.08)
    }
    let target=null,bead=null,distance=1
    function path(pts,lit=false,back=false){
     const tone=back?c(1):lit?c(0):mix(o.paper,o.ink,.64)
     const width=o.stroke*(lit&&back?1.27:1)
     let d='M'+pts[0].join(' ')
     for(let j=1;j<pts.length-1;j++){
        const [x,y]=pts[j],[ax,ay]=pts[j-1],[bx,by]=pts[j+1]
        const before=hypot(ax-x,ay-y),after=hypot(bx-x,by-y)
        const r=min(o.radius,before*.41,after*.41)
        const a=atan2(ay-y,ax-x),b=atan2(by-y,bx-x)
        d+=' L'+(x+cos(a)*r)+' '+(y+sin(a)*r)+' Q'+x+' '+y+' '+(x+cos(b)*r)+' '+(y+sin(b)*r)
     }
     const [x,y]=pts.at(-1),[u,v]=pts.at(-2)
     d+=' L'+x+' '+y
     const p=svg('path',rails,{d,stroke:tone,'stroke-width':width})
     if(back)p.setAttribute('stroke-dasharray',revising?'6 4':'4 6')
     const arrow=clamp(hypot(u-x,v-y)*.48,3.8,8.5)
     const angle=atan2(v-y,u-x)
     const left=[x+cos(angle-.56)*arrow,y+sin(angle-.56)*arrow]
     const right=[x+cos(angle+.56)*arrow,y+sin(angle+.56)*arrow]
     svg('polyline',rails,{points:[left,[x,y],right].map(a=>a.join(',')).join(' '),stroke:tone,'stroke-width':max(1.45,width)})
     if(lit&&!target)target=p
    }
    function pos(el,x,y,w,h){
     Object.assign(el.style,{left:x+'px',top:y+'px',width:w==null?'max-content':w+'px',height:h==null?'auto':h+'px'})
    }
    function tile(node,size){
     node.art.style.width=size+'px'
     node.art.style.height=size+'px'
    }
    function endpoint(node,w,y,size){
     tile(node,size)
     node.el.style.maxWidth=w*.72+'px'
     const W=node.el.offsetWidth,H=node.el.offsetHeight
     pos(node.el,(w-W)*.5,y-H*.5)
     return [(w-W)*.5-12,(w+W)*.5+12]
    }
    function branch(x,y,space,vertical){
     revision.textContent=o.revision.name
     revision.style.width=revision.style.height='auto'
     const extent=vertical?'offsetHeight':'offsetWidth'
     if(revision[extent]>space&&o.revision.short)revision.textContent=o.revision.short
     if(revision[extent]>space)revision.textContent='↩'
     const W=revision.offsetWidth,H=revision.offsetHeight
     pos(revision,x-W*.5,y-H*.5)
    }
    function type(size,detail,explain,space){
     for(const [key,value]of Object.entries({size,sub:detail,note:explain,space})){
       route.style.setProperty('--'+key,value+'px')
     }
    }
    function horizontal(w,h){
     const tight=h<405
     const span=w*(1-o.gutter*2),pitch=min(330,span/n)
     const first=(w-pitch*(n-1))*.5
     const gutter=max(14,w*o.gutter*.44)
     const portSize=clamp(h*.107,32,86)
     const portCenter=max(portSize*.5+7,h*.086)
     let yLoop=portCenter+portSize/2+(canRevise?clamp(h*.059,23,48):4)
     let head=yLoop+(canRevise?clamp(h*.057,22,44):11)
     let side=clamp(min(pitch*.77,h*(canRevise?.307:.386)),52,224)
     const labelMargin=clamp(h*.018,4,12)
     type(clamp(pitch*.106,16,27),clamp(pitch*.077,13,19),clamp(pitch*.068,13,17),tight?3:6)
     const space=clamp(pitch*.054,4,14)
     const reserve=portCenter+portSize/2+clamp(h*.032,8,22)
     for(const s of steps)pos(s.row,0,0,pitch-2*space,side)
     const text=max(...steps.map(s=>s.text.offsetHeight))+labelMargin+1
     const available=h-head-text-reserve
     side=max(50,min(side,available))
     const shift=max(0,available-side-30)*.4
     head+=shift;yLoop+=shift*.56
     const center=head+side*.5
     let bottom=0
     const stations=steps.map(s=>{
       const i=s.index,x=first+i*pitch,W=pitch-2*space
       tile(s,side)
       s.art.style.marginBottom=labelMargin+'px'
       pos(s.row,x-W*.5,head,W,side)
       const textHeight=s.text.offsetHeight
       const H=side+textHeight+labelMargin+1
       s.row.style.height=H+'px'
       const half=side*(i===active?.5:.39)
       bottom=max(bottom,head+H)
       return {x,left:x-half-7,right:x+half+7,top:center-half-4}
     })
     const H=max(h,bottom+reserve)
     const [from]=endpoint(input,w,portCenter,portSize)
     const [,to]=endpoint(output,w,H-portCenter,portSize)
     const left=stations[0].left,right=stations.at(-1).right
     path([[from,portCenter],[gutter,portCenter],[gutter,center],[left,center]],!revising&&active===0)
     for(let i=1;i<n;i++)path([[stations[i-1].right,center],[stations[i].left,center]],!revising&&active===i)
     path([[right,center],[w-gutter,center],[w-gutter,H-portCenter],[to,H-portCenter]],!revising&&active===n-1)
     if(canRevise){
        const a=stations[start],b=stations[finish]
        path([[a.x,a.top],[a.x,yLoop],[b.x,yLoop],[b.x,b.top]],revising,true)
        branch((a.x+b.x)*.5,yLoop,a.x-b.x-26,false)
     }
     return H
    }
    function vertical(w,h){
     const tight=h<405
     const portSize=clamp(h*(n>5?.074:.087),24,76)
     const portCenter=portSize*.5+clamp(h*(tight?.017:n>5?.019:.027),4,21)
     const head=portCenter*2+(tight?0:3)
     const room=max(0,h-2*head)
     const grow=tight?38:44
     const pitch=clamp((room-grow)/n,tight?43:62,158)
     const side=min(w*.24,pitch*.68)
     const bigger=min(w*.267,pitch*.87)
     const sideGap=max(15,w*o.gutter*.73)
     const left=min(w*.205,max(sideGap+17,w*.119))
     const right=w-sideGap-(canRevise?24:11)
     const lane=w-max(24,sideGap)
     const nodeW=right-left
     const mx=left+bigger*.5
     const topSpace=max(0,room-pitch*n-grow)*.5
     type(clamp(w*.051,16,23),clamp(w*.039,13,18),clamp(w*.037,13,16),tight?2:4)
     let y=head+topSpace
     const stations=steps.map(s=>{
        const i=s.index,size=i===active?bigger:side
        tile(s,size)
        s.art.style.marginBottom='0'
        const dx=(bigger-size)*.5
        pos(s.row,left+dx,y,nodeW-dx,size)
        const H=max(size+9,pitch+(i===active?grow:0),s.text.offsetHeight+(tight?4:10))
        s.row.style.height=H+'px'
        const cy=y+H*.5
        y+=H
        const label=s.line.getBoundingClientRect(),value=s.line.nextElementSibling.getBoundingClientRect(),box=s.el.getBoundingClientRect()
        const anchor=(rect)=>[min(right+3,left+dx+(rect.right-box.left)*(nodeW-dx)/max(box.width,.01)+10),cy+(rect.top-box.top+rect.height*.5)*H/max(box.height,.01)-H*.5]
        return {cy,top:cy-size*.5-(tight?1:3),bottom:cy+size*.5+(tight?1:3),left:mx-size*.5-5,title:anchor(label),value:anchor(value)}
     })
     const H=max(h,y+head+topSpace)
     const [from]=endpoint(input,w,portCenter,portSize)
     const [,to]=endpoint(output,w,H-portCenter,portSize)
     path([[from,portCenter],[sideGap,portCenter],[sideGap,stations[0].cy],[stations[0].left,stations[0].cy]],!revising&&active===0)
     for(let i=1;i<n;i++)path([[mx,stations[i-1].bottom],[mx,stations[i].top]],!revising&&active===i)
     const last=stations.at(-1),exit=steps.at(-1).detail?last.value:[...last.title]
     if(canRevise&&start===n-1&&!steps.at(-1).detail){last.title[1]-=6;exit[1]+=6}
     path([exit,[lane,exit[1]],[lane,H-portCenter],[to,H-portCenter]],!revising&&active===n-1)
     if(canRevise){
        const a=stations[start].title,b=stations[finish].title
        path([a,[lane,a[1]],[lane,b[1]],b],revising,true)
        branch(lane,(a[1]+b[1])*.5,a[1]-b[1]-13,true)
     }
     return H
    }
    function arrange(w,h){
     target=null;bead=null
     rails.replaceChildren()
     const tight=h<405
     down=w<max(590,n*121+122)||h>w*1.08
     route.className='route'+(down?' down':'')+(tight?' tight':'')
     if(down)w=min(w,720)
     route.style.width=w+'px'
     route.style.height=h+'px'
     const H=down?vertical(w,h):horizontal(w,h)
     route.style.height=H+'px'
     rails.setAttribute('viewBox','0 0 '+w+' '+H)
     if(target){
       distance=target.getTotalLength()
       bead=svg('circle',rails,{r:clamp(o.stroke+2.35,3.3,5.25),stroke:o.paper,'stroke-width':1.4,fill:revising?c(1):c(0)})
     }
     const box=steps[active].row
     if(active===0)figure.scrollTop=0
     else if(active===n-1)figure.scrollTop=max(0,H-h)
     if(box.offsetTop<figure.scrollTop)figure.scrollTop=box.offsetTop-8
     if(box.offsetTop+box.offsetHeight>figure.scrollTop+h)figure.scrollTop=box.offsetTop+box.offsetHeight-h+6
    }
    dispose(()=>{for(const tile of [...layers,...nodes.map(s=>s.canvas)])tile.width=tile.height=1;images.clear()})
    return(w,h,t,dt,ratio)=>{
     const id=[w,h,ratio,active,revising].join('/')
     if(id!==layout){layout=id;arrange(w,h);resync=true}
     if(resync){for(const node of nodes)paint(node,ratio);resync=false}
     if(!target||!bead)return
     if(moving&&!reduced){
        flight=min(1,flight+dt*1000/o.duration)
        if(flight<1)animate()
        else moving=false
     }else moving=false
     const pos=target.getPointAtLength(distance*(moving?flight:.5))
     bead.setAttribute('opacity',String(moving?min(1,flight*8,(1-flight)*8):flight>=1?0:1))
     bead.setAttribute('cx',String(pos.x))
     bead.setAttribute('cy',String(pos.y))
    }
  }
}
