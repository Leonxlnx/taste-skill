export const meta = {
  id:'paper-updraft',title:'Paper updraft',kind:'component',
  tags:['posters','headline','collision','parallax'],
  use:'Frame two short pieces of type with a gust of loose work from a print archive.',
  interaction:'Pull and flick the sheets to send a gust through them. Press Space or Enter to launch another flight.',
  ratio:1.65,
  defaults:{
    left:'On the\nloose', right:'Out of\nprint',
    paper:'#f5f5f7',ink:'#030303',accent:'#3b9ab2',font:'DM Sans, Arial, sans-serif',
    images:['@prints/0','@prints/1','@prints/2','@prints/3','@prints/4','@prints/5','@prints/6','@prints/7','@prints/8','@prints/9','@prints/10','@prints/11'],
    duration:3450
  }
}

export function mount(root,p,api){
  api.css(`
    .air{position:absolute;inset:0;background:var(--paper);overflow:hidden;isolation:isolate;touch-action:none;user-select:none;cursor:grab}
    .air:active{cursor:grabbing}
    .air:focus-visible{outline:2px solid var(--accent);outline-offset:-3px}
    .flight,.copy{pointer-events:none;position:absolute;inset:0}
    .sheet{position:absolute;left:0;top:0;transform-origin:center}
    .sheet img{display:block;position:absolute;inset:0;height:100%;width:100%;object-fit:cover}
    .split{position:absolute;top:14%;white-space:pre;width:max-content;line-height:.88;letter-spacing:-.071em;font-family:var(--font);font-weight:550}
    .first{left:3.35%;transform-origin:top left}
    .last{right:4.65%;text-align:right;transform-origin:top right}
    .copy{mix-blend-mode:difference;color:var(--ink)}
    @container (aspect-ratio < 1 / 1){
      .first{top:12%;left:5%}
      .last{top:auto;bottom:15%;right:5.7%;transform-origin:bottom right}
    }
  `)
  const stage=api.el('div',{class:'air',tabindex:'0',role:'group','aria-label':'Loose prints. Flick to move the sheets or press Space to play.'},root)
  const air=api.el('div',{class:'flight','aria-hidden':'true'},stage)
  const copy=api.el('div',{class:'copy'},stage)
  const left=api.el('div',{class:'split first'},copy,p.left)
  const right=api.el('div',{class:'split last'},copy,p.right)
  // Difference inks need a bright source on light stocks and a dark ink copy.
  const rgb=color=>{
    if(!/^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(color))return
    const raw=color.length===4?color.slice(1).split('').map(v=>v+v).join(''):color.slice(1)
    return raw.match(/../g).map(v=>parseInt(v,16))
  }
  const stock=rgb(p.paper),pigment=rgb(p.ink)
  if(stock&&pigment){
    const mix=stock.map((v,i)=>v>=pigment[i]?v-pigment[i]:Math.min(255,v+pigment[i]))
    if(Math.max(...mix)>90)copy.style.color='rgb('+mix.join(',')+')'
    else copy.style.mixBlendMode='normal'
  }else copy.style.mixBlendMode='normal'
  const files=(p.images||[]).filter(Boolean)
  // Cover, start, width, Euler angles, trailing edge, landing point, turn, crosswind.
  const map=[
    [2,1.3,30,12,108,-20,17,.75,44,74,-195,-16],
    [5,26.8,14,7.4,-142,13,31,0,13,63,157,7],
    [8,51,8,10,185,28,-6,.62,81,49,-150,-7],
    [7,71,0,8.5,23,11,-22,.95,39,28,192,-13],
    [1,97,18,11.5,-123,-14,22,.95,62,7,248,8],
    [11,41.5,29,9.5,-30,73,3,1.15,87,21,172,3],
    [3,64.5,34,8.8,-36,12,-16,.86,25,11,214,-12],
    [4,31,45,9.8,-82,8,-2,1.1,70,72,196,-4],
    [2,78.6,50,9.1,-90,57,-4,0,94,83,-143,10],
    [3,12.2,63,9.9,69,28,-8,.1,3,24,-190,-10],
    [1,31,82,8.7,42,37,8,0,11,90,-118,6],
    [11,47,77,9.8,-167,62,-8,1.05,29,56,-153,-6],
    [0,64,75,10,-45,-6,9,1,58,27,202,15],
    [4,84.6,77,9.8,-147,14,8,.06,72,92,198,6],
    [7,3,101,9,62,-9,8,.8,49,97,-148,-13],
    [6,56,104,10,16,24,-16,.7,97,54,-247,5]
  ]
  const papers=files.length?map.map(row=>{
    const face=api.el('div',{class:'sheet'},air)
    const photo=()=>api.el('img',{src:files[row[0]%files.length],alt:'',draggable:'false'},face)
    const ghosts=row[7]>.45?[photo(),photo()]:[]
    const main=photo()
    return {row,face,ghosts,main}
  }):[]
  let w=1,h=1,time=0,windX=0,windY=0,drag=null
  const clip=(v,r)=>Math.max(-r,Math.min(r,v))
  function draw(t,xWind=0,yWind=0){
    time=t;windX=xWind;windY=yWind
    papers.forEach(({row,face,ghosts,main},i)=>{
      const [,x0,y0,size,roll,pitch,yaw,smear,x1,y1,turn,arc]=row
      const r=t*t*(3-2*t)
      const step=r+.105*Math.sin(Math.PI*2*r+i*2.7)*Math.sin(Math.PI*r)
      const gust=Math.sin(Math.PI*step)
      const weight=.52+(i*7%11)/11
      const x=x0+(x1-x0)*step+arc*gust+xWind*weight
      const y=y0+(y1-y0)*step-gust*(11+(i*7%13))+yWind*weight
      const z=1+gust*(i%3===0?.34:-.12)
      const rotation=roll+turn*step+weight*(xWind*1.35-yWind*.36)
      const width=size*Math.min(Math.max(w,h*.61),h*2.15)/100
      const bend=pitch+gust*(i%2===0?104:-69)+yWind*weight
      const flip=yaw+gust*arc*3.2+xWind*.55
      const streak=smear*(.81+.19*Math.cos(step*Math.PI*4)+gust*.32)+Math.min(.4,Math.hypot(xWind,yWind)*.016)
      face.style.width=width+'px'
      face.style.height=width*1.25+'px'
      face.style.transform=`translate(${w*x*.01-width*.5}px,${h*y*.01-width*.625}px) perspective(${width*4.2}px) scale(${z}) rotateZ(${rotation}deg) rotateY(${flip}deg) rotateX(${bend}deg)`
      const softness=Math.max(0,Math.abs(Math.sin(bend*Math.PI/180))-.56)
      main.style.filter='blur('+(softness*.020*width)+ 'px)'
      if(!ghosts.length)return
      main.style.maskImage=`linear-gradient(to bottom,#000 ${100-26*streak}%,transparent 103%)`
      for(let j=0;j<2;j++){
        const tail=ghosts[j].style
        tail.opacity=String(Math.min(.67,.52*streak))
        tail.transform=`translate(${(j?1:-1)*1.6*streak}%,${streak*(j?3:6)}%) scaleY(${1+streak*(j?.045:.075)})`
        tail.filter=`blur(${width*streak*(j?.009:.016)}px) saturate(1.7) hue-rotate(${j?32:-41}deg)`
        tail.maskImage='linear-gradient(to bottom,transparent 28%,#000 85%,transparent 100%)'
      }
    })
  }
  api.resize((width,height)=>{
    w=Math.max(1,width);h=Math.max(1,height)
    for(const word of [left,right]){
      word.style.fontSize=Math.min(w*(w<h?.122:.076),h*.155)+'px'
      const fit=Math.min(1,w*(w<h?.84:.417)/Math.max(1,word.offsetWidth),h*.39/Math.max(1,word.offsetHeight))
      word.style.transform='scale('+fit+')'
    }
    draw(time,windX,windY)
  })
  const seek=t=>draw(t)
  function play(){
    const reverse=time>.5
    api.tween(p.duration,t=>seek(reverse?1-t:t))
  }
  api.on(stage,'pointerdown',e=>{
    if(e.button!==0||drag)return
    api.stop()
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,dx:windX,dy:windY}
    stage.setPointerCapture(e.pointerId)
  })
  api.on(stage,'pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return
    draw(time,clip(drag.dx+(e.clientX-drag.x)*65/w,30),clip(drag.dy+(e.clientY-drag.y)*54/h,27))
  })
  function release(e){
    if(!drag||drag.id!==e.pointerId)return
    const click=Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<4&&e.type==='pointerup'
    drag=null
    if(click){play();return}
    const x=windX,y=windY
    api.tween(990,t=>{
      const r=(1-t)**2*Math.cos(t*6.6)
      draw(time,x*r,y*r)
    })
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(stage,name,release)
  api.on(stage,'keydown',e=>{
    if(e.key===' '||e.key==='Enter'){e.preventDefault();play()}
  })
  seek(0)
  return {seek,play}
}
