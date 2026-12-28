export const meta={
  id:'seed-compass',title:'Seed compass',kind:'component',ratio:1.42,
  tags:['botany','phyllotaxis','mathematics','engraving'],
  use:'Explore the packing of seeds placed at successive multiples of an angle. A contrasting spiral tracks every nth seed.',
  interaction:'Drag horizontally to turn the divergence angle. Use arrows for fine adjustments and Home or double-click to return to the golden angle.',
  defaults:{paper:'#ecc258',ink:'#371b1d',accent:'#fff7db',font:'Newsreader, Georgia, serif',seeds:987,stride:34,angle:137.507764,duration:3900}
}

export function mount(root,p,api){
  api.css('.head{position:absolute;inset:0;cursor:ew-resize;touch-action:pan-y;outline-offset:-4px;user-select:none}.head:focus-visible{outline:2px solid var(--ink)}.head canvas{position:absolute;inset:0;width:100%;height:100%}.angle{position:absolute;line-height:1;letter-spacing:-.065em;font-variant-numeric:tabular-nums;white-space:nowrap;pointer-events:none}')
  const golden=180*(3-Math.sqrt(5))
  const clamp=k=>Math.min(180,Math.max(1,k))
  const initial=clamp(Number(p.angle)||golden)
  const n=Math.max(24,Math.min(2400,Math.round(Number(p.seeds)||987)))
  const stride=Math.min(n,Math.max(2,Math.round(Number(p.stride)||34)))
  const head=api.el('div',{class:'head',role:'slider',tabindex:0,'aria-label':'Divergence angle','aria-valuemin':1,'aria-valuemax':180},root)
  const canvas=api.el('canvas',{'aria-hidden':true},head)
  const label=api.el('div',{class:'angle','aria-hidden':true},head)
  const ctx=canvas.getContext('2d')
  const seed=new Path2D('M0 -1.12C.19 -.96 .77 -.55 .74 .1C.71 .65 .32 1.01 -.05 1.06C-.58 .89 -.86 .37 -.74 -.19C-.66 -.58 -.35 -.82 0 -1.12Z')
  const line=new Path2D('M-.06 -.86Q-.5 -.14 -.14 .73M.26 -.38Q.43 .17 .19 .46')
  const channel=new Path2D('M-.37 -.37Q-.45 .06 -.29 .33')
  let angle=initial,w=0,h=0,cx=0,cy=0,px=1,r=0,read=''
  function paint(value){
    angle=clamp(value)
    const shown=angle.toFixed(3)
    if(read!==shown){
      read=shown
      label.textContent=shown+'°'
      head.setAttribute('aria-valuenow',shown)
      head.setAttribute('aria-valuetext',shown+' degrees, '+n+' seeds, highlight interval '+stride)
    }
    if(!w||!h||!ctx)return
    const unit=r/Math.sqrt(n)
    const rad=angle*Math.PI/180
    ctx.setTransform(px,0,0,px,0,0)
    ctx.clearRect(0,0,w,h)
    // Equal-area annuli, with each seed rotated relative to the preceding seed.
    for(let i=n-1;i>=0;i--){
      const dist=unit*Math.sqrt(i+.55)
      const phase=i*rad-Math.PI/2
      const x=cx+Math.cos(phase)*dist,y=cy+Math.sin(phase)*dist
      if(x<-2*unit||x>w+2*unit||y<-2*unit||y>h+2*unit)continue
      const size=px*unit*(.85+.11*Math.min(1,i/11))
      const dir=phase+Math.PI*.61+.1*Math.cos(i*2.7)
      const a=size*Math.cos(dir),b=size*Math.sin(dir)
      const marked=i%stride===0
      ctx.setTransform(a,b,-b,a,px*x,px*y)
      ctx.fillStyle=marked?p.accent:p.ink
      ctx.fill(seed)
      ctx.strokeStyle=marked?p.ink:p.paper
      ctx.lineWidth=.057
      ctx.stroke(seed)
      ctx.lineWidth=.06
      ctx.stroke(line)
      if(unit>6){
        ctx.lineWidth=.041
        ctx.stroke(channel)
      }
    }
    ctx.resetTransform()
  }
  api.resize((width,height)=>{
    w=width;h=height
    px=Math.min(2,Math.max(1,window.devicePixelRatio||1),2300/Math.max(1,w,h))
    canvas.width=Math.max(1,Math.round(px*w))
    canvas.height=Math.max(1,Math.round(px*h))
    const portrait=w/h<.95
    r=portrait?Math.min(.731*w,.54*h):Math.min(.58*w,.83*h,Math.hypot(.34*w,.47*h))
    cx=portrait?.58*w:w*.738
    cy=portrait?.29*h:h*.35
    const font=Math.min(w*(portrait?.116:.072),h*.139)
    label.style.left=(portrait?.065:.048)*w+'px'
    label.style.bottom=.041*h+'px'
    label.style.fontSize=font+'px'
    paint(angle)
  })
  let held=null,down=0,orig=0
  function move(to){
    const from=angle
    api.tween(820,t=>paint(from+(to-from)*(.5-.5*Math.cos(t*Math.PI))))
  }
  api.on(head,'pointerdown',e=>{
    if(e.button!==0||held!==null)return
    api.stop()
    held=e.pointerId
    head.setPointerCapture(held)
    down=e.clientX
    orig=angle
  })
  api.on(head,'lostpointercapture',()=>{held=null})
  api.on(head,'pointermove',e=>{
    if(held!==e.pointerId)return
    paint(orig+(e.clientX-down)*6/Math.max(1,w))
  })
  api.on(head,'dblclick',()=>move(golden))
  api.on(head,'keydown',e=>{
    const d=e.shiftKey?.1:.005
    const next={Home:golden,End:initial,ArrowRight:angle+d,ArrowLeft:angle-d,ArrowUp:angle+d,ArrowDown:angle-d}[e.key]
    if(next!==undefined){e.preventDefault();api.stop();paint(next)}
  })
  function seek(t){
    // A small angular change accumulates across the outer annuli.
    const blend=.5+.5*Math.cos(Math.PI*t)
    paint(initial+(initial>179?-1:1)*Math.min(.53,350/n)*blend)
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
