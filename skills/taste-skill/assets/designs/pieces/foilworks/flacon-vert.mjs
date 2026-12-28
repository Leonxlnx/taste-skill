export const meta={
  id:'flacon-vert',title:'Flacon vert',kind:'component',ratio:1.55,
  tags:['perfume','glass','refraction','packaging'],
  use:'Bend a botanical campaign and its lettering through the heavy ribs of a perfume bottle.',
  interaction:'Slide the bottle across the photograph, tap a position or use the arrow keys. Home returns it to centre.',
  defaults:{paper:'#254735',ink:'#fcf9d5',accent:'#bfdb89',font:'Instrument Serif, Georgia, serif',images:['@garden/4'],text:'ORMA',line:'EAU BOTANIQUE',duration:3300}
}

export function mount(root,p,api){
  api.css(`
    canvas{display:block;width:100%;height:100%;cursor:grab;touch-action:pan-y;user-select:none}
    canvas:active{cursor:grabbing}
    canvas:focus-visible{outline-offset:-6px}
  `)
  const el=api.el('canvas',{role:'slider',tabindex:0,'aria-label':p.text+' '+p.line+' — move glass bottle','aria-valuemin':-100,'aria-valuemax':100},root)
  const back=api.el('canvas'),ctx=el.getContext('2d'),bg=back.getContext('2d')
  const pic=api.el('img',{alt:''})
  let W=920,H=620,k=1,pos=0,drag=null,ready=false
  const stop=(gradient,colors)=>{
    colors.forEach(([a,col])=>gradient.addColorStop(a,col))
    return gradient
  }
  const shade=(x1,y1,x2,y2,colors)=>stop(ctx.createLinearGradient(x1,y1,x2,y2),colors)
  const fill=(pen,color,x,y,w,h)=>{pen.fillStyle=color;pen.fillRect(x,y,w,h)}
  function backdrop(){
    bg.setTransform(k,0,0,k,W*k/2,H*k/2)
    fill(bg,p.paper,-W/2,-H/2,W,H)
    if(ready){
      const f=Math.max(W/pic.naturalWidth,H/pic.naturalHeight)
      bg.globalAlpha=.83
      bg.drawImage(pic,-pic.naturalWidth*f/2,-pic.naturalHeight*f/2,pic.naturalWidth*f,pic.naturalHeight*f)
      bg.globalAlpha=1
    }
    const falloff=stop(bg.createLinearGradient(0,-H/2,0,H/2),[[0,'#0001'],[.47,'#01180530'],[1,'#011106a3']])
    fill(bg,falloff,-W/2,-H/2,W,H)
    bg.font='400 '+Math.min(355,W*.397)+'px '+p.font
    bg.textAlign='center';bg.textBaseline='middle'
    bg.fillStyle=p.ink
    bg.fillText(p.text,0,32,W*.93)
    paint(pos)
  }
  const bottle=new Path2D('M-54 -123 Q-51 -111 -92 -107 C-147 -101 -165 -87 -166 -43 L-166 190 Q-164 227 -137 235 Q0 245 137 235 Q164 227 166 190 L166 -43 C165 -87 147 -101 92 -107 Q51 -111 54 -123Z')
  const stopper=new Path2D('M-54 -164 L-91 -198 Q-98 -211 -89 -219 L-68 -249 Q-51 -258 0 -257 Q51 -258 68 -249 L89 -219 Q98 -211 91 -198 L54 -164Z')
  function paint(value){
    pos=Math.max(-1,Math.min(1,value))
    el.setAttribute('aria-valuenow',Math.round(pos*100))
    const dx=pos*(W/2-181)
    ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(back,0,0)
    ctx.setTransform(k,0,0,k,(W/2+dx)*k,H*k/2)
    ctx.save();ctx.translate(14,243);ctx.scale(1,.125)
    fill(ctx,stop(ctx.createRadialGradient(0,0,22,0,0,212),[[0,'#0009'],[.54,'#07130891'],[1,'#07130800']]),-215,-215,430,430)
    ctx.restore()
    ctx.save();ctx.clip(bottle)
    // Each flute includes a broad magnified middle and a compressed return along one lip.
    const rib=332/17
    for(let i=0;i<17;i++){
      const left=-166+i*rib
      for(let j=0;j<7;j++){
        const u=(j+.5)/7-.5,ref=.58*u+1.47*u**3
        const src=(W/2+dx+(left+rib*.5)*.8+ref*rib-14*pos)*k
        const sw=(.58+4.41*u*u)*rib*k/7
        ctx.drawImage(back,src-sw/2,(H/2-139)*k,sw,352*k,left+j*rib/7,-121,rib/7+.68/k,366)
      }
    }
    ctx.globalAlpha=.3
    fill(ctx,p.accent,-170,-126,340,380)
    ctx.globalAlpha=1
    for(let i=0;i<17;i++){
      const a=-166+i*rib
      fill(ctx,shade(a,0,a+rib,0,[[0,'#0c231174'],[.095,'#fbfff7a4'],[.15,'#fbfff73a'],[.5,'#fff0'],[.91,'#152c1438'],[1,'#1117']]),a,-130,rib+.3,380)
    }
    const reflection=-60-72*pos
    fill(ctx,shade(-166,0,166,0,[[0,'#071907bf'],[.025,'#ffffecc2'],[.06,'#12221580'],[.1,'#fff7'],[.23,'#fff0'],[.5,'#fff1'],[.85,'#08260d44'],[.95,'#fff1'],[.978,'#fff9'],[1,'#0009']]),-170,-130,340,380)
    fill(ctx,shade(reflection-33,0,reflection+37,0,[[0,'#fff0'],[.23,'#fffff658'],[.59,'#ffffff11'],[1,'#fff0']]),-170,-130,340,380)
    fill(ctx,shade(0,-119,0,240,[[0,'#071607cb'],[.04,'#ffffed88'],[.08,'#fff5'],[.17,'#fffae000'],[.46,'#10180304'],[.84,'#12241129'],[.894,'#0008'],[.91,'#ffffe594'],[.93,'#fff2'],[.979,'#102412bf'],[1,'#fafddac4']]),-170,-130,340,381)
    ctx.lineWidth=7;ctx.strokeStyle='#ffffe54d';ctx.stroke(bottle)
    ctx.restore()
    ctx.strokeStyle='#102418aa';ctx.lineWidth=1.5;ctx.stroke(bottle)
    const metal=shade(-58,0,58,0,[[0,'#221f14'],[.06,'#897b4b'],[.17,'#fffdda'],[.32,'#dcd7ad'],[.45,'#4e4934'],[.65,'#a8a17d'],[.77,'#fff9e0'],[.91,'#776746'],[1,'#302b20']])
    fill(ctx,metal,-57,-179,114,61)
    fill(ctx,'#110f0b89',-56,-131,112,4)
    fill(ctx,'#fff9da9c',-56,-127,112,1.3)
    ctx.save();ctx.clip(stopper)
    fill(ctx,shade(-94,0,94,0,[[0,'#101110'],[.09,'#35352f'],[.21,'#141714'],[.29,'#494c40'],[.36,'#33352e'],[.67,'#090d09'],[.81,'#292e28'],[.89,'#101410'],[1,'#34392e']]),-97,-265,194,110)
    for(let i=0;i<=10;i++){
      const a=i/5-1
      ctx.beginPath();ctx.moveTo(a*69,-252);ctx.lineTo(a*94,-208);ctx.lineTo(a*56,-163)
      ctx.lineWidth=1.2;ctx.strokeStyle='#fff9e047';ctx.stroke()
    }
    fill(ctx,'#e6f4d11b',-100,-259,200,50)
    ctx.restore()
    ctx.beginPath();ctx.ellipse(0,-250,66,8,0,0,Math.PI*2);ctx.fillStyle='#252720';ctx.fill()
    ctx.lineWidth=1;ctx.strokeStyle='#fff9e058';ctx.stroke()
    ctx.textAlign='center';ctx.textBaseline='middle'
    ctx.font='600 15px system-ui, sans-serif';ctx.fillStyle='#112013'
    fill(ctx,p.ink,-102,125,204,36)
    ctx.fillStyle='#112013';ctx.fillText(p.line,0,144,177)
  }
  api.resize((w,h)=>{
    W=Math.max(452,620*w/Math.max(1,h));H=Math.max(620,452*h/Math.max(1,w))
    k=Math.max(1/Math.max(W,H),Math.min(2,1.55*w/W,1800/Math.max(W,H)))
    back.width=el.width=Math.ceil(W*k)
    back.height=el.height=Math.ceil(H*k)
    backdrop()
  })
  api.on(pic,'load',()=>{ready=pic.naturalWidth>0;if(ready)backdrop()})
  if(p.images?.[0])pic.src=p.images[0]
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)backdrop()})
  const move=end=>{
    const from=pos
    api.tween(570,t=>paint(from+(end-from)*(1-(1-t)**3)))
  }
  api.on(el,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();drag={id:e.pointerId,x:e.clientX,from:pos};el.setPointerCapture(e.pointerId)
  })
  api.on(el,'pointermove',e=>{
    if(drag?.id===e.pointerId)paint(drag.from+(e.clientX-drag.x)*W/(Math.max(1,el.clientWidth)*(W/2-181)))
  })
  api.on(el,'pointerup',e=>{
    if(drag?.id===e.pointerId&&Math.abs(e.clientX-drag.x)<4){
      const r=el.getBoundingClientRect()
      move(Math.min(1,Math.max(-1,((e.clientX-r.left)/r.width-.5)*W/(W/2-181))))
    }
    drag=null
  })
  api.on(el,'lostpointercapture',()=>{drag=null})
  api.on(el,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Home','End'].includes(e.key))return
    api.stop();e.preventDefault()
    paint(e.key==='Home'?0:e.key==='End'?1:pos+(['ArrowRight','ArrowUp'].includes(e.key)?.14:-.14))
  })
  function seek(t){paint(-.78*Math.sin(t*2*Math.PI-.24))}
  return {seek,play(){api.tween(p.duration,seek)}}
}
