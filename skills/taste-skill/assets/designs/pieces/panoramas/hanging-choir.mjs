export const meta={
  id:'hanging-choir',title:'Hanging choir',kind:'component',ratio:1.76,
  tags:['installation','alpine','acoustics','perspective','suspension'],
  use:'Hang a single wide photograph across independently rotating acoustic panels in a skylit hall.',
  interaction:'Brush across the hanging panels to make them swing. Tap to send a new image through the hall, or use the arrow keys.',
  defaults:{paper:'#e8e8e3',ink:'#26313e',accent:'#8b98a4',images:['@alpine/0','@alpine/5','@alpine/2','@alpine/9','@alpine/8'],duration:1900}
}
export function mount(root,p,api){
  api.css('canvas{display:block;width:100%;height:100%;cursor:pointer;touch-action:pan-y;outline-offset:-5px}canvas:focus-visible{outline-color:var(--ink)}')
  const board=api.el('canvas',{role:'group',tabindex:'0','aria-label':'Suspended panorama. '+meta.interaction},root)
  const c=board.getContext('2d'),room=api.el('canvas'),g=room.getContext('2d')
  const n=Math.max(1,p.images.length),wrap=x=>((x%n)+n)%n,pics=p.images.map(()=>api.el('img',{alt:'',crossorigin:'anonymous'}))
  let W=1,H=1,N=11,pitch=1,d=1,now=0,selected=0,bells=[],down,freeze=null,playing=false
  const pi=Math.PI,smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
  function poly(ctx,points,color){
    ctx.beginPath();for(const [x,y] of points)ctx.lineTo(x,y)
    ctx.closePath();ctx.fillStyle=color;ctx.fill()
  }
  function grad(ctx,x,y,u,v,...colors){
    const val=ctx.createLinearGradient(x,y,u,v)
    colors.forEach((v,i)=>val.addColorStop(i/(colors.length-1),v));return val
  }
  function architecture(){
    room.width=board.width;room.height=board.height;g.scale(d,d)
    g.fillStyle=p.paper;g.fillRect(0,0,W,H)
    g.fillStyle=grad(g,0,0,W,H,'#16253358','#fff6','#fff0','#49576742');g.fillRect(0,0,W,H)
    const vx=W*.673,vy=H*.415
    for(let i=-13;i<=12;i++){
      const x=vx+i*H*.27
      poly(g,[[x,0],[x+H*.019,0],[vx,vy]],'#26384a32')
    }
    const ledge=H*.096
    g.fillStyle=p.paper;g.fillRect(0,ledge,W,H)
    g.fillStyle=grad(g,0,ledge,W,H*.096,'#1324313b','#ffffff20','#fff7','#222f3929')
    g.fillRect(0,ledge,W,H)
    g.fillStyle=grad(g,0,ledge,0,ledge+H*.15,'#2c36402a','#30314700');g.fillRect(0,ledge,W,H*.15)
    for(let i=-8;i<8;i++){
      const x=vx+i*.26*H
      g.fillStyle='#1925361a';g.fillRect(x,ledge,.0012*H,.715*H)
      g.fillStyle='#fff7';g.fillRect(x+.0013*H,ledge,.0012*H,.715*H)
    }
    g.fillStyle=grad(g,0,H*.808,0,H,'#293a472b','#f4f4ed54','#63758a18')
    g.fillRect(0,H*.808,W,H*.192)
    g.fillStyle='#222c352c';g.fillRect(0,H*.807,W,H*.0015)
    for(let i=-12;i<=12;i++){
      const x=vx+i*H*.27
      poly(g,[[x,H],[x+H*.0012,H],[vx+(x-vx)*.672,H*.808]],'#13253632')
    }
    g.save();g.translate(W*.5,H*.861);g.scale(W*.53,H*.118)
    const ground=g.createRadialGradient(0,0,.06,0,0,1)
    ground.addColorStop(0,'#2c3c4e46');ground.addColorStop(1,'#24344400')
    g.fillStyle=ground;g.fillRect(-1,-1,2,2);g.restore()
  }
  function paint(){
    c.setTransform(1,0,0,1,0,0);c.drawImage(room,0,0)
    c.scale(d,d)
    const focal=Math.max(W*.98,H*1.65),eye=.43*H,axis=.5*W
    const list=bells.map((b,j)=>{
      const u=(j+.5)/N,v=(u-.5)*2
      const t=Math.floor(now),q=smooth(((now-t)-.5*u)/.5)
      const theta=.15+.19*v+.074*Math.sin(7*u)+q*pi+b.angle
      const idx=wrap(t)
      const x=(j-(N-1)*.5)*pitch
      const z=H*(.086*Math.cos(4.7*v+.8)+.052*Math.sin(3*u))-.04*H*Math.sin(pi*q)
      const y=H*(.45-.038*Math.sin(u*6.28+.5)+.011*Math.cos(u*19))
      const height=H*(.708-.255*v*v+.047*Math.sin(10*u-.7))
      const dx=Math.cos(theta),dz=Math.sin(theta),half=pitch*.447,thick=pitch*.063
      const point=(a,b,h)=>{
        const k=focal/(focal-z+a*dz-b*dx)
        return [axis+(x+a*dx+b*dz)*k,eye+(y+h-eye)*k]
      }
      return {x,z,idx,j,height,theta,u,point,half,thick,q}
    }).sort((a,b)=>a.z-b.z)
    for(const {idx,j,height,theta,point,half:a,thick:b} of list){
      const bottom=height/2,peak=-bottom
      const L=point(-a,0,bottom),R=point(a,0,bottom)
      const cx=(L[0]+R[0])/2
      c.save();c.translate(cx,H*(.864+.021*Math.cos((j+.5)*5/N)))
      c.transform(1,-.08,.22,1,0,0);c.scale(Math.max(2,Math.abs(L[0]-R[0])*.91),H*.026)
      const shade=c.createRadialGradient(0,0,.04,0,0,1);shade.addColorStop(0,'#18263930');shade.addColorStop(1,'#1b262f00')
      c.fillStyle=shade;c.fillRect(-1,-1,2,2);c.restore()
      for(const f of [-.69,.69]){
        const [x,y]=point(a*f,0,peak)
        c.strokeStyle='#26334094';c.lineWidth=Math.max(.47,H*.001)
        c.beginPath();c.moveTo(x,y);c.lineTo(x,0);c.stroke()
        c.fillStyle=p.ink;c.fillRect(x-.014*a,y-.01*H,.028*a,.013*H)
      }
      const walls=[
        [[-a,b],[a,b],idx],[[a,b],[a,-b],null],
        [[a,-b],[-a,-b],wrap(idx+1)],[[-a,-b],[-a,b],null]
      ]
      for(const [left,right,key] of walls){
        const A=point(...left,peak),B=point(...right,peak),C=point(...right,bottom),D=point(...left,bottom)
        if(B[0]<=A[0])continue
        const rect=[A,B,C,D]
        poly(c,rect,key===null?p.accent:p.ink)
        if(key===null){
          poly(c,rect,grad(c,A[0],A[1],B[0],B[1],'#f4fcff4e','#18263647','#08152170'))
          for(let k=1;k<5;k++){
            const t=k/5
            c.strokeStyle='#222c3d44';c.lineWidth=.6
            c.beginPath();c.moveTo(A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t)
            c.lineTo(D[0]+(C[0]-D[0])*t,D[1]+(C[1]-D[1])*t);c.stroke()
          }
        }else{
          const pic=pics[key]?.naturalWidth?pics[key]:pics.find(im=>im.naturalWidth)
          if(pic){
            c.save();c.clip()
            const ratio=N*pitch/(.732*H),sw=Math.min(pic.naturalWidth,pic.naturalHeight*ratio)
            const sh=sw/ratio,hh=sh*height/(H*.78)
            const section=Math.max(D[1]-A[1],C[1]-B[1])
            c.transform(B[0]-A[0],B[1]-A[1],0,section,A[0],A[1])
            c.drawImage(pic,(pic.naturalWidth-sw)/2+j*sw/N,(pic.naturalHeight-hh)/2,sw/N,hh,0,0,1,1.005)
            c.restore()
          }
          poly(c,rect,grad(c,A[0],0,B[0],0,'#ffffff11','#ffffff00','#111b2b15'))
          c.save();c.globalAlpha=.72*(1-Math.abs(Math.cos(theta)));poly(c,rect,p.ink);c.restore()
        }
        c.strokeStyle='#f8fcff58';c.lineWidth=Math.max(.42,H*.001);c.beginPath();c.moveTo(...D);c.lineTo(...A);c.lineTo(...B);c.stroke()
      }
      poly(c,[point(-a,-b,bottom),point(a,-b,bottom),point(a,b,bottom),point(-a,b,bottom)],'#152333b0')
    }
  }
  function halt(){
    freeze?.();freeze=null;playing=false
    bells.forEach(b=>{b.angle=0;b.velocity=0})
  }
  function pluck(x,strength){
    if(playing||api.reduced)return
    const index=Math.max(0,Math.min(N-1,Math.floor((x-W*.5)/pitch+N/2)))
    const b=bells[index]
    b.velocity=Math.max(-8,Math.min(8,b.velocity+strength))
    if(!freeze)freeze=api.frame((_,dt)=>{
      const t=Math.min(dt*.001,.034)
      let active=false
      for(const b of bells){
        b.velocity+=(b.angle*-96-b.velocity*7.3)*t
        b.angle+=b.velocity*t
        if(Math.abs(b.velocity)+Math.abs(b.angle)>.009)active=true
      }
      if(!active)halt()
      paint()
    })
  }
  function show(v){
    now=v;paint()
    const index=wrap(Math.round(now))
    if(index!==selected){
      selected=index
      root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
    }
  }
  function run(from,to){
    halt();playing=true
    api.tween(p.duration,t=>{show(from+(to-from)*(.5*t+.5*smooth(t)));if(t===1)playing=false})
  }
  api.resize((w,h)=>{
    W=Math.max(w,1);H=Math.max(h,1)
    d=Math.min(1.7,1850/Math.max(W,H))
    board.width=Math.max(1,Math.round(W*d));board.height=Math.max(1,Math.round(H*d))
    N=W/H<.65?5:W/H<1.23?7:11
    pitch=W*.938/N
    bells=Array.from({length:N},()=>({angle:0,velocity:0}))
    architecture();paint()
  })
  let last=-1
  api.on(board,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    down={x:e.clientX,y:e.clientY,id:e.pointerId};board.setPointerCapture(e.pointerId)
  })
  api.on(board,'pointermove',e=>{
    const x=e.clientX-board.getBoundingClientRect().left
    if(Math.abs(last-x)>pitch*.43){
      pluck(x,last<x?4.8:-4.8);last=x
    }
  })
  api.on(board,'pointerup',e=>{
    if(e.pointerId!==down?.id)return
    if(Math.hypot(e.clientX-down.x,e.clientY-down.y)<7)run(now,Math.round(now)+1)
    down=null
  })
  api.on(board,'pointercancel',()=>{down=null})
  api.on(board,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight','Enter',' '].includes(e.key))return
    e.preventDefault();run(now,Math.round(now)+(e.key==='ArrowLeft'?-1:1))
  })
  pics.forEach((pic,k)=>{
    api.on(pic,'load',paint)
    api.on(pic,'error',()=>{if(pic.hasAttribute('crossorigin')){pic.removeAttribute('crossorigin');pic.src=p.images[k]}else paint()})
    pic.src=p.images[k]
  })
  return {seek(t){halt();show(.5*t+.5*smooth(t))},play(){run(0,1)},destroy:halt}
}
