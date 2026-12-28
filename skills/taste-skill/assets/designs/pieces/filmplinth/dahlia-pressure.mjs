export const meta={
  id:'dahlia-pressure',title:'Dahlia pressure',kind:'component',ratio:1.24,
  tags:['botanical','photographic collage','folding','macro'],
  use:'Grow a sculptural flower from a close photograph of petals, with five independent rings of folded colour.',
  interaction:'Brush or press the petals to part them. Tap or use Enter to open and close the bloom. The arrows move the point of pressure. Release to let the petals rebound.',
  defaults:{paper:'#a8c0c6',ink:'#260c19',accent:'#e93b35',images:['@garden/0','@garden/3'],duration:2750}
}
export function mount(root,p,api){
  api.css('canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:pinch-zoom;outline-offset:-4px;cursor:crosshair}')
  const view=api.el('canvas',{role:'group',tabindex:'0','aria-label':'Dahlia study. '+meta.interaction},root)
  const c=view.getContext('2d')
  const sources=p.images.slice(0,2).map(()=>api.el('img',{alt:''}))
  const clamp=(n,m=0,M=1)=>Math.min(M,Math.max(m,n))
  const tau=Math.PI*2
  const leaves=[]
  for(const [tier,count] of [15,14,13,11,9].entries()){
    for(let i=0;i<count;i++){
      const phase=tier*3.71+i*4.097
      leaves.push({tier,a:tau*i/count+tier*.723+Math.sin(phase)*.034,phase,
        len:[1,.8,.608,.44,.28][tier]*(.94+.086*Math.cos(phase*1.6)),
        girth:[.315,.266,.214,.175,.125][tier]*(1+.079*Math.cos(phase)),
        crop:.15+.049*Math.sin(i*21.878+tier)})
    }
  }
  let W=1,H=1,R=1,open=.94,px=.56,py=-.31,force=0,drag,held=false
  function draw(){
    c.fillStyle=p.paper;c.fillRect(0,0,W,H)
    c.save();c.translate(W*.483,H*.524)
    const soft=c.createRadialGradient(.086*R,.116*R,R*.12,0,.117*R,R*1.08)
    soft.addColorStop(0,'#1c102385');soft.addColorStop(.63,'#32132935');soft.addColorStop(1,'#23172700')
    c.fillStyle=soft;c.fillRect(-W,-H,2*W,2*H)
    c.scale(R,R*.925)
    for(const leaf of leaves){
      const {tier,phase}=leaf
      const a=leaf.a+(1-open)*(.22+.092*tier)
      const reach=leaf.len*(.525+.475*open)
      const nx=Math.sin(a),ny=-Math.cos(a)
      const q=px*nx+py*ny,side=ny*px-nx*py
      const response=force*Math.exp(-((q-reach*.73)**2/.14+side**2/.071))
      const yaw=a+response*side*1.68
      const length=reach*(1-.46*response)+.04*tier*(1-open)
      const width=leaf.girth*(.82+.18*open)*(1-.2*response)
      const bend=.26+.3*Math.sin(phase)+response*.6
      c.save();c.rotate(yaw)
      c.scale(width,length)
      // A folded blade, with its outer lip and central trough lit separately.
      c.beginPath()
      c.moveTo(-.07,0)
      c.bezierCurveTo(-.61,-.35,-1.11,-.88,bend-.26,-.925)
      c.quadraticCurveTo(bend-.09,-.949,bend,-1)
      c.bezierCurveTo(bend+.12,-.923,.85,-.816,.67,-.51)
      c.quadraticCurveTo(.52,-.274,.07,0);c.closePath()
      c.fillStyle=p.ink;c.fill()
      c.save();c.clip()
      c.fillStyle=p.accent;c.fillRect(-1,-1,2.4,1)
      const img=sources[(tier===0||tier===3)&&sources.length>1?1:0]
      if(img?.naturalWidth){
        const w=img.naturalWidth,h=img.naturalHeight
        c.globalAlpha=tier===0?.81:.83
        const base=leaf.crop+(tier===0||tier===3?.17:.05)
        c.drawImage(img,w*base,h*(.12+.05*Math.sin(phase)),w*.22,h*.51,-.99,-1,2.2,1.12)
        c.globalAlpha=1
      }
      const lacquer=c.createLinearGradient(-.64,-.52,.68,-.58)
      lacquer.addColorStop(0,'#fae0dc70');lacquer.addColorStop(.18,'#31001611')
      lacquer.addColorStop(.45,'#23051a92');lacquer.addColorStop(.68,'#360d150e')
      lacquer.addColorStop(.87,'#fff8e83b');lacquer.addColorStop(1,'#5d0c269f')
      c.fillStyle=lacquer;c.fillRect(-1,-1,2.4,1)
      const shade=c.createLinearGradient(0,-1,0,0)
      shade.addColorStop(0,'#ffd3c52f');shade.addColorStop(.225,'#e02c2400')
      shade.addColorStop(.74,'#2b0318bc');shade.addColorStop(1,p.ink)
      c.fillStyle=shade;c.fillRect(-1,-1,2.4,1)
      c.beginPath();c.moveTo(.11,-.09)
      c.bezierCurveTo(.55,-.58,.53,-.849,bend,-1)
      c.bezierCurveTo(.47,-.748,.28,-.48,.11,-.09)
      c.fillStyle='#ffcdc01f';c.fill()
      c.beginPath();c.moveTo(-.09,-.15)
      c.bezierCurveTo(-.59,-.41,-.81,-.83,bend,-1)
      c.bezierCurveTo(-.63,-.795,-.34,-.6,-.09,-.15)
      c.fillStyle='#22001c42';c.fill()
      c.restore()
      c.restore()
    }
    const center=c.createRadialGradient(-.018,-.015,.009,0,0,.128)
    center.addColorStop(0,'#1a0615');center.addColorStop(.66,p.ink);center.addColorStop(1,'#38071700')
    c.fillStyle=center;c.fillRect(-.14,-.14,.28,.28)
    for(let i=64;i>=0;i--){
      const r=.103*Math.sqrt(i/64),a=i*2.39996
      c.save();c.rotate(a)
      c.beginPath();c.ellipse(0,-r,.007,.018,.38,0,tau)
      c.fillStyle=i%4?p.accent:'#ffb38d';c.globalAlpha=.22+.65*r/.103;c.fill()
      c.restore()
    }
    c.restore()
  }
  function position(e){
    const b=view.getBoundingClientRect()
    px=((e.clientX-b.left)/b.width-.483)*W/R
    py=((e.clientY-b.top)/b.height-.524)*H/(R*.925)
  }
  function recover(target=open){
    const h=force,o=open
    api.tween(.39*p.duration,t=>{
      force=t===1?0:h*Math.exp(-5*t)*Math.cos(8.7*t)
      open=o+(target-o)*t*t*(3-2*t);draw()
    })
  }
  sources.forEach((img,i)=>{api.on(img,'load',draw);if(p.images[i])img.src=p.images[i]})
  api.resize((w,h)=>{
    const d=Math.min(1.7,1470/Math.max(1,w,h))
    W=view.width=Math.max(1,Math.round(w*d));H=view.height=Math.max(1,Math.round(h*d))
    R=Math.min(W*.536,H*.717);draw()
  })
  api.on(view,'pointerdown',e=>{
    if(e.button||drag)return
    api.stop();drag={id:e.pointerId,x:e.clientX,y:e.clientY}
    view.setPointerCapture(e.pointerId);position(e);force=.98;draw()
  })
  api.on(view,'pointermove',e=>{
    if((!drag&&(e.pointerType!=='mouse'||api.reduced))||(drag&&drag.id!==e.pointerId))return
    if(drag&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>4)drag.moved=true
    api.stop();position(e);force=drag?.98:.45;draw()
  })
  api.on(view,'pointerleave',()=>{if(!drag&&force)recover()})
  function release(e){
    if(drag?.id!==e.pointerId)return
    recover((!drag.moved&&e.type==='pointerup')?(open>.49?.08:1):open)
    drag=null
  }
  api.on(view,'pointerup',release);api.on(view,'lostpointercapture',release)
  api.on(view,'keydown',e=>{
    if(e.key==='Enter'||e.key===' '){if(!e.repeat)recover(open>.49?.08:1)}
    else if(/^Arrow/.test(e.key)){
      held=true;api.stop()
      px=clamp(px+.13*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),-.94,.94)
      py=clamp(py+.13*((e.key==='ArrowDown')-(e.key==='ArrowUp')),-.94,.94)
      force=1;draw()
    }else return
    e.preventDefault()
  })
  function lift(){if(held){held=false;recover()}}
  api.on(view,'keyup',lift);api.on(view,'blur',lift)
  function seek(t){
    const u=t*t*(3-2*t)
    px=.6*Math.sin(tau*u);py=-.48*Math.cos(tau*u)
    force=.82*Math.sin(Math.PI*u);open=.94-.68*Math.sin(Math.PI*t)**2+.06*u
    draw()
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
