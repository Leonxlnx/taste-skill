export const meta={
  id:'palm-occlusion',title:'Palm occlusion',kind:'text',
  tags:['sunlight','shadow','palm','projection'],
  use:'Cast the passing shade of a palm over raised resort lettering.',
  interaction:'Move the pointer across the wall to turn the light. Tap or use Enter to let the branches sway.',
  ratio:1.75,defaults:{text:'Palma',paper:'#f4f3e7',ink:'#26381d',accent:'#bf3529',font:'Instrument Serif, Georgia, serif',duration:4300}
}

export function mount(root,p,api){
  api.css('button{display:block;width:100%;height:100%;cursor:ew-resize;touch-action:manipulation;background:none;border:0;padding:0}button:focus-visible{outline-offset:-6px}canvas{display:block;width:100%;height:100%}')
  const button=api.el('button',{type:'button','aria-label':p.text+' · Move the palm shadows'},root)
  const canvas=api.el('canvas',{'aria-hidden':'true'},button),c=canvas.getContext('2d')
  const branch=api.el('canvas'),s=branch.getContext('2d')
  const wall=api.el('canvas'),g=wall.getContext('2d')
  const type=api.el('canvas'),m=type.getContext('2d')
  const lettering=api.el('canvas'),l=lettering.getContext('2d')
  const font='400 245px '+p.font,text=String(p.text).trim().replace(/\s+/gu,' ')
  let w=0,h=0,L=1,angle=0,wind=0,extra=0,inspect=false
  function prepare(){
    if(!w||!h)return
    m.clearRect(0,0,w,h);m.font=font
    const met=m.measureText(text),up=met.actualBoundingBoxAscent||165,low=met.actualBoundingBoxDescent||0
    const scale=Math.min(.76*w/Math.max(1,met.width),.517*h/Math.max(1,up+low))
    L=(up+low)*scale
    m.save()
    m.translate(w*.5,h*.516+scale*(up-low)*.5)
    m.scale(scale,scale);m.textAlign='center'
    m.fillStyle=p.accent;m.fillText(text,0,0)
    m.restore()
    // A pinnate frond has paired leaflets, shorter towards the tip.
    s.clearRect(0,0,branch.width,branch.height)
    s.save()
    s.translate(extra,extra)
    s.scale(extra/450,extra/450)
    s.fillStyle=p.ink
    s.beginPath();s.moveTo(-44,-8)
    s.quadraticCurveTo(180,8,392,162)
    s.quadraticCurveTo(186,19,-44,7)
    s.fill()
    for(let i=0;i<32;i++)for(const side of [-1,1]){
      const u=(i+.28*side)/32
      const x=u*391,y=u*15+u*u*145
      const reach=(.36+.84*Math.sin(.53+u*2.53))*(.79+.2*Math.cos(i*13.74))*176
      const blade=(9+4*Math.sin(i*3.79))*(1-.39*u)
      s.save()
      s.translate(x,y)
      s.rotate(Math.atan((15+290*u)/391)-.49*side*u+Math.sin(i*31.4)*.06)
      s.scale(1,side)
      s.beginPath();s.moveTo(-2,0)
      s.bezierCurveTo(.28*reach,.27*reach,.29*reach,.81*reach,.31*reach,reach)
      s.bezierCurveTo(.29*reach-blade,.84*reach,.04*reach-blade,.25*reach,-2,0)
      s.fill()
      s.restore()
    }
    s.restore()
    render()
  }
  function shade(x,y,turn,scale,opacity){
    g.save()
    g.translate(x,y);g.rotate(turn);g.scale(scale,scale)
    g.globalAlpha=opacity
    g.drawImage(branch,-extra,-extra)
    g.restore()
  }
  function render(){
    if(!w||!h)return
    g.clearRect(0,0,w,h)
    const span=Math.min(w,2.1*h)
    const ax=angle*.194*span,ay=wind*.05*span
    shade(w*.036+ax,-.375*span+ay,1.3+wind*.14,1.23,.42)
    shade(w*.113+ax,-.123*span+ay,.06+wind*.13,.91,.57)
    shade(w+ax*.45+span*.07,h-.064*span-ay,2.94+wind*.19,.93,.72)
    shade(w+ax*.68,h+.05*span-ay,3.54+wind*.085,1.1,.42)
    const blur=Math.max(.7,span*.008)
    c.clearRect(0,0,w,h)
    c.save()
    c.filter='blur('+blur+'px)'
    c.globalAlpha=.55
    c.drawImage(wall,0,0)
    c.restore()
    const offsetX=L*(.021+.076*angle),offsetY=L*(.036+.018*wind)
    c.save()
    c.filter='blur('+Math.max(.5,L*.012)+'px)'
    c.globalAlpha=.3
    c.drawImage(type,offsetX,offsetY)
    c.restore()
    // Elevated letter faces intercept the shadow just before it hits the wall.
    l.clearRect(0,0,w,h)
    l.drawImage(type,0,0)
    l.save()
    l.globalCompositeOperation='source-atop'
    l.filter='blur('+Math.max(.5,blur*.69)+'px)'
    l.drawImage(wall,-offsetX,-offsetY)
    l.restore()
    c.drawImage(lettering,0,0)
  }
  function seek(t){
    inspect=false
    angle=Math.sin(2*Math.PI*t)*.94
    wind=Math.sin(Math.PI*t)*(.68*Math.sin(5*Math.PI*t)+.32*Math.cos(8*Math.PI*t))
    render()
  }
  function play(){api.tween(p.duration,seek)}
  api.on(button,'pointermove',e=>{
    if(e.pointerType==='touch'||api.reduced||!e.isPrimary)return
    api.stop();inspect=true
    const b=button.getBoundingClientRect()
    angle=(e.clientX-b.left)/b.width*2-1
    wind=(e.clientY-b.top)/b.height*2-1
    render()
  })
  api.on(button,'pointerleave',()=>{
    if(!inspect)return
    inspect=false
    const a=angle,b=wind
    api.tween(770,t=>{angle=a*(1-t)**3;wind=b*(1-t)**3;render()})
  })
  api.on(button,'click',play)
  api.resize((x,y)=>{
    if(!x||!y)return
    const k=Math.min(2,1200/Math.max(x,y))
    canvas.width=type.width=wall.width=lettering.width=w=Math.max(1,Math.round(k*x))
    canvas.height=type.height=wall.height=lettering.height=h=Math.max(1,Math.round(k*y))
    extra=Math.max(1,Math.ceil(Math.min(w,h*2.1)*.86))
    branch.width=branch.height=extra*2
    prepare()
  })
  root.ownerDocument.fonts.load(font,text).then(()=>{if(!api.signal.aborted)prepare()}).catch(()=>{})
  return {seek,play}
}
