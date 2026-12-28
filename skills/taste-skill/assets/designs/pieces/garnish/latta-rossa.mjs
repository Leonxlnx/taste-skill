export const meta={
  id:'latta-rossa',title:'Latta rossa',kind:'component',ratio:1.26,
  tags:['packaging','tin','cylinder','photo','tomato'],
  use:'Preview front and reverse artwork on a turnable, rolled steel tin.',
  interaction:'Drag the label sideways to unwind the artwork. Tap to turn it over, or use left and right arrows for fine adjustments.',
  defaults:{paper:'#bedadf',ink:'#104b34',accent:'#fff2a1',font:'Anton, Impact, sans-serif',images:['@kitchen/3'],product:'Cubetti',line:'di pomodoro',pairings:['Pane tostato','Aglio e basilico','Olio d’oliva'],duration:3100}
}
export function mount(root,p,api){
  api.css(`
    .tin{position:absolute;inset:0;cursor:grab;outline-offset:-4px;user-select:none;touch-action:pan-y}
    .tin:active{cursor:grabbing}
    canvas{display:block;width:100%;height:100%;pointer-events:none}
  `)
  const tin=api.el('div',{class:'tin',role:'slider',tabindex:'0','aria-label':p.product+' '+p.line+', label rotation','aria-valuemin':'0','aria-valuemax':'360'},root)
  const surface=api.el('canvas',{'aria-hidden':'true'},tin),ctx=surface.getContext('2d')
  const roll=api.el('canvas',{width:2954,height:950}),print=roll.getContext('2d')
  const photo=api.el('img',{alt:''})
  const radius=235,depth=56,top=-237,bottom=238,pi=Math.PI
  let turn=-.23,grab
  const lines=p.pairings?.length?p.pairings.slice(0,4):meta.defaults.pairings
  function artwork(){
    const c=print
    c.setTransform(2,0,0,2,0,0)
    c.fillStyle=p.ink;c.fillRect(0,0,1477,475)
    const w=photo.naturalWidth,h=photo.naturalHeight
    if(w&&h){
      // Center the artwork on the diced tomatoes clear of the board's edge.
      const size=Math.max(739/(w*.524),475/(h*.63)),sw=739/size,sh=475/size
      const x=w*.685-sw/2,y=h*.44-sh/2
      c.drawImage(photo,x,y,sw,sh,0,0,739,475)
      c.save();c.translate(1477,0);c.scale(-1,1)
      c.drawImage(photo,x,y,sw,sh,0,0,739,475)
      c.restore()
    }
    c.textAlign='center';c.textBaseline='middle'
    for(let i=0;i<2;i++){
      c.save();c.translate((i+.5)*738.5,238)
      c.fillStyle=p.accent;c.beginPath()
      for(let k=0;k<=540;k++){
        const a=k*pi/270,r=1+.026*Math.cos(32*a)
        c.lineTo(Math.cos(a)*302*r,Math.sin(a)*163*r)
      }
      c.closePath();c.fill()
      c.strokeStyle=p.ink;c.lineWidth=2.4
      c.beginPath();c.ellipse(0,0,282,149,0,0,2*pi);c.stroke()
      c.fillStyle=p.ink
      if(!i){
        c.font='128px '+p.font
        c.fillText(String(p.product).toUpperCase(),0,-21,505)
        c.font='italic 49px Georgia, serif'
        c.fillText(String(p.line),0,77,344)
      }else{
        c.font='41px Georgia, serif'
        lines.forEach((v,k)=>c.fillText(String(v),0,(k-(lines.length-1)/2)*51,373))
      }
      c.restore()
    }
    draw(turn)
  }
  const steel=[[0,'#2d3431'],[.04,'#b4b6a7'],[.08,'#fff'],[.2,'#acb0a7'],[.38,'#f1efe6'],[.58,'#b3b7ae'],[.76,'#4d524d'],[.87,'#a4a69e'],[.94,'#e3e5d6'],[1,'#51534c']]
  function gradient(stops){
    const g=ctx.createLinearGradient(-radius,0,radius,0)
    for(const [x,c] of stops)g.addColorStop(x,c)
    return g
  }
  function oval(x,y,rx,ry,fill,stroke,width=1){
    ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,2*pi)
    if(fill){ctx.fillStyle=fill;ctx.fill()}
    if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke()}
  }
  function draw(angle){
    turn=angle
    const W=surface.width,H=surface.height,scale=Math.max(.001,Math.min(W/690,H/750))
    const degrees=((angle*180/pi)%360+360)%360
    tin.setAttribute('aria-valuenow',Math.round(degrees))
    tin.setAttribute('aria-valuetext',(Math.cos(angle)>0?p.product+' '+p.line:lines.join(', '))+', '+Math.round(degrees)+'°')
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,W,H)
    ctx.save();ctx.translate(W/2,H/2);ctx.scale(scale,scale)
    ctx.rotate(.215+.056*Math.sin(angle))
    const metal=gradient(steel)
    oval(0,bottom+12,239,depth,metal,'#4d4b3b',2)
    oval(0,bottom+8,239,depth,null,'#f8f6e5',2.4)
    oval(0,bottom,238,depth,metal,'#262926',3)
    // Invert the cylinder projection at each pixel column of the printed label.
    const count=Math.ceil(Math.max(320,2*radius*scale))
    const du=2/count
    const source=u=>1477*(.25+(Math.asin(Math.max(-1,Math.min(1,u)))-angle)/(2*pi))
    for(let k=0;k<count;k++){
      const u=k*du-1,q=source(u),width=Math.max(.2,source(u+du)-q)
      const y=depth*Math.sqrt(Math.max(0,1-(u+du/2)**2))
      const x=(q%1477+1477)%1477
      ctx.drawImage(roll,x*2,0,Math.min(width,1477-x)*2,950,u*radius,top+y,du*radius+.35/scale,476)
    }
    ctx.beginPath()
    ctx.moveTo(-radius,top);ctx.ellipse(0,top,radius,depth,0,pi,0,true)
    ctx.lineTo(radius,bottom);ctx.ellipse(0,bottom,radius,depth,0,0,pi);ctx.closePath()
    ctx.fillStyle=gradient([[0,'#15100678'],[.035,'#38190f36'],[.125,'#fff2'],[.22,'#fff0'],[.26,'#fff1'],[.52,'#fff0'],[.78,'#30140026'],[.935,'#100d0659'],[.986,'#27150929'],[1,'#fff3']])
    ctx.fill()
    oval(0,top+3,239,depth,metal,'#36382e',2.6)
    oval(0,top-5,240,depth,metal,'#faf9ef',2)
    oval(0,top-9,239,depth,metal,'#505044',2)
    oval(0,top-9,232,depth-5,'#4f534b','#fff',1.8)
    oval(0,top-6,226,depth-7,metal,'#9b9b8e',2)
    for(const r of [211,168,160]){
      oval(0,top-5,r,r*.207,null,'#fbfff3',2)
      oval(0,top-7,r,r*.207,null,'#37392b9c',2)
    }
    ctx.save();ctx.translate(-52*Math.sin(angle),top-7+10*Math.cos(angle));ctx.rotate(-.08)
    oval(0,3,69,15,'#312a20a1');oval(0,0,69,15,metal,'#fffae4',2)
    oval(-19,0,33,8,'#77796c','#4f554d',2);oval(38,-1,12,4,'#888b79','#fff',1.6)
    ctx.restore();ctx.restore()
  }
  api.resize((w,h)=>{
    const ratio=Math.min(2,1550/Math.max(1,w,h))
    surface.width=Math.max(1,w*ratio);surface.height=Math.max(1,h*ratio)
    draw(turn)
  })
  api.on(photo,'load',artwork)
  if(p.images?.[0])photo.src=p.images[0]
  artwork()
  const fonts=root.ownerDocument?.fonts
  if(fonts)fonts.load('128px '+p.font).then(()=>{if(!api.signal.aborted)artwork()}).catch(()=>{})
  const ease=t=>t*t*t*(10+t*(-15+6*t))
  function rollTo(angle,duration){
    const from=turn
    api.tween(duration,t=>draw(from+(angle-from)*ease(t)))
  }
  api.on(tin,'pointerdown',e=>{
    if(grab||e.button!==0)return
    api.stop();grab={id:e.pointerId,x:e.clientX,from:turn};tin.setPointerCapture(e.pointerId)
  })
  api.on(tin,'pointermove',e=>{
    if(e.pointerId!==grab?.id)return
    const dx=e.clientX-grab.x
    if(Math.abs(dx)>3)grab.moved=true
    if(grab.moved)draw(grab.from+dx*4.6/Math.max(1,Math.min(tin.clientWidth,tin.clientHeight)))
  })
  api.on(tin,'pointerup',e=>{
    if(e.pointerId!==grab?.id)return
    if(!grab.moved)rollTo((Math.round(turn/pi)+1)*pi,p.duration*.41)
    grab=null
  })
  for(const key of ['pointercancel','lostpointercapture'])api.on(tin,key,e=>{if(e.pointerId===grab?.id)grab=null})
  api.on(tin,'keydown',e=>{
    const goal={ArrowLeft:turn-.26,ArrowRight:turn+.26,Home:0,End:pi,Enter:turn+pi,' ':turn+pi}[e.key]
    if(goal==null)return
    e.preventDefault();rollTo(goal,p.duration*(Math.abs(goal-turn)<.4?.055:.34))
  })
  function seek(t){draw(-.23+ease(t)*(2*pi+.49))}
  return {seek,play(){rollTo(turn+2*pi,p.duration)}}
}
