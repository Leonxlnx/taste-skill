export const meta={
  id:'relay-bend',title:'Relay bend',kind:'component',ratio:1.55,
  tags:['sports','ribbon','motion','photography'],
  use:'Run an action sequence through a ribbon whose ends twist out of the picture plane.',
  interaction:'Pull the ribbon sideways or drag it vertically with a mouse. Tap an end or press an arrow key to change frames.',
  defaults:{paper:'#243aab',ink:'#080b18',accent:'#f2f4ff',images:['@motion/0','@motion/7','@motion/1','@motion/2','@motion/5','@motion/4','@motion/9'],duration:1480}
}
export function mount(root,p,api){
  const files=p.images.filter(Boolean),n=files.length,mod=i=>(i%n+n)%n
  api.css(`
    .relay{position:absolute;inset:0;width:100%;height:100%;cursor:grab;user-select:none;touch-action:pan-y pinch-zoom;
      background:linear-gradient(119deg,color-mix(in srgb,var(--paper),var(--accent) 10%),transparent 62%,color-mix(in srgb,var(--paper),var(--ink) 14%))}
    .relay:focus-visible{outline:2px solid var(--accent);outline-offset:-6px}
    .relay:active{cursor:grabbing}
  `)
  const screen=api.el('canvas',{class:'relay',tabindex:'0',role:'slider','aria-label':'Action sequence',
    'aria-orientation':'vertical','aria-valuemin':1,'aria-valuemax':Math.max(n,1),'aria-valuenow':1},root)
  const c=screen.getContext('2d')
  let w=1,h=1,pos=0,flex=0,grip=null,chosen=0
  const frames=files.map(src=>{
    const pic=api.el('img')
    api.on(pic,'load',()=>render(pos,flex))
    pic.src=src
    return pic
  })
  // Project a single ruled surface. Edge velocity, width and exposure share the same twist angle.
  function render(q,bend=0){
    pos=q;flex=bend
    c.clearRect(0,0,w,h)
    if(!n)return
    const width=Math.min(.91*w,1.14*h),height=.575*h
    const aspect=width/height
    const wave=2*Math.PI*q
    const turn=Math.sin(wave)*.048
    const profiles=[]
    for(let i=0;i<=h;i+=2){
      const z=i/h-.5
      const angle=Math.tanh((z+turn)*5.25)
      const flare=Math.max(0,Math.abs(angle)-.55)/.45
      const centre=w*.5-angle*flare*w*.233+Math.sin(z*5.8)*.026*w+bend*w*.077*Math.cos(z*5.7)
      const span=width*(1-.64*flare*flare+.033*Math.cos(z*10+wave))
      const uv=z/.575+.31*Math.sign(z)*flare*flare+q+.5
      const brightness=Math.max(0,flare*.66+.1*Math.sin(z*9+.82+turn*7))
      profiles.push({y:i,left:centre-span/2,span,uv,brightness})
    }
    function outline(dx,dy){
      c.beginPath()
      for(const row of profiles)c.lineTo(row.left+dx,row.y+dy)
      for(let j=profiles.length-1;j>=0;j--){
        const row=profiles[j]
        c.lineTo(row.left+row.span+dx,row.y+dy)
      }
      c.closePath()
    }
    c.save()
    c.filter=`blur(${Math.max(1,Math.round(h*.025))}px)`
    c.fillStyle='rgba(6,7,24,.29)'
    outline(w*.031,h*.05);c.fill();c.restore()
    outline(0,0);c.fillStyle=p.ink;c.fill()
    for(let i=0;i<profiles.length;i++){
      const row=profiles[i],img=frames[mod(Math.floor(row.uv))]
      if(!img.naturalWidth)continue
      const sw=Math.min(img.naturalWidth,img.naturalHeight*aspect)
      const sh=Math.min(img.naturalHeight,img.naturalWidth/aspect)
      const u=row.uv-Math.floor(row.uv)
      const scale=profiles[i+1]?profiles[i+1].uv-row.uv:2/height
      const px=(img.naturalWidth-sw)*.5,py=(img.naturalHeight-sh)*.5
      const sy=py+u*sh
      c.drawImage(img,px,sy,sw,Math.max(.5,Math.min(sh*scale+.32,img.naturalHeight-sy)),row.left,row.y,row.span,2.12)
      c.globalAlpha=row.brightness
      c.fillStyle=p.ink;c.fillRect(row.left,row.y,row.span,2.12)
      c.globalAlpha=1
      if(n>1&&1-u<Math.max(scale,.004)){
        c.fillStyle=p.paper;c.fillRect(row.left-.3,row.y,row.span+.6,Math.max(1,h*.004))
      }
    }
    outline(0,0);c.globalAlpha=.48;c.lineWidth=.85;c.strokeStyle=p.accent;c.stroke();c.globalAlpha=1
  }
  api.resize((a,b)=>{
    const ratio=Math.min(1.5,1420/Math.max(a,1),1160/Math.max(b,1))
    w=screen.width=Math.max(2,Math.round(a*ratio))
    h=screen.height=Math.max(2,Math.round(b*ratio))
    render(pos,flex)
  })
  function commit(q){
    const index=mod(q)
    if(chosen===index)return
    chosen=index;screen.setAttribute('aria-valuenow',index+1)
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function run(to,ms){
    if(n<2)return
    const v=flex,from=pos
    api.tween(ms,t=>{
      const s=1-(1-t)**4*(1+4*t)
      render(from+(to-from)*s,v*Math.cos(4*Math.PI*t)*(1-t)**2+Math.sign(to-from)*Math.sin(3*Math.PI*t)*(1-t))
      if(t===1)commit(to)
    })
  }
  api.on(screen,'pointerdown',e=>{
    if(n<2||!e.isPrimary||e.button!==0)return
    api.stop()
    const r=screen.getBoundingClientRect()
    grip={id:e.pointerId,x:e.clientX,y:e.clientY,a:Math.max(1,r.width*.45),b:Math.max(1,r.height*.55),at:pos,
      end:e.clientY<r.top+r.height*.33?-1:1,mouse:e.pointerType==='mouse'}
    screen.setPointerCapture(e.pointerId)
  })
  const movement=(e,g)=>(g.x-e.clientX)/g.a+(g.mouse?(g.y-e.clientY)/g.b:0)
  api.on(screen,'pointermove',e=>{
    if(grip?.id!==e.pointerId||api.reduced)return
    const d=movement(e,grip)
    render(grip.at+d,-Math.tanh(d*2))
  })
  function end(e){
    if(grip?.id!==e.pointerId)return
    const g=grip;grip=null
    const d=movement(e,g)
    const goal=e.type!=='pointerup'?Math.round(pos):Math.abs(d)<.018?Math.round(g.at)+g.end:Math.round(g.at+d+.21*Math.sign(d))
    run(goal,p.duration*(Math.abs(d)<.018?.8:.53))
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(screen,name,end)
  api.on(screen,'keydown',e=>{
    const change={ArrowRight:1,ArrowDown:1,' ':1,Enter:1,ArrowLeft:-1,ArrowUp:-1,
      Home:-mod(Math.round(pos)),End:n-1-mod(Math.round(pos))}[e.key]
    if(typeof change!=='number'||n<2)return
    e.preventDefault();grip=null
    run(Math.round(pos)+change,p.duration*.7)
  })
  return {seek(t){grip=null;if(n>1){render(t*t*(3-2*t),Math.sin(3*Math.PI*t)*(1-t));if(t===0||t===1)commit(t)}},
    play(){grip=null;run(Math.round(pos)+1,p.duration)}}
}
