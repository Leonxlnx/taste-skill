export const meta={
  id:'lacquer-garland',title:'Lacquer garland',kind:'component',ratio:1.75,
  tags:['woodcuts','jewellery','physics','image selector'],
  use:'Browse a series of prints as miniature paintings set into articulated gold mounts.',
  interaction:'Pull a pendant sideways or lift its string, then let go. Tap a miniature or use the arrow keys to bring it to the centre.',
  defaults:{paper:'#16292a',ink:'#d9af66',accent:'#c34531',
    images:['@woodcut/0','@woodcut/8','@woodcut/5','@woodcut/7','@woodcut/4'],duration:3340}
}

export function mount(root,p,api){
  api.css(`
    .silk{position:absolute;inset:0;width:100%;height:100%;cursor:grab;touch-action:pan-y;
      background:radial-gradient(ellipse at 42% 34%,#ffffff0d,transparent 58%,#0004)}
    .silk:active{cursor:grabbing}.silk:focus-visible{outline-offset:-5px}
  `)
  const canvas=api.el('canvas',{class:'silk',role:'group',tabindex:0,'aria-label':meta.interaction},root)
  const c=canvas.getContext('2d')
  const prints=p.images.map(src=>{
    const im=api.el('img',{alt:''})
    api.on(im,'load',()=>render());im.src=src;return im
  })
  const {min,max,abs,cos,sin,PI,exp,round}=Math
  const wrap=i=>(i%prints.length+prints.length)%prints.length
  let W=1,H=1,R=1,D=1,now=0,selected=0,lift=0,kick=0,pull=null,entry=[]
  function rim(r,fill,stroke,width=1){
    c.beginPath();c.arc(0,0,r,0,PI*2)
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
  }
  function gilt(r){
    const g=c.createLinearGradient(-r,-.91*r,.77*r,r)
    for(const [f,v] of [[0,'#614425'],[.16,p.ink],[.28,'#fff2c4'],[.4,p.ink],[.57,'#755431'],[.82,p.ink],[.93,'#fff4c9'],[1,'#755431']])g.addColorStop(f,v)
    return g
  }
  function bead(x,y,r,color){
    c.save();c.translate(x,y)
    rim(r,color)
    const b=c.createRadialGradient(-r*.34,-r*.51,0,0,0,r)
    b.addColorStop(0,'#fff9');b.addColorStop(.21,'#fff2');b.addColorStop(.51,'#0000');b.addColorStop(.94,'#12030391');b.addColorStop(1,'#fff4')
    rim(r,b);c.restore()
  }
  function charm(photo,x,y,r,sway){
    c.save()
    c.translate(x,y)
    c.rotate(sway)
    const g=gilt(r)
    rim(.125*r,null,g,.037*r)
    c.translate(0,r*1.17)
    c.shadowColor='#080c11a8';c.shadowOffsetX=R*.067;c.shadowOffsetY=R*.096;c.shadowBlur=R*.095
    rim(r,'#38241b')
    c.shadowColor='transparent'
    rim(r*.988,g)
    rim(.966*r,null,'#674828',r*.012)
    for(let i=0;i<60;i++){
      c.rotate(PI/30)
      c.fillStyle=i%2?'#fff5ba88':'#321d1033'
      c.fillRect(-.008*r,-.954*r,.016*r,.032*r)
    }
    rim(.91*r,'#3f2a22')
    rim(.892*r,p.ink)
    rim(.876*r,p.paper)
    c.save()
    c.clip()
    if(photo?.naturalWidth){
      const k=1.83*r/min(photo.naturalWidth,photo.naturalHeight)
      const w=photo.naturalWidth*k,h=photo.naturalHeight*k
      c.drawImage(photo,-w/2,-h/2,w,h)
    }
    const finish=c.createRadialGradient(-r*.18,-r*.24,r*.23,0,0,r*.88)
    finish.addColorStop(0,'#fff5d90f');finish.addColorStop(.86,'#fff3cd00');finish.addColorStop(.98,'#1b100d4d');finish.addColorStop(1,'#23170e80')
    rim(r,finish)
    c.rotate(-.43+sway*.5)
    c.beginPath();c.arc(0,0,r*.827,3.8,5.08)
    c.lineWidth=r*.024;c.strokeStyle='#fffffc56';c.stroke()
    c.restore()
    c.translate(0,r*1.06)
    c.rotate(sway*.9-kick*.08)
    rim(.079*r,null,g,.032*r)
    bead(0,.162*r,.072*r,p.accent)
    bead(0,.253*r,.035*r,p.ink)
    c.restore()
  }
  function at(x){
    const q=(x-W/2)/D
    return H*.575-1.17*R-H*.113*q*q+lift*H*exp(-q*q*.6)
  }
  function render(){
    c.clearRect(0,0,W,H)
    const step=max(3,R*.079)
    c.save()
    for(let x=-(now%1)*D-step*4;x<W+step*4;x+=step){
      const y=at(x)
      const tilt=Math.atan2(at(x+step)-y,step)
      c.save();c.translate(x,y);c.rotate(tilt)
      c.lineWidth=step*.167
      const flat=Math.floor((x+(now%1)*D)/step+.1)%2
      c.strokeStyle=flat?'#9c7042':p.ink
      c.beginPath();c.ellipse(0,0,step*.747,step*(flat?.192:.439),0,0,PI*2);c.stroke()
      c.beginPath();c.ellipse(0,0,step*.747,step*(flat?.192:.439),0,3.42,5.9);c.strokeStyle='#feedc0';c.lineWidth=step*.09;c.stroke()
      c.restore()
    }
    c.restore()
    entry=[]
    for(let i=Math.floor(now)-3;i<=Math.ceil(now)+3;i++){
      const delta=i-now,x=W*.5+D*delta
      if(abs(delta)>.91&&abs(x-W*.5)>W*.5+R*.8)continue
      const s=.45+.55*exp(-delta*delta*3.4)
      const y=at(x)
      const sway=kick*(.88+.11*cos(delta*3))-.064*delta
      for(const sign of [-1,1]){
        for(const [u,rad,col] of [[.186,.038,p.ink],[.261,.053,p.accent],[.336,.03,p.ink]]){
          const bx=x+u*R*sign
          bead(bx,at(bx),R*rad,col)
        }
      }
      entry.push({i,x,y,r:R*s,sway})
    }
    entry.sort((a,b)=>a.r-b.r)
    for(const a of entry)charm(prints[wrap(a.i)],a.x,a.y,a.r,a.sway)
  }
  function go(index){
    const from=now,up=lift,v=kick
    const n=wrap(index)
    if(selected!==n){
      selected=n
      root.dispatchEvent(new CustomEvent('select',{detail:{index:n},bubbles:true,composed:true}))
    }
    api.tween(920,t=>{
      const e=1-t,fall=exp(-5*t)*e
      now=index+(from-index)*fall*cos(6.4*t)
      lift=up*fall*cos(11*t)
      kick=v*fall*cos(8*t)+(index-from)*.42*sin(11*t)*exp(-2.7*t)*e
      render()
    })
  }
  function point(e){
    const b=canvas.getBoundingClientRect()
    return [(e.clientX-b.left)*W/b.width,(e.clientY-b.top)*H/b.height]
  }
  api.on(canvas,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop()
    const [x,y]=point(e)
    pull={x,y,n:now,lift}
    canvas.setPointerCapture(e.pointerId)
  })
  api.on(canvas,'pointermove',e=>{
    if(!pull||!e.isPrimary)return
    const [x,y]=point(e)
    now=pull.n+(pull.x-x)/D
    lift=min(.13,max(-.19,pull.lift+(y-pull.y)/H))
    kick=.24*Math.tanh(now-pull.n)
    render()
  })
  function end(e){
    if(!pull||!e.isPrimary)return
    let dest=round(now)
    const [x,y]=point(e)
    if(e.type==='pointerup'&&Math.hypot(x-pull.x,y-pull.y)<6){
      const item=entry.findLast(a=>Math.hypot(a.x-x,a.y+a.r*1.17-y)<a.r*1.19)
      dest=item&&item.i!==dest?item.i:dest+(x<W*.35?-1:1)
    }
    pull=null;go(dest)
  }
  api.on(canvas,'pointerup',end);api.on(canvas,'pointercancel',end)
  api.on(canvas,'keydown',e=>{
    if(!['ArrowLeft','ArrowUp','ArrowDown','ArrowRight'].includes(e.key))return
    e.preventDefault();go(round(now)+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1))
  })
  api.resize((w,h)=>{
    const k=min(2,1750/max(w,h,1))
    W=canvas.width=max(1,round(w*k));H=canvas.height=max(1,round(h*k))
    R=min(H*.286,W*.245);D=max(W*.334,1.58*R)
    render()
  })
  function seek(t){
    const u=min(1,t*1.43)
    now=2*u*u*(3-2*u)-.062*sin(t*PI*3)*sin(PI*t)
    lift=-.104*sin(PI*t)*sin(t*PI*2.7)
    kick=.28*sin(PI*t)*sin(t*PI*4.74)
    selected=wrap(round(now))
    render()
  }
  return {seek,play:()=>api.tween(p.duration,seek)}
}
