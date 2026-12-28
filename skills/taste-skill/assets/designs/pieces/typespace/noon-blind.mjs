export const meta={
  id:'noon-blind',title:'Noon blind',kind:'text',
  tags:['window','venetian blind','slats','daylight'],
  use:'Turn a painted title into a working blind with a glimpse of a garden between the slats.',
  interaction:'Pull the cord down or up. Tap the lettering or use Enter to change the light. The up and down arrows adjust the opening.',
  ratio:1.75,defaults:{text:'Noon',paper:'#f4f1d7',ink:'#19372e',accent:'#bf4a27',font:'Fraunces, Georgia, serif',images:['@garden/7'],duration:2770}
}

export function mount(root,p,api){
  const copy=String(p.text||'Noon').trim()||'Noon'
  api.css('button{display:block;position:relative;width:100%;height:100%;border:0;background:var(--ink);padding:0;cursor:pointer;outline-offset:-4px!important}button:focus-visible{outline-color:var(--accent)}img,canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none}span{position:absolute;right:0;top:0;width:max(11%,38px);height:100%;cursor:ns-resize;touch-action:pan-x}')
  const stage=api.el('button',{type:'button','aria-label':'Tilt the '+copy+' blind'},root)
  if(p.images?.length)api.el('img',{src:p.images[0],alt:'',draggable:false},stage)
  const canvas=api.el('canvas',{'aria-hidden':'true'},stage),g=canvas.getContext('2d')
  const grip=api.el('span',{'aria-hidden':'true'},stage)
  const stencil=api.el('canvas'),s=stencil.getContext('2d')
  let w,h,rows,pitch,measured,opening=.237,delay=.0,held=null,moved=false
  function preload(W,H){
    measured=[W,H];if(!W||!H)return
    const px=Math.min(2,1620/W,1200/H)
    w=stencil.width=canvas.width=Math.max(2,Math.round(px*W))
    h=stencil.height=canvas.height=Math.max(2,Math.round(px*H))
    rows=Math.min(25,Math.max(7,Math.round(16*h/w)+1))
    pitch=h/rows
    s.font='600 170px '+p.font
    const box=s.measureText(copy),span=Math.max(1,box.actualBoundingBoxLeft+box.actualBoundingBoxRight)
    const high=Math.max(1,box.actualBoundingBoxAscent+box.actualBoundingBoxDescent)
    const sx=Math.min(w*.769/span,h*.547/high),sy=Math.min(h*.515/high,sx*1.117)
    s.fillStyle=p.paper;s.fillRect(0,0,w,h)
    s.translate(w*.489,h*.504);s.scale(sx,sy);s.fillStyle=p.ink
    s.fillText(copy,box.actualBoundingBoxLeft-span*.5,box.actualBoundingBoxAscent-high*.5)
    shade(opening,delay)
  }
  function line(x,y,x1,y1,size,color){
    g.beginPath();g.moveTo(x,y);g.lineTo(x1,y1);g.strokeStyle=color;g.lineWidth=size;g.stroke()
  }
  function shade(value,wave=0){
    opening=Math.max(0,Math.min(1,value));delay=wave
    if(!w||!h)return
    g.clearRect(0,0,w,h)
    g.fillStyle='rgba(8,34,21,.19)';g.fillRect(0,0,w,h)
    stage.setAttribute('aria-pressed',String(opening>.55))
    const thread=Math.max(1,pitch*.023)
    for(const x of [w*.067,w*.913])line(x,0,x,h,thread*1.32,p.paper)
    for(let i=0;i<rows;i++){
      const local=Math.max(0,Math.min(1,opening+wave*(i/(rows-1)-.5)))
      const angle=.13+local*1.168
      const high=pitch*Math.cos(angle), y=(i+.5)*pitch-high*.5
      const edge=Math.min(high*.164,Math.max(.7,pitch*.022))
      g.drawImage(stencil,0,i*pitch,w,pitch,0,y,w,high)
      const gradient=g.createLinearGradient(0,y,0,y+high)
      gradient.addColorStop(0,'rgba(39,44,31,.32)')
      gradient.addColorStop(.097,'rgba(60,73,53,.13)')
      gradient.addColorStop(.43,'rgba(48,65,41,.018)')
      gradient.addColorStop(.89,'rgba(254,255,225,.067)')
      gradient.addColorStop(1,'rgba(255,255,255,.32)')
      g.fillStyle=gradient;g.fillRect(0,y,w,high)
      g.fillStyle='rgba(31,40,28,.58)';g.fillRect(0,y+high-edge,w,edge)
      for(const x of [w*.067,w*.913]){
        const middle=y+high*.5
        g.beginPath();g.ellipse(x,middle,thread*1.85,thread*.92,0,0,Math.PI*2);g.fillStyle='rgba(27,37,29,.68)';g.fill()
        line(x,middle,x,y+high,thread*1.18,p.paper)
        line(x+thread*.75,middle,x+thread*.75,y+high,thread*.53,'rgba(27,51,30,.41)')
      }
    }
    const width=Math.min(pitch*.441,w*.038), x=w*.952, y=h*(.372+opening*.398)
    line(x+thread*1.19,0,x+thread*1.19,y,thread*2.7,'rgba(0,0,0,.2)')
    line(x,0,x,y,thread*2.09,p.accent)
    g.save();g.translate(x,y);g.rotate(-delay*.25)
    g.beginPath();g.moveTo(-width*.34,0);g.quadraticCurveTo(0,-width*.336,width*.34,0)
    g.lineTo(width*.486,width*1.532);g.quadraticCurveTo(0,width*1.693,-width*.486,width*1.532);g.closePath()
    g.fillStyle=p.accent;g.fill()
    g.clip()
    const finish=g.createLinearGradient(-width*.5,0,width*.5,0)
    finish.addColorStop(0,'rgba(28,21,17,.4)');finish.addColorStop(.26,'rgba(255,255,255,.38)')
    finish.addColorStop(.65,'transparent');finish.addColorStop(1,'rgba(54,22,18,.48)')
    g.fillStyle=finish;g.fillRect(-width,-width,width*2,width*3)
    g.restore()
  }
  const seek=t=>shade(.237+.713*Math.sin(t*Math.PI)**2,-.37*Math.sin(t*2*Math.PI))
  function play(){api.tween(p.duration,seek)}
  api.on(stage,'pointerdown',()=>{moved=false})
  api.on(grip,'pointerdown',e=>{if(e.button)return;api.stop();held={y:e.clientY,opening};grip.setPointerCapture(e.pointerId)})
  api.on(grip,'pointermove',e=>{
    if(!held||!grip.hasPointerCapture(e.pointerId))return
    const d=e.clientY-held.y
    if(Math.abs(d)>3)moved=true
    if(moved)shade(held.opening+d/(.398*Math.max(1,measured[1])))
  })
  api.on(grip,'lostpointercapture',()=>{held=null})
  api.on(stage,'click',e=>{
    if(e.detail&&moved)return
    const from=opening,to=opening>.55?.116:.832
    api.tween(p.duration*.396,t=>shade(from+(to-from)*(.5-.5*Math.cos(t*Math.PI)),(from-to)*.384*Math.sin(t*Math.PI)))
  })
  api.on(stage,'keydown',e=>{if(['ArrowDown','ArrowUp'].includes(e.key)){api.stop();e.preventDefault();shade(opening+(e.key==='ArrowDown'?.083:-.083))}})
  api.resize(preload)
  root.ownerDocument.fonts?.load('600 170px '+p.font,copy).then(()=>{if(!api.signal.aborted)preload(...measured)}).catch(()=>{})
  return {seek,play}
}
