// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "items": [
    {
      "name": "Blender",
      "src": "media/devicon/blender.png",
      "description": "Model a scene, set the lighting and render product views.",
      "scale": 1,
      "included": false,
      "action": ""
    },
    {
      "name": "Figma",
      "src": "media/devicon/figma.png",
      "description": "Lay out screens and share a prototype for review.",
      "scale": 1,
      "included": false,
      "action": ""
    },
    {
      "name": "Godot",
      "src": "media/devicon/godot.png",
      "description": "Build an interactive scene from your models and textures.",
      "scale": 1,
      "included": false,
      "action": ""
    },
    {
      "name": "VS Code",
      "src": "media/devicon/vscode.png",
      "description": "Edit project files and test changes in a local workspace.",
      "scale": 1,
      "included": false,
      "action": ""
    },
    {
      "name": "Git",
      "src": "media/devicon/git.png",
      "description": "Track revisions and compare changes across versions.",
      "scale": 1,
      "included": false,
      "action": ""
    },
    {
      "name": "Python",
      "src": "media/devicon/python.png",
      "description": "Automate repetitive tasks across a folder of assets.",
      "scale": 1,
      "included": false,
      "action": ""
    },
    {
      "name": "Inkscape",
      "src": "media/devicon/inkscape.png",
      "description": "Draw icons and prepare vector artwork for the web.",
      "scale": 1,
      "included": false,
      "action": ""
    },
    {
      "name": "Vite",
      "src": "media/devicon/vitejs.png",
      "description": "Preview a web project and prepare the production build.",
      "scale": 1,
      "included": false,
      "action": ""
    },
    {
      "name": "Svelte",
      "src": "media/devicon/svelte.png",
      "description": "Turn the design into reusable interface components.",
      "scale": 1,
      "included": false,
      "action": ""
    }
  ],
  "first": 1,
  "label": "Choose tools for a project",
  "addLabel": "Add to stack",
  "removeLabel": "Remove from stack",
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"Inter Tight\", Arial, sans-serif",
  "paper": "#fffdf8",
  "ink": "#152025",
  "tile": "#ffffff",
  "accent": "#244bcc",
  "actionInk": "#ffffff",
  "showBand": true,
  "angle": -7,
  "rows": 2,
  "depth": 0.76,
  "shadow": 0.26,
  "duration": 0.72,
  "selectedLabel": "In stack"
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
  const limits={"angle":[-14,14,0.5],"first":[1,30,1],"rows":[1,6,1],"depth":[0,1,0.01],"shadow":[0,0.54,0.01],"duration":[0,1.8,0.01]}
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
  const host=element('div',root,'view-partner-shortlist')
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
    const images=new Map()
    function load(input){
     const src=typeof input==='string'?input:input?.src
     if(typeof src!=='string'||!src.trim())return null
     if(images.has(src))return images.get(src)
     const picture=element('img')
     if(/^https?:\/\//i.test(src))picture.crossOrigin='anonymous'
     picture.decoding='async'
     on(picture,'load',request);on(picture,'error',request)
     images.set(src,picture)
     picture.src=src
     return picture
    }
    function show(image,x,y,w,h,fit='cover',posX=.5,posY=.5,context=ctx){
     if(!(image?.naturalWidth&&image.naturalHeight&&w>0&&h>0))return false
     const iw=image.naturalWidth,ih=image.naturalHeight
     const k=(fit==='contain'?min:max)(w/iw,h/ih)
     const a=min(w/k,iw),b=min(h/k,ih)
     context.drawImage(image,(iw-a)*posX,(ih-b)*posY,a,b,x+(w-a*k)*posX,y+(h-b*k)*posY,a*k,b*k)
     return true
    }
    const {width,txt,rect,line,arc,poly,ink}=lettering(ctx,o)
    const face=o.font,small=o.captionFont||face
    const copy=v=>String(v??'').trim()
    const glyphs=typeof win.Intl?.Segmenter==='function'?new win.Intl.Segmenter(undefined,{granularity:'grapheme'}):null
    const units=t=>glyphs?Array.from(glyphs.segment(t),v=>v.segment):Array.from(t)
    const cache=new Map()
    if(doc.fonts)on(doc.fonts,'loadingdone',()=>{cache.clear();request()})
    // Fit whole words at a shared size. Split an unbroken run only as a last resort.
    function fit(text,W,H,top,weight,font=face,spacing=-.035,leading=1.07){
     text=copy(text)
     W=max(W,.1);H=max(H,.1)
     const key=JSON.stringify([text,W,H,top,weight,font,spacing,leading])
     if(cache.has(key))return cache.get(key)
     const lines=text.split(/\r?\n/).map(x=>x.trim().split(/\s+/))
     const lengths=new Map()
     const measure=s=>{
        if(!lengths.has(s))lengths.set(s,width(s,100,weight,font,spacing)/100)
        return lengths.get(s)
     }
     function wrap(size,split){
        const limit=W/size,rows=[]
        for(const words of lines){
          let row=''
          for(const token of words){
            const full=row?row+' '+token:token
            if(measure(full)<=limit){row=full;continue}
            if(row)rows.push(row)
            row=token
            if(measure(row)>limit){
               if(!split)return
               row=''
               for(const c of units(token)){
                 if(row&&measure(row+c)>limit){rows.push(row);row=''}
                 row+=c
               }
            }
          }
          rows.push(row)
        }
        const height=(1+(rows.length-1)*leading)*size
        if(height<=H+.001)return {rows,size,height,step:leading*size}
     }
     function choose(split){
        let lo=0,hi=min(H,top),result
        for(let i=0;i<11;i++){
          const n=i?(lo+hi)*.5:hi
          const next=wrap(n,split)
          if(next){lo=n;result=next;if(!i)break}
          else hi=n
        }
        return result
     }
     let result=choose(false)
     if(!result||result.size<min(top*.62,H*.4)){
       const alt=choose(true)
       if(alt&&(!result||alt.size>result.size*1.35))result=alt
     }
     if(!result)result={rows:[],height:0,size:0,step:0}
     if(cache.size>240)cache.clear()
     cache.set(key,result)
     return result
    }
    function block(text,x,y,W,H,top,color,weight=600,font=face,spacing=-.035,leading=1.07,align='left'){
     if(!text||W<=0||H<=0)return
     const {rows,size,step}=fit(text,W,H,top,weight,font,spacing,leading)
     rows.forEach((v,i)=>txt(v,x,y+(i-(rows.length-1)/2)*step,size,color,weight,align,W,font,spacing))
    }
    const values=(key,n,m)=>Array.isArray(o[key])&&o[key].length>=m?o[key].slice(0,n):defaults[key]
    const named=k=>copy(o[k])||defaults[k]
    function setBox(button,x,y,W,H,z){
      const key=[round(x),round(y),round(W),round(H),z].join('/')
      if(button.dataset.box===key)return
      button.dataset.box=key
      Object.assign(button.style,{left:round(x)+'px',top:round(y)+'px',width:round(W)+'px',height:round(H)+'px',zIndex:String(z)})
    }
    function fitMark(item,x,y,W,H,color){
      const k=item.scale,art=item.art
      const w=W*k,h=H*k
      if(!show(art,x-w*.5,y-h*.5,w,h,'contain')){
         const letters=item.name.split(/\s+/).slice(0,2).map(s=>units(s)[0]||'').join('').toUpperCase()
         txt(letters,x,y,min(w,h)*.687,color,700,'center',w*.96,face,-.055)
      }
    }
    function itemData(value,i){
      return {i,name:copy(value?.name)||String(i+1),art:load(value),scale:Number.isFinite(value?.scale)?clamp(value.scale,.4,1.17):1}
    }
    host.setAttribute('role','group');host.setAttribute('aria-label',named('label'))
    host.style.color=o.ink
    const status=element('div',host,'sr')
    status.setAttribute('aria-live','polite');status.setAttribute('aria-atomic','true')
    dispose(()=>{for(const image of images.values())image.removeAttribute('src');images.clear();cache.clear()})
    const items=values('items',30,2).map((value,i)=>({...itemData(value,i),
      detail:copy(value?.description),action:copy(value?.action),saved:!!value?.included,slot:i}))
    const N=items.length
    const marks=element('div',host,'marks')
    marks.setAttribute('role','group');marks.setAttribute('aria-label',named('label'))
    const action=element('button',host)
    action.type='button';action.style.color=o.ink
    let index=clamp(o.first-1,0,N-1),previous=index,progress=1,pop=1,hot=-1,hover=false
    items[0].slot=index;items[index].slot=0
    const command=s=>s.saved?named('selectedLabel'):s.action||named('addLabel')
    function announce(event){
      const current=items[index]
      const included=items.filter(s=>s.saved).map(s=>s.i)
      status.textContent=[current.name,current.detail,current.saved?named('selectedLabel'):''].filter(Boolean).join(' — ')
      action.setAttribute('aria-label',(current.saved?named('removeLabel'):command(current))+' · '+current.name)
      action.setAttribute('aria-pressed',String(current.saved))
      for(const s of items){
         s.button.tabIndex=s.i===index?0:-1
         const label=s.i===index?(s.saved?named('removeLabel'):command(s)):s.saved?named('selectedLabel'):''
         s.button.setAttribute('aria-label',[s.name,label].filter(Boolean).join(', '))
         s.button.setAttribute('aria-current',String(s.i===index))
         if(s.i===index)s.button.setAttribute('aria-pressed',String(s.saved))
         else s.button.removeAttribute('aria-pressed')
      }
      if(event)host.dispatchEvent(new win.CustomEvent(event,{bubbles:true,detail:{
        index,name:current.name,included,names:included.map(i=>items[i].name)
      }}))
    }
    function choose(i,focus){
      if(i===index)return
      for(const s of items)s.origin=s.position
      previous=index
      items[index].slot=items[i].slot
      items[i].slot=0
      index=i;hot=-1
      progress=reduced||!o.duration?1:0;pop=1
      announce('partnerchange')
      if(focus)items[i].button.focus({preventScroll:true})
      request()
    }
    function save(){
      items[index].saved=!items[index].saved
      pop=reduced||!o.duration?1:0
      announce('shortlistchange');request()
    }
    on(action,'click',save)
    on(action,'pointerenter',e=>{hover=e.pointerType!=='touch';request()})
    on(action,'pointerleave',()=>{hover=false;request()})
    for(const s of items){
      const b=element('button',marks);s.button=b;b.type='button';b.style.color=o.ink
      on(b,'click',()=>s.i===index?save():choose(s.i,false))
      on(b,'pointerenter',e=>{if(e.pointerType!=='touch'&&progress===1){hot=s.i;request()}})
      on(b,'pointerleave',()=>{if(hot===s.i){hot=-1;request()}})
      on(b,'keydown',e=>{
        if(e.ctrlKey||e.altKey||e.metaKey)return
        const keys={ArrowLeft:s.i-1,ArrowRight:s.i+1,ArrowUp:s.i-1,ArrowDown:s.i+1,Home:0,End:N-1}
        if(!Object.hasOwn(keys,e.key))return
        e.preventDefault();choose(mod(keys[e.key],N),true)
      })
    }
    announce('')
    function geometry(w,h){
     const phone=w<588||w/h<1.17
     const side=min(w*.065,h*.095)
     const bottom=phone?clamp(h*.37,107,174):clamp(h*.322,111,225)
     const base=h-bottom
     const slope=clamp(tan(o.angle*rad),-base*.245/w,base*.245/w)
     const seam=x=>base+(x-(slope>0?w:0))*slope
     const factor=N>18?.274:.326
     const tall=phone&&h>1.226*w
     const heroD=tall?min(w*.547,base*(N>18?.382:.432)):min(w*factor,base*(N>18?.634:.731))
     const heroX=tall?w*.5:side+heroD*.5,heroY=tall?side*.91+heroD*.5:seam(heroX)-heroD*.54
     const left=tall?side:heroX+heroD*.67,right=w-side
     const ceiling=tall?heroY+heroD*.535:min(w,h)*.049
     const W=right-left,H=min(seam(left),seam(right))-ceiling
     const count=N-1
     let best=0,rows=1,cols=1,D=0
     // Fit upright marks to the local slope. Prefer the requested rows when space permits.
     for(let j=1;j<=min(count,8);j++){
       const k=ceil(count/j)
       const diam=min(heroD*.713,W/(1+1.16*(k-1)+(j>1&&k>1?.42:0)),H/(.995+(j-1)*1.046))
       const score=diam/(1+abs(j-min(count,o.rows))*.055)
       if(score>best){best=score;D=diam;rows=j;cols=k}
     }
     const seats=[{x:heroX,y:heroY,d:heroD}]
     const usedRows=ceil(count/cols)
     const pitch=D*1.16
     const raised=min(D*.215,max(0,H-D*(.995+1.045*(usedRows-1)))*.25)
     for(let row=0;row<usedRows;row++){
        const total=min(cols,count-row*cols)
        const inset=usedRows>1&&cols>1?(row%2?1:-1)*.201*D:0
        for(let i=0;i<total;i++){
           const x=(left+right)*.5+(i-(total-1)*.5)*pitch+inset
           const y=seam(x)-D*(.478+(usedRows-1-row)*1.045)-raised
           seats.push({x,y,d:D})
        }
     }
     return {phone,side,base,seam,slope,seats,bottom,heroX,heroD}
    }
    const luminance=color=>{
     const [R,G,B]=rgb(color).map(v=>{const x=v/255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4})
     return .2126*R+.7152*G+.0722*B
    }
    const actionColor=(base,fg)=>{
     const b=luminance(base),x=luminance(fg)
     if((max(b,x)+.05)/(min(b,x)+.05)>=4.5)return fg
     return b>.179?'#000000':'#ffffff'
    }
    const checkInk=actionColor(o.ink,o.actionInk)
    function drawCheck(x,y,r,fg){
      poly([[x-r*.47,y],[x-r*.137,y+r*.317],[x+r*.514,y-r*.359]],'',fg,r*.171,false)
    }
    function medallion(s,x,y,d,ratio,z){
     const r=d*.5
     ctx.save();ctx.translate(x,y)
     ctx.shadowBlur=d*(.097+.056*z)*ratio
     ctx.shadowColor=rgba(o.ink,o.shadow)
     ctx.shadowOffsetY=d*(.075+.05*z)*ratio
     circle(ctx,0,r*.075,r,mix(o.tile,o.ink,.162*o.depth))
     ctx.restore()
     ctx.save();ctx.translate(x,y)
     circle(ctx,0,0,r,o.tile)
     arc(0,0,r*.988,.117*PI,.913*PI,rgba(o.ink,.072*o.depth),r*.021)
     fitMark(s,0,0,d*.731,d*.647,o.ink)
     if(s.saved){
       const f=s.i===index&&pop<1?smooth(0,.63,pop)+.094*sin(pop*PI):1
       const c=r*.708,b=clamp(r*.27,4.7,23)*f
       if(b>.05){
          circle(ctx,c,-c,b+max(1.05,b*.119),o.tile)
          circle(ctx,c,-c,b,o.ink)
          drawCheck(c,-c,b,checkInk)
       }
     }
     ctx.restore()
    }
    function details(w,h,g){
     const s=items[index],{phone,base,bottom:B,side}=g
     const W=w-2*side
     const buttonH=phone?clamp(B*.336,38,47):clamp(B*.327,43,59)
     const label=command(s),size=clamp(min(buttonH*.371,w*.042),12.65,20)
     const buttonW=clamp(width(label,size,570,small)+size*3.93,buttonH*2.6,W*(phone?.443:.345))
     const x=w-side-buttonW,cy=base+B*(phone?.322:.456)
     const titleW=x-side-min(25,W*.057)
     const titleH=phone?B*.441:B*.395
     const transition=1-smooth(.039,.49,progress)
     const entry=smooth(.41,.933,progress)
     for(const [text,alpha,offset] of [[items[previous],transition,-1],[s,entry,1]]){
        if(alpha<=0)continue
        ctx.save();ctx.globalAlpha=alpha
        ctx.translate(0,(1-alpha)*B*.075*offset*o.depth)
        const ty=phone?cy:base+B*(text.detail?.287:.45)
        block(text.name,side,ty,titleW,titleH,min(titleH*.91,w*.087),o.ink,685,face,-.051,.994)
        if(text.detail){
          const size=phone?clamp(B*.136,14.4,20):clamp(B*.122,16,24)
          block(text.detail,side,base+B*(phone?.72:.673),phone?W:titleW,B*(phone?.375:.358),size,mix(o.ink,o.paper,.189),455,small,-.011,1.165)
        }
        ctx.restore()
     }
     ctx.save()
     const pulse=sin(pop*PI)*.057
     ctx.translate(x+buttonW*.5,cy);ctx.scale(1-pulse,1-pulse)
     const selected=s.saved,bg=selected?o.paper:hover?mix(o.ink,o.accent,.37):o.ink
     const fg=actionColor(bg,selected?o.ink:o.actionInk)
     rect(-buttonW*.5,-buttonH*.5,buttonW,buttonH,bg,buttonH*.5,o.ink,1.26)
     const maxText=buttonW-size*3.07,tw=min(maxText,width(label,size,570,small)+.14)
     const X=-(tw+size*1.49)*.5
     if(selected)drawCheck(X+size*.475,0,size*.9,fg)
     else{
       line(X+size*.011,0,X+size*.914,0,fg,size*.101)
       line(X+size*.464,-size*.452,X+size*.464,size*.452,fg,size*.101)
     }
     block(label,X+size*1.49+tw*.5,0,tw,buttonH*.741,size,fg,570,small,-.018,1.027,'center')
     ctx.restore()
     const H=max(44,buttonH)
     setBox(action,x,cy-H*.5,buttonW,H,N+3)
    }
    return(w,h,t,dt,ratio)=>{
     progress=reduced||!o.duration?1:min(1,progress+dt/o.duration)
     pop=reduced||!o.duration?1:min(1,pop+dt/(o.duration*.48))
     if(progress<1||pop<1)animate()
     const g=geometry(w,h),{seats,seam}=g
     rect(0,0,w,h,o.showBand?o.accent:o.paper)
     const q=smooth(0,.92,progress)
     const wave=sin(PI*q)
     const moving=items.map(s=>{
       const to=seats[s.slot],from=s.origin||to
       const featured=s.i===index,returning=s.i===previous
       const distance=hypot(from.x-to.x,from.y-to.y)
       const x=lerp(from.x,to.x,q)
       let y=lerp(from.y,to.y,q),d=lerp(from.d,to.d,q)
       let lift=0
       if(progress<1){
          if(featured){
             const rise=min(h*.246,distance*.55)
             const liftRoom=max(0,y-d*.526-h*.026)
             lift=wave*min(rise,liftRoom)*o.depth
             y-=lift
             d*=1+.044*wave*o.depth
          }else if(returning){
             y+=wave*min(distance*.48,h*.264)*o.depth*(o.showBand?1:.33)
             d*=1-.211*wave
          }else{
             const delay=clamp(abs(to.x-seats[items[previous].slot].x)/w*.31)
             const u=clamp((progress-delay)/.86)
             y-=sin(u*PI)*d*.096*o.depth
          }
       }
       if(hot===s.i&&!featured&&progress===1)y-=d*.061
       const z=featured?N+2:returning?N+1:s.slot
       s.position={x,y,d}
       const side=max(d,24)
       setBox(s.button,x-side*.5,y-side*.5,side,side,z)
       return {s,x,y,d,z,lift}
     }).sort((a,b)=>a.z-b.z)
     for(const p of moving)medallion(p.s,p.x,p.y,p.d,ratio,p.lift/max(1,p.d))
     if(o.showBand){
        ctx.save()
        ctx.shadowColor=rgba(o.ink,o.shadow*.418);ctx.shadowBlur=min(w,h)*.019*ratio
        poly([[0,seam(0)],[w,seam(w)],[w,h],[0,h]],o.paper)
        ctx.restore()
     }
     details(w,h,g)
    }
  }
}
