export const meta={
  id:'concertina-steel',title:'Concertina steel',kind:'component',ratio:1.88,
  tags:['bracelet','expansion','stainless steel','product'],
  use:'Expose the crossed members of a self-expanding watch bracelet and check the clearance between its folded sleeves.',
  interaction:'Pull along the links or use the arrow keys to spread the bracelet. Double-click to fold it.',
  defaults:{paper:'#e1e94b',ink:'#11161c',accent:'#bac4cc',duration:2450}
}
export function mount(root,p,api){
  api.css('canvas{width:100%;height:100%;display:block;cursor:ew-resize;touch-action:pan-y}canvas:focus-visible{outline-offset:-4px}')
  const stage=api.el('canvas',{role:'slider','aria-label':'Bracelet expansion','aria-valuemin':0,'aria-valuemax':100,tabindex:0},root)
  const c=stage.getContext('2d'),grain=api.el('canvas')
  grain.width=160;grain.height=512
  const brushing=grain.getContext('2d')
  for(let i=0;i<512;i++){
    brushing.fillStyle=i%4?'#ffffff':'#0a1a28'
    brushing.globalAlpha=.04+.2*Math.sin(i*i*7)**6
    brushing.fillRect(0,i,160,1)
  }
  let x=.16,W,H,q,tilt
  const {sin,cos,sqrt}=Math
  const clamp=t=>Math.max(0,Math.min(1,t))
  function chrome(a,b,d,e,colors){
    const g=c.createLinearGradient(a,b,d,e)
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
    return g
  }
  const dark=[p.ink,'#454e52','#101414','#7e8a8e','#04060a']
  const mirror=['#252b2e','#848b8c','#131920','#dfe7ea','#ffffff','#b0bec7','#252934','#0a0d11','#414a52','#e7eaec','#879297','#1a1d22']
  function rect(x,y,w,h,r,fill,line,width=.75){
    c.beginPath();c.roundRect(x,y,w,h,r)
    if(fill){c.fillStyle=fill;c.fill()}
    if(line){c.lineWidth=width;c.strokeStyle=line;c.stroke()}
  }
  function rivet(X,Y){
    c.beginPath();c.arc(X,Y,4.4,0,Math.PI*2)
    c.fillStyle=chrome(X-4,Y-4,X+3,Y+4,[p.ink,'#f1ffff','#77818a',p.ink]);c.fill()
    c.strokeStyle='#06090e';c.lineWidth=.9;c.stroke()
    c.beginPath();c.arc(X,Y,1.8,0,Math.PI*2);c.fillStyle=p.ink;c.fill()
  }
  function arm(x1,y1,x2,y2,front){
    const r=Math.hypot(x2-x1,y2-y1)
    c.save();c.translate(x1,y1);c.rotate(Math.atan2(y2-y1,x2-x1))
    rect(-7,-5,r+14,16,6,'#161a20')
    rect(-7,-8,r+14,15,7,chrome(0,-8,0,7,front?['#ecf1f1','#697984','#bcc4cd','#95a3ab','#424d57','#eff1f1']:dark),p.ink)
    rect(2,-4,r-4,7,3,chrome(0,-4,0,3,['#161d23','#515a5f','#c4cbd0']))
    c.restore()
  }
  function sleeve(i,z){
    const f=sin(i*.46+.33),s=.991+.016*f
    c.save();c.translate(z,Math.sin(.36*i)*1.5);c.scale(s,1)
    const wall=chrome(0,-133,2,132,dark)
    const bevel=chrome(-36,-9,34,4,mirror)
    rect(-35,-120,70,260,11,wall,p.ink,1.4)
    rect(-31,119,62,18,6,chrome(-30,112,30,112,mirror),p.ink)
    rect(-24,126,48,5,2.4,p.ink,'#c7c6b1')
    rect(-35,-136,70,266,10,bevel,p.ink,1.5)
    rect(-32,-135,64,261,8,chrome(0,-135,0,126,['#fcffff','#6b787b','#b0bfce',p.ink,'#e1e5e9','#181d20','#898f90','#f9ffff','#969fa2','#3f454a']),null)
    // Each cap is bent over a dark return. The reflected strip light
    // tracks the local camber, while the brushing stays fixed to the cap.
    for(const dir of [-1,1]){
      c.save();c.scale(1,dir)
      rect(-29,77,58,50,5,chrome(-27,83,29,81,mirror),'#171b21')
      rect(-23,84,46,38,3,chrome(-26,95-f*3,26,113+f*7,['#3d474e',p.accent,'#d7e2ea','#78858d','#dadfe0']),'#f4fcff',.7)
      c.drawImage(grain,-22,85,44,36)
      rect(-29,73,58,6,2,p.ink,'#f4fbfc',.75)
      rect(-30,62,60,11,1.4,chrome(-26,75,31,66,mirror),'#111316')
      c.restore()
    }
    rect(-32,-62,64,124,3,chrome(-31,0,32,0,mirror),p.ink,1.2)
    const strip=chrome(-42,-45-f*19,31,48+f*36,['#3a4850','#82929f',p.accent,'#f4f6fa','#bec8cf','#78868c'])
    rect(-26,-60,52,119,2,strip,'#f3f8fa',.75)
    c.drawImage(grain,-25.5,-59,51,117)
    rect(-31,-56,2,111,1,'#ffffffaa')
    rect(28,-56,2,111,1,'#0b111989')
    c.restore()
  }
  function paint(value){
    x=clamp(value)
    stage.setAttribute('aria-valuenow',Math.round(x*100))
    stage.setAttribute('aria-valuetext',Math.round(x*100)+'% open')
    if(!W)return
    c.setTransform(q,0,0,q,stage.width/2,stage.height/2)
    c.fillStyle=p.paper;c.fillRect(-W,-H,2*W,2*H)
    c.fillStyle=chrome(-W*.46,-H*.42,W*.51,H*.5,['#ffffff36','#ffffff00','#14231423']);c.fillRect(-W,-H,2*W,2*H)
    c.rotate(tilt)
    const pitch=72+53*x,vertical=sqrt(142**2-pitch**2)
    const count=Math.ceil(Math.hypot(W,H)/pitch*.51)+2
    // The diagonals keep a constant pin-to-pin length as the pitch changes.
    c.save();c.translate(-8,26);c.globalAlpha=.23
    c.lineWidth=15;c.strokeStyle=p.ink
    c.beginPath()
    for(let i=-count;i<count;i++)for(const r of [-60,60])for(const direction of [-1,1]){
      c.moveTo(i*pitch,r+direction*vertical/2)
      c.lineTo((i+1)*pitch,r-direction*vertical/2)
    }
    c.stroke()
    for(let i=-count;i<=count;i++)rect(i*pitch-35,-132,70,270,9,p.ink)
    c.restore()
    for(let i=-count;i<count;i++){
      const left=i*pitch,right=left+pitch
      for(const row of [-1,1]){
        const mid=60*row,y1=mid-vertical/2,y2=mid+vertical/2
        arm(left,y1,right,y2,false);arm(left,y2,right,y1,true)
        rivet(left+pitch*.5,mid)
      }
    }
    for(let i=-count;i<=count;i++)sleeve(i,i*pitch)
    c.save();c.globalAlpha=.27
    c.fillStyle=chrome(-480,-80,430,10,['#172313','#fffefa00','#e2f5ff','#fffefe00','#0a0d12','#ffffff00','#eafaff'])
    for(let i=-count;i<=count;i++)rect(i*pitch-32,-130,64,257,8,c.fillStyle)
    c.restore()
  }
  api.resize((w,h)=>{
    if(!w||!h)return
    const d=Math.min(2,1500/Math.max(w,h))
    stage.width=Math.round(w*d);stage.height=Math.round(h*d)
    q=Math.min(stage.width/475,stage.height/440)
    W=stage.width/q;H=stage.height/q
    tilt=w<h?-.72:-.33;paint(x)
  })
  let drag
  api.on(stage,'pointerdown',e=>{
    if(e.button!==0||drag)return
    api.stop();stage.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:x}
  })
  api.on(stage,'pointermove',e=>{
    if(drag?.id===e.pointerId){
      const b=stage.getBoundingClientRect()
      paint(drag.start+((e.clientX-drag.x)*cos(tilt)+(e.clientY-drag.y)*sin(tilt))/(.48*b.width))
    }
  })
  api.on(stage,'lostpointercapture',()=>{drag=null})
  api.on(stage,'dblclick',()=>{const a=x;api.tween(p.duration*.21,t=>paint(a*(1-t)**3))})
  api.on(stage,'keydown',e=>{
    const v={Home:0,End:1,ArrowRight:x+.08,ArrowUp:x+.08,ArrowLeft:x-.08,ArrowDown:x-.08}[e.key]
    if(Number.isFinite(v)){api.stop();e.preventDefault();paint(v)}
  })
  function seek(t){paint(.16+.83*(.5-.5*cos(Math.PI*Math.min(1,t/.59)))-.43*(.5-.5*cos(Math.PI*clamp((t-.7)/.3))))}
  return {seek,play(){api.tween(p.duration,seek)}}
}
