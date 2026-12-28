export const meta = {
  id:'proof-table', title:'Proof table', kind:'component',
  tags:['posters','perspective','pan','focus'],
  use:'Browse a collection of printed work laid out on a single sloping surface.',
  interaction:'Pull the surface to coast or tap to center a print. Move with the arrow keys and select with Enter.',
  ratio:1.28,
  defaults:{
    paper:'#f5f5f7',ink:'#171819',accent:'#3d63b7',font:'Archivo, Arial, sans-serif',
    images:['@prints/0','@prints/1','@prints/2','@prints/3','@prints/4','@prints/5','@prints/6','@prints/7','@prints/8','@prints/9','@prints/10','@prints/11'],
    duration:4200, defocus:1, scale:1
  }
}

export function mount(root,p,api){
  api.css(`
    .table{position:absolute;inset:0;overflow:hidden;background:var(--paper);touch-action:none;user-select:none;cursor:grab}
    .table:focus-visible{outline:2px solid var(--accent);outline-offset:-3px}
    .table:active{cursor:grabbing}
    .plane{position:absolute;top:50%;left:50%;width:0;height:0;transform-origin:0 0;pointer-events:none}
    .contact{position:absolute;inset:auto;left:0;top:0;transform-origin:0 0;width:0;height:0}
    .contact img{position:absolute;display:block;width:var(--w);height:var(--h);object-fit:cover;border-radius:3.3% / 2.64%;background:var(--paper);box-shadow:0 0 .11cqw #1112}
    .lens,.falloff{pointer-events:none;position:absolute;inset:-1%;-webkit-backdrop-filter:blur(var(--b));backdrop-filter:blur(var(--b))}
    .lens{mask-image:radial-gradient(ellipse 52% 54% at 52% 51%,transparent 56%,#0002 70%,black 100%)}
    .falloff{mask-image:radial-gradient(ellipse 57% 57% at 54% 51%,transparent 72%,black 100%)}
  `)
  const stage=api.el('div',{class:'table',tabindex:'0',role:'group','aria-label':'Print table. Use arrow keys or drag to pan.'},root)
  const plane=api.el('div',{class:'plane','aria-hidden':'true'},stage)
  const contact=api.el('div',{class:'contact'},plane)
  const lens=api.el('div',{class:'lens'},stage)
  const edge=api.el('div',{class:'falloff'},stage)
  const files=(p.images||[]).filter(Boolean)
  // The repeated sheet is staggered so the warm, dark and pale covers alternate.
  const validSheet=Array.isArray(p.sheet)&&p.sheet.length===7&&Array.from(p.sheet).every(row=>
    Array.isArray(row)&&row.length===9&&Array.from(row).every(i=>Number.isSafeInteger(i)&&i>=0))
  const sheet=validSheet?p.sheet:[
    [3,8,2,6,9,11,1,7,0],
    [1,7,4,0,5,3,8,6,11],
    [6,5,9,2,7,0,4,3,8],
    [4,11,3,1,8,6,5,2,7],
    [7,0,10,6,2,3,1,4,9],
    [1,5,3,4,0,7,8,11,6],
    [0,3,4,7,6,9,5,1,2]
  ]
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n))
  const mod=(a,n)=>((a%n)+n)%n
  const at=(i,j)=>sheet[mod(j,7)][mod(i,9)]%files.length
  let w=1,h=1,sx=1,sy=1,k=0,u=0,v=0,grab=null,center=-1
  const tiles=new Map()
  // Orthographic tilt followed by a perspective divide along the projected Y axis.
  const a=.97,b=.601,c=-.26,d=.681,det=a*d-b*c
  function toTable(x,y){
    const q=(1+k*y)*det
    return [(x*d-y*b)/(sx*q),(y*a-x*c)/(sy*q)]
  }
  function position(x,y){
    u=x; v=y
    contact.style.transform=`translate(${-x*sx}px,${-y*sy}px)`
    if(!files.length)return
    const index=at(Math.round(x),Math.round(y))
    if(index!==center){
      center=index
      root.dispatchEvent(new CustomEvent('tablechange',{bubbles:true,composed:true,detail:{index}}))
    }
    const corners=[toTable(-w/2,-h/2),toTable(w/2,-h/2),toTable(w/2,h/2),toTable(-w/2,h/2)]
    const left=Math.ceil(x+Math.min(...corners.map(q=>q[0]))-.55)
    const right=Math.floor(x+Math.max(...corners.map(q=>q[0]))+.55)
    const top=Math.ceil(y+Math.min(...corners.map(q=>q[1]))-.55)
    const bottom=Math.floor(y+Math.max(...corners.map(q=>q[1]))+.55)
    const next=new Map()
    // Intersect each row with the inverse-projected viewport before allocating prints.
    for(let j=top;j<=bottom;j++){
      const xs=[]
      for(let t=0;t<4;t++){
        const [x0,y0]=corners[t],[x1,y1]=corners[(t+1)%4]
        if(Math.abs(y0+y-j)<=.55)xs.push(x0)
        for(const cut of [j-.55-y,j+.55-y]){
          const f=(cut-y0)/(y1-y0)
          if(f>=0&&f<=1)xs.push(x0+f*(x1-x0))
        }
      }
      const l=Math.max(left,Math.ceil(x+Math.min(...xs)-.55))
      const r=Math.min(right,Math.floor(x+Math.max(...xs)+.55))
      for(let i=l;i<=r;i++){
        const key=i+','+j
        let photo=tiles.get(key)
        if(!photo){
          photo=api.el('img',{src:files[at(i,j)],alt:'',draggable:'false'},contact)
          photo.style.left=(i*sx-sx/2.234)+'px'
          photo.style.top=(j*sy-sx*1.25/2.234)+'px'
        }
        next.set(key,photo)
      }
    }
    for(const [key,photo] of tiles)if(!next.has(key))photo.remove()
    tiles.clear()
    for(const [key,photo] of next)tiles.set(key,photo)
  }
  api.resize((width,height)=>{
    w=Math.max(1,width); h=Math.max(1,height)
    const size=Math.max(.218*w,.177*h)*clamp(Number(p.scale)||1,.7,1.65)
    sx=size*1.117; sy=size*1.367; k=.335/Math.max(h,.62*w)
    plane.style.transform=`matrix3d(${a},${c},0,${-k*c},${b},${d},0,${-k*d},0,0,1,0,0,0,0,1)`
    plane.style.setProperty('--w',size+'px')
    plane.style.setProperty('--h',size*1.25+'px')
    const blur=clamp(Number(p.defocus)||0,0,3)*size
    lens.style.setProperty('--b',blur*.009+'px')
    edge.style.setProperty('--b',blur*.018+'px')
    for(const item of tiles.values())item.remove()
    tiles.clear()
    position(u,v)
  })
  function seek(t){
    const r=t*t*(3-2*t)
    position(-.065+2.35*r-.24*Math.sin(r*Math.PI),.09-1.6*r)
  }
  function glide(dx,dy,ms){
    const x=u,y=v
    api.tween(ms,t=>{
      const r=1-(1-t)**3
      position(x+dx*r,y+dy*r)
    })
  }
  function pick(i,j){
    if(!files.length)return
    const event=new CustomEvent('tablepick',{bubbles:true,composed:true,cancelable:true,detail:{index:at(i,j)}})
    if(root.dispatchEvent(event))glide(i-u,j-v,530)
  }
  api.on(stage,'pointerdown',e=>{
    if(e.button!==0||grab)return
    api.stop()
    const box=stage.getBoundingClientRect()
    const ox=box.left+box.width/2,oy=box.top+box.height/2
    const [x,y]=toTable(e.clientX-ox,e.clientY-oy)
    grab={id:e.pointerId,x:u+x,y:v+y,ox,oy,time:e.timeStamp,vx:0,vy:0,px:e.clientX,py:e.clientY,moved:false}
    stage.setPointerCapture(e.pointerId)
  })
  api.on(stage,'pointermove',e=>{
    if(!grab||e.pointerId!==grab.id)return
    if(!grab.moved&&Math.hypot(e.clientX-grab.px,e.clientY-grab.py)<4)return
    grab.moved=true
    const [x,y]=toTable(e.clientX-grab.ox,clamp(e.clientY-grab.oy,-h,h))
    const dt=Math.max(5,e.timeStamp-grab.time)
    grab.vx=.32*grab.vx+.68*(grab.x-x-u)/dt
    grab.vy=.32*grab.vy+.68*(grab.y-y-v)/dt
    grab.time=e.timeStamp
    position(grab.x-x,grab.y-y)
  })
  function drop(e){
    if(!grab||e.pointerId!==grab.id)return
    const last=grab
    grab=null
    if(e.type==='pointerup'&&!last.moved){
      const i=Math.round(last.x),j=Math.round(last.y)
      if(Math.abs(last.x-i)<.5/1.117&&Math.abs(last.y-j)<.625/1.367)pick(i,j)
      return
    }
    if(e.type==='pointerup'&&e.timeStamp-last.time<90&&!api.reduced)
      glide(clamp(165*last.vx,-2,2),clamp(165*last.vy,-2,2),620)
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(stage,name,drop)
  api.on(stage,'keydown',e=>{
    if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(Math.round(u),Math.round(v));return}
    const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
    if(!dir)return
    e.preventDefault()
    glide(dir[0],dir[1],470)
  })
  seek(0)
  return {seek,play(){api.tween(p.duration,seek)}}
}
