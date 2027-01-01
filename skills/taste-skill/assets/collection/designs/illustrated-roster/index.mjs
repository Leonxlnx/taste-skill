// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "mode": "records",
  "title": "Trail day",
  "note": "Sample roster",
  "unit": "entries",
  "first": 12,
  "items": [
    {
      "name": "Walking",
      "value": 9,
      "src": "media/promenade/person-walking.png",
      "records": [
        {
          "name": "Faye Holt",
          "detail": "5 km  ·  09:00 start",
          "image": ""
        },
        {
          "name": "Iris King",
          "detail": "5 km  ·  09:00 start",
          "image": "media/promenade/man-walking.png"
        },
        {
          "name": "Nico Gray",
          "detail": "5 km  ·  09:00 start",
          "image": "media/promenade/person-with-white-cane.png"
        },
        {
          "name": "Emi Reed",
          "detail": "5 km  ·  09:15 start",
          "image": "media/promenade/woman-walking-facing-right.png"
        },
        {
          "name": "Leo Beck",
          "detail": "5 km  ·  09:15 start",
          "image": "media/promenade/woman-with-white-cane-facing-right.png"
        },
        {
          "name": "Alba Finch",
          "detail": "5 km  ·  09:15 start",
          "image": ""
        },
        {
          "name": "Noah Yu",
          "detail": "5 km  ·  09:30 start",
          "image": "media/promenade/man-walking.png"
        },
        {
          "name": "Rose Hahn",
          "detail": "5 km  ·  09:30 start",
          "image": "media/promenade/person-with-white-cane.png"
        },
        {
          "name": "Jay Park",
          "detail": "5 km  ·  09:30 start",
          "image": "media/promenade/woman-walking-facing-right.png"
        }
      ]
    },
    {
      "name": "Running",
      "value": 7,
      "src": "media/promenade/person-running.png",
      "records": [
        {
          "name": "Mina Rao",
          "detail": "10 km  ·  08:00 start",
          "image": ""
        },
        {
          "name": "Theo Wong",
          "detail": "10 km  ·  08:00 start",
          "image": "media/promenade/woman-running.png"
        },
        {
          "name": "Ari Flores",
          "detail": "10 km  ·  08:00 start",
          "image": ""
        },
        {
          "name": "Luca Price",
          "detail": "10 km  ·  08:15 start",
          "image": "media/promenade/woman-running.png"
        },
        {
          "name": "Mara Liu",
          "detail": "10 km  ·  08:15 start",
          "image": ""
        },
        {
          "name": "Asha Sen",
          "detail": "10 km  ·  08:15 start",
          "image": "media/promenade/woman-running.png"
        },
        {
          "name": "Lila Shaw",
          "detail": "10 km  ·  08:30 start",
          "image": ""
        }
      ]
    },
    {
      "name": "Cycling",
      "value": 5,
      "src": "media/promenade/person-biking.png",
      "records": [
        {
          "name": "Enzo Moore",
          "detail": "25 km  ·  07:00 start",
          "image": ""
        },
        {
          "name": "June Bell",
          "detail": "25 km  ·  07:00 start",
          "image": ""
        },
        {
          "name": "Alex Day",
          "detail": "25 km  ·  07:00 start",
          "image": ""
        },
        {
          "name": "Kit Nguyen",
          "detail": "25 km  ·  07:15 start",
          "image": ""
        },
        {
          "name": "Jo Rivers",
          "detail": "25 km  ·  07:15 start",
          "image": ""
        }
      ]
    }
  ],
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#f8f4e9",
  "ink": "#1a2522",
  "colors": [
    "#b33615",
    "#d85323"
  ],
  "columns": 14,
  "density": 61,
  "grain": 0.21,
  "scale": 1,
  "seed": 173,
  "shadow": 0.45,
  "size": 0.75,
  "empty": "No entries",
  "picker": "Choose an entry",
  "previous": "Previous",
  "next": "Next",
  "singular": "entry"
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
// A tile of stationary dither keeps fine tints smooth without temporal noise.
function dither(ctx,w,h,opacity,seed=1){
  if(!(opacity>0))return
  const doc=ctx.canvas.ownerDocument
  const cache=ctx.canvas.__paper
  let pattern=cache?.seed===seed?cache.pattern:null
  if(!pattern){
    const tile=doc.createElement('canvas'),s=173
    tile.width=tile.height=s
    const d=tile.getContext('2d'),pic=d.createImageData(s,s),r=random(seed)
    for(let i=0;i<pic.data.length;i+=4){
      const v=r()>.5?255:0
      pic.data[i]=pic.data[i+1]=pic.data[i+2]=v
      pic.data[i+3]=floor(255*r())
    }
    d.putImageData(pic,0,0);pattern=ctx.createPattern(tile,'repeat')
    ctx.canvas.__paper={seed,pattern}
  }
  ctx.save()
  ctx.setTransform(1,0,0,1,0,0)
  ctx.globalAlpha=clamp(opacity)*.155
  ctx.fillStyle=pattern
  ctx.fillRect(0,0,ctx.canvas.width,ctx.canvas.height)
  ctx.restore()
}
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"scale":[0.6,1.05,0.01],"seed":[0,4294967295,1],"grain":[0,1,0.01],"first":[1,1440,1],"columns":[2,24,1],"density":[27,99,1],"shadow":[-0.92,0.92,0.01],"size":[0.38,1.08,0.01]}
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
  const host=element('div',root,'view-illustrated-roster')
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
    const records=o.mode!=='counts'
    const items=values('items',12,0).map((item,i)=>{
     const people=Array.isArray(item?.records)?item.records.slice(0,120):[]
     const value=records?people.length:clamp(floor(Number(item?.value)||0),0,120)
     return {name:String(item?.name||i+1),src:item?.src,value,people,i,entries:[]}
    })
    const total=items.reduce((sum,t)=>sum+t.value,0)
    const unit=total===1?o.singular||o.unit:o.unit
    const figure=element('figure',host)
    figure.dataset.picture=''
    host.style.fontFamily=o.font
    host.style.color=o.ink
    host.style.setProperty('--rule',rgba(o.ink,.24))
    host.style.setProperty('--active',c(0))
    figure.setAttribute('aria-label',o.title+', '+total+' '+unit)
    const background=(w,h)=>{ctx.fillStyle=o.paper;ctx.fillRect(0,0,w,h);dither(ctx,w,h,o.grain,o.seed)}
    if(!items.length||records&&!total){
     figure.className='empty'
     figure.textContent=o.empty
     return background
    }
    let scene='',active=-1
    for(const f of new Set([o.font,o.captionFont].filter(Boolean))){
     try{doc.fonts?.load('500 16px '+f).then(()=>{scene='';request()},()=>{})}catch{}
    }
    const list=element('div',figure,'list')
    const header=element('div',list,'head')
    element('strong',header).textContent=o.title
    element('span',header).textContent=o.note
    const headline=element('span',header,'total')
    headline.style.fontFamily=o.captionFont
    headline.textContent=total+' '+unit
    const groups=element('div',list,'groups')
    const side=element('div',figure,'profile')
    const portrait=element('div',side,'portrait')
    const large=element('canvas',portrait)
    large.setAttribute('aria-hidden','true')
    const meta=element('div',side,'meta')
    const tag=element('div',meta,'tag')
    const name=element('div',meta,'name')
    const selected=element('span',name)
    const announce=element('span',side,'notice')
    announce.setAttribute('role','status')
    const menu=element('select',name)
    menu.setAttribute('aria-label',o.picker)
    const detail=element('div',meta,'detail')
    const nav=element('div',side,'nav')
    nav.style.fontFamily=o.captionFont
    const back=element('button',nav)
    const index=element('span',nav)
    const next=element('button',nav)
    for(const [el,text] of [[back,o.previous],[next,o.next]]){
     el.type='button'
     el.setAttribute('aria-label',text)
    }
    const choices=[],masks=new Map(),layers=[]
    function mask(key){
     if(!key)return null
     if(masks.has(key))return masks.get(key)
     const image=element('img')
     const set={image,tiles:[]}
     masks.set(key,set)
     if(/^https?:\/\//i.test(key))image.crossOrigin='anonymous'
     on(image,'load',request)
     on(image,'error',request)
     image.src=key
     return set
    }
    function art(source,kind){
     if(!source?.image?.naturalWidth||source.bad)return null
     if(source.tiles[kind])return source.tiles[kind]
     const image=source.image,layer=element('canvas'),N=kind===2?450:196
     layer.width=layer.height=N
     const l=layer.getContext('2d',{willReadFrequently:true})
     const k=N*.94/max(image.naturalWidth,image.naturalHeight)
     const w=k*image.naturalWidth,h=k*image.naturalHeight
     l.drawImage(image,(N-w)/2,(N-h)/2,w,h)
     let pixels
     try{pixels=l.getImageData(0,0,N,N).data}catch{source.bad=true;return null}
     const full=pixels[(round((N-h)*.5+2)*N+round((N-w)*.5+2))*4+3]>244
     const at=(x,y)=>{
       if(x<0||y<0||x>=N||y>=N)return 0
       const j=4*(floor(y)*N+floor(x))
       return pixels[j+3]>(full?155:95)&&(!full||pixels[j]*.3+pixels[j+1]*.6+pixels[j+2]*.1<186)
     }
     l.clearRect(0,0,N,N)
     const rand=random(o.seed+9),tone=kind?c(0):o.ink
     const pitch=N/o.density/(kind===2?1.36:.73)
     let points=0
     for(let row=0;row*pitch<N;row++)for(let col=0;col*pitch<N;col++){
       const x=(col+.1+.8*rand())*pitch,y=(row+.06+.88*rand())*pitch
       if(!at(x,y))continue
       const edge=!at(x+pitch,y)||!at(x-pitch,y)||!at(x,y+pitch)||!at(x,y-pitch)
       const radius=pitch*o.size*(.57+rand()*.45)*(edge?1.18:1)*(kind===2?.8:1)
       if(o.shadow&&rand()<.53){
         circle(l,x-o.shadow*(N-y)*.57,N*.94-(N-y)*.102,radius*.73,rgba(o.ink,.25))
       }
       circle(l,x,y,radius,rgba(kind&&rand()<.2?c(1):tone,.73+.27*rand()))
       points++
     }
     if(points<5){source.bad=true;return null}
     layers.push(layer)
     source.tiles[kind]=layer
     return layer
    }
    const percentage=v=>!total?'—':v===0?'0%':v===total?'100%':v*100/total<.05?'<0.1%':v*100/total>99.95?'>99.9%':+(v*100/total).toFixed(1)+'%'
    function entryFor(group,person,i){
     const detail=String(person?.detail||'')
     const name=String(person?.name||group.name+' '+(i+1))
     const caption=records?name+' · '+group.name:group.name+' · '+group.value
     const button=element('button',group.symbols,records?'entry':'pickgroup')
     const pos=choices.length
     const option=element('option',menu)
     option.textContent=caption
     option.value=String(pos)
     button.type='button'
     button.tabIndex=-1
     button.setAttribute('aria-pressed','false')
     button.setAttribute('aria-label',caption+(detail?', '+detail:''))
     button.title=caption
     const obj={name,group,i,pos,detail,source:mask(person?.image)||group.source,button}
     group.entries.push(obj)
     choices.push(obj)
     on(button,'click',()=>select(pos,true))
     on(button,'keydown',e=>{
       if(e.altKey||e.ctrlKey||e.metaKey)return
       const up=e.key==='ArrowUp',down=e.key==='ArrowDown'
       let target=pos
       if(up||down){
          for(let j=1;j<=items.length;j++){
            const entries=items[mod(group.i+(up?-j:j),items.length)].entries
            if(entries.length){target=entries[min(i,entries.length-1)].pos;break}
          }
       }else if(e.key==='Home')target=0
       else if(e.key==='End')target=choices.length-1
       else if(e.key==='ArrowLeft')target=pos-1
       else if(e.key==='ArrowRight')target=pos+1
       else return
       e.preventDefault()
       select(target,true)
       choices[active].button.focus({preventScroll:true})
     })
    }
    for(const g of items){
     const row=element('div',groups,'row')
     row.setAttribute('role','group')
     row.setAttribute('aria-label',g.name+', '+g.value)
     const label=element('div',row,'label')
     label.title=g.name
     element('b',label).textContent=g.value
     element('span',label).textContent=g.name
     const symbols=element('div',row,'symbols')
     const canvas=element('canvas',symbols)
     canvas.setAttribute('aria-hidden','true')
     Object.assign(g,{row,label,symbols,canvas,source:mask(g.src)})
     if(records)g.people.forEach((v,i)=>entryFor(g,v,i))
     else entryFor(g,{name:g.name},0)
    }
    const n=choices.length
    nav.hidden=n<2
    if(n<2){menu.hidden=true;name.classList.add('only')}
    function reveal(){
     const target=choices[active].button.getBoundingClientRect()
     const box=groups.getBoundingClientRect()
     if(target.height>box.height||target.top<box.top-1)groups.scrollTop+=target.top-box.top
     else if(target.bottom>box.bottom+1)groups.scrollTop+=target.bottom-box.bottom
    }
    function select(pos,scroll=false){
     const prev=choices[active]
     active=mod(pos,n)
     const e=choices[active],g=e.group
     if(prev)prev.group.row.classList.remove('current')
     g.row.classList.add('current')
     if(prev){prev.button.tabIndex=-1;prev.button.setAttribute('aria-pressed','false')}
     e.button.tabIndex=0
     e.button.setAttribute('aria-pressed','true')
     index.textContent=(active+1)+' / '+n
     menu.selectedIndex=active
     tag.textContent=records?g.name:total?percentage(g.value):o.empty
     selected.textContent=e.name
     detail.textContent=records?e.detail:total?g.value+' / '+total+' '+unit:'0 '+unit
     detail.title=detail.textContent
     name.title=[e.name,tag.textContent,detail.textContent].join(' · ')
     menu.setAttribute('aria-label',o.picker+' · '+name.title)
     announce.textContent=name.title
     if(scroll)reveal()
     request()
    }
    on(menu,'change',()=>select(menu.selectedIndex,true))
    on(back,'click',()=>select(active-1,true))
    on(next,'click',()=>select(active+1,true))
    select(o.first>n?0:o.first-1)
    function arrange(w,h){
     const short=w<768||h<310,compact=w<625||w>=768&&w<932||h<260
     figure.className=(short?'short ':'')+(compact?'compact':'')
     const W=groups.clientWidth
     const count=max(1,...items.map(g=>g.value))
     const getWidth=(node,text)=>{
        const style=win.getComputedStyle(node)
        ctx.font=style.fontWeight+' '+style.fontSize+' '+style.fontFamily
        return ctx.measureText(text).width
     }
     const numberWidth=max(...items.map(g=>getWidth(g.label.firstChild,g.value)))
     const labelText=max(...items.map(g=>getWidth(g.label,g.name)))
     const labelWidth=round(compact?clamp(labelText+10,max(69,W*.218),W*.365):clamp(numberWidth+labelText+w*.038,W*.24,W*.394))
     const numberHeight=round(parseFloat(win.getComputedStyle(items[0].label.firstChild).fontSize))
     const visible=min(count,o.columns,max(1,floor((W-labelWidth)/25)))
     const B=(W-labelWidth)/visible
     const scale=min(B,clamp(groups.clientHeight/items.length*(compact?.66:.83),43,151),160)
     const col=min(B,scale*1.35)
     for(const g of items){
        g.label.style.width=labelWidth+'px'
        g.label.firstChild.style.minWidth=numberWidth+'px'
        const rows=max(1,ceil(g.value/visible))
        g.row.style.minHeight=max(compact?49:58,numberHeight+6,rows*27+6)+'px'
        g.symbols.style.gridTemplateColumns='repeat('+visible+','+col+'px)'
        Object.assign(g,{rows,visible,col})
     }
     for(const g of items){
        const text=g.label.lastChild.scrollHeight
        const required=compact?text+numberHeight+6:max(numberHeight+4,text+8)
        if(required>parseFloat(g.row.style.minHeight))g.row.style.minHeight=required+'px'
     }
     for(const g of items){
        const W=g.symbols.clientWidth,H=g.symbols.clientHeight
        const cell=min((H-3)/g.rows,max(32,g.col*1.55))
        g.symbols.style.gridAutoRows=cell+'px'
        Object.assign(g,{W,H,cell})
     }
     reveal()
    }
    function sheet(node,W,H,ratio){
     const a=max(1,round(W*ratio)),b=max(1,round(H*ratio))
     if(node.width!==a||node.height!==b){node.width=a;node.height=b}
     const p=node.getContext('2d')
     p.setTransform(a/max(W,1),0,0,b/max(H,1),0,0)
     p.clearRect(0,0,W,H)
     return p
    }
    function stamp(p,source,x,y,d,kind,text){
     const tile=art(source,kind)
     if(tile){p.drawImage(tile,x-d*.5,y-d*.5,d,d);return}
     p.fillStyle=kind?c(0):o.ink
     p.textAlign='center'
     p.textBaseline='middle'
     p.font='570 '+max(9,d*.7)+'px '+o.font
     p.fillText(Array.from(text)[0]||'•',x,y)
    }
    dispose(()=>{
     for(const layer of [large,...layers,...items.map(g=>g.canvas)])layer.width=layer.height=1
     masks.clear()
    })
    return(w,h,t,dt,ratio)=>{
     const id=[w,h,ratio].join('/')
     background(w,h)
     if(scene!==id){scene=id;arrange(w,h)}
     const e=choices[active]
     for(const g of items){
        const {W,H,col,rows,visible,cell}=g
        const p=sheet(g.canvas,W,H,ratio)
        const rand=random(o.seed+g.i)
        for(let i=0;i<g.value;i++){
           const member=records?g.entries[i]:g.entries[0]
           const hot=member===e
           const x=col*(i%visible+.5)
           const y=(H-rows*cell)*.5+cell*(floor(i/visible)+.47)
           const variation=.97+rand()*.06
           let d=min(col,cell*.84)*min(1.05,o.scale)*variation
           if(hot&&records)d=min(d*1.11,cell*.95,col*1.08)
           stamp(p,member.source,x,y,d,hot?1:0,records?member.name:g.name)
        }
     }
     const W=portrait.clientWidth,H=portrait.clientHeight
     const p=sheet(large,W,H,ratio)
     stamp(p,e.source,W*.5,H*.5,min(W,H)*1.02,2,e.name)
    }
  }
}
