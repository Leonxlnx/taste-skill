export const meta = {
  id:'express-register', title:'Express register', kind:'text',
  tags:['speed','segmented','grotesk','print'],
  use:'Cut a short title into opposing runs of type for a transit or sports identity.',
  interaction:'Replay the run or scrub to line up the cuts.',
  ratio:1.9,
  defaults:{text:'TRANSIT',font:'Anton, Impact, sans-serif',paper:'#f6dd37',ink:'#13130f',accent:'#fa3d14',duration:1660}
}

export function mount(root,p,api){
  const word=String(p.text??'').trim()||meta.defaults.text
  const canvas=api.el('canvas',{role:'img','aria-label':word},root)
  api.css('canvas{position:absolute;inset:0;width:100%;height:100%;background:var(--paper)}')
  const ctx=canvas.getContext('2d')
  const font='400 200px '+p.font
  const clamp=n=>Math.min(1,Math.max(0,n))
  const smooth=n=>(n=clamp(n),n*n*(3-2*n))
  // Bands are cut at the shoulders, the crossbar and the foot of the type.
  const cuts=[-.18,.155,.235,.54,.595,.805,.88,1.18]
  const run=[-1.09,.86,-.94,1.12,-1.03,.96,-.87]
  const catchAt=[.60,.79,.51,.86,.665,.74,.57]
  let t=api.reduced?1:.395, W,H,left,asc,w,h

  function layout(){
    ctx.font=font
    const m=ctx.measureText(word)
    left=m.actualBoundingBoxLeft
    asc=m.actualBoundingBoxAscent
    W=Math.max(1,m.actualBoundingBoxRight+left)
    H=Math.max(1,m.actualBoundingBoxDescent+asc)
    w=Math.min(canvas.width*.89,canvas.height*.73*W/H*1.1)
    h=Math.min(canvas.height*.68,w*H/W*1.29)
    seek(t)
  }
  function seek(progress){
    t=clamp(progress)
    if(!W)return
    const {width,height}=canvas
    ctx.clearRect(0,0,width,height)
    ctx.save()
    ctx.translate(width/2,height/2)
    const energy=1-smooth((t-.35)/.48)
    ctx.transform(w/W,0,-.135*energy*h/H,h/H,-w*.5+.0675*h*energy,-h*.5)
    ctx.font=font
    const print=(dx,color)=>{
      ctx.fillStyle=color
      ctx.fillText(word,left+dx*W,asc)
    }
    if(!energy && t>=.86) print(0,p.ink)
    else for(let j=0;j<run.length;j++){
      const v=clamp((t-.035*(j%3))/(catchAt[j]-.035*(j%3)))
      const enter=1-Math.pow(1-v,3.8)
      const offset=run[j]*(1-enter-.026*Math.sin(v*Math.PI*2.7)*(1-v))
      const tail=Math.sign(run[j])*.19*(1-smooth((v-.19)/.7))
      const slope=-.072*H*energy
      const y0=H*cuts[j], y1=H*cuts[j+1]
      ctx.save()
      ctx.beginPath()
      ctx.moveTo(-2*W,y0-2.5*slope)
      ctx.lineTo(3*W,y0+2.5*slope)
      ctx.lineTo(3*W,y1+2.5*slope+H/h)
      ctx.lineTo(-2*W,y1-2.5*slope+H/h)
      ctx.closePath()
      ctx.clip()
      // The repeat enters through the opposite edge like type on a conveyor.
      if(Math.abs(offset)>.05)print(offset-Math.sign(offset)*1.115,p.ink)
      if(Math.abs(tail)>.005)print(offset+tail,p.accent)
      print(offset,p.ink)
      ctx.restore()
    }
    ctx.restore()
  }
  api.resize((width,height)=>{
    const d=Math.min(2,globalThis.devicePixelRatio||1,2400/Math.max(1,width,height))
    canvas.width=Math.max(1,Math.round(width*d))
    canvas.height=Math.max(1,Math.round(height*d))
    layout()
  })
  root.ownerDocument.fonts?.load(font,word).then(()=>{if(!api.signal.aborted) layout()}).catch(()=>{})
  return {seek,play:()=>api.tween(p.duration,seek)}
}
