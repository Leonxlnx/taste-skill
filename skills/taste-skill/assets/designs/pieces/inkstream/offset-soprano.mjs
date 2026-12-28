export const meta={
  id:'offset-soprano',title:'Offset soprano',kind:'component',ratio:1.55,
  tags:['halftone','screen print','portrait','registration'],
  use:'Print a portrait in two spot colours with an open margin for a performer’s name.',
  interaction:'Pull the two plates out of register horizontally. Arrow keys adjust the distance between inks.',
  defaults:{paper:'#fff4d8',ink:'#113bb9',accent:'#f21d60',images:['@fashion/4'],frequency:78,register:.16,margin:.31,duration:4100}
}

export function mount(root,p,api) {
  api.css(`
    .press{display:block;width:100%;height:100%;cursor:ew-resize;touch-action:pan-y}
    .press:focus-visible{outline:2px solid var(--ink);outline-offset:-5px}
  `)
  const canvas=api.el('canvas',{class:'press',role:'slider','aria-label':'Spot colour registration','aria-valuemin':-100,'aria-valuemax':100,tabindex:0},root)
  const c=canvas.getContext('2d',{alpha:false})
  const portrait=api.el('img',{alt:'',decoding:'async'})
  const screens=[api.el('canvas'),api.el('canvas')]
  const copy=api.el('canvas'), read=copy.getContext('2d',{willReadFrequently:true})
  const clamp=(n,l=0,h=1)=>Math.min(h,Math.max(l,n))
  const density=clamp(+p.frequency,23,184)
  let W,H,margin,scale,extra,rise=clamp(+p.register,-1,1),t=0
  function screen(){
    extra=Math.ceil(.153*scale)
    const w=copy.width=W+extra*2,h=copy.height=H+extra*2
    margin=clamp(+p.margin,0,.62)*W*clamp((W/H-.64)/.85)
    read.fillStyle='#fff';read.fillRect(0,0,w,h)
    if(portrait.naturalWidth){
      const ow=portrait.naturalWidth,oh=portrait.naturalHeight
      const factor=Math.max((W-margin+extra)/ow,(H+.76*extra)/oh)
      read.drawImage(portrait,extra+margin+(W-margin-ow*factor)*.49,extra+(H-oh*factor)*.28,ow*factor,oh*factor)
    }else{
      const g=read.createRadialGradient(W*.69+extra,H*.42+extra,.065*scale,W*.69+extra,H*.42+extra,.49*scale)
      ;['#080808','#d5d5d5','#222','#fff'].forEach((col,i)=>g.addColorStop(i/3,col))
      read.fillStyle=g;read.fillRect(0,0,w,h)
    }
    let raw
    try {raw=read.getImageData(0,0,w,h).data}
    catch {
      for(const plate of screens){
        plate.width=w;plate.height=h
        plate.getContext('2d').drawImage(copy,0,0)
      }
      print();return
    }
    screens.forEach((plate,j)=>{
      plate.width=w;plate.height=h
      const ctx=plate.getContext('2d',{willReadFrequently:true})
      ctx.fillStyle=j?p.ink:p.accent;ctx.fillRect(0,0,w,h)
      const img=ctx.getImageData(0,0,w,h),dots=img.data
      // The two perpendicular cosine gratings grow circular dots in the
      // highlights, then open a lattice of paper holes in the deep tones.
      const angle=Math.PI*(j?73:21)/180,step=Math.max(3,scale/density)
      const u=Math.cos(angle)*Math.PI*2/step,v=Math.sin(angle)*Math.PI*2/step
      const a=new Float32Array(w*4)
      for(let x=0;x<w;x++){
        a[x*4]=Math.cos(x*u);a[x*4+1]=Math.sin(x*u)
        a[x*4+2]=Math.cos(x*v);a[x*4+3]=Math.sin(x*v)
      }
      for(let y=0,d=0;y<h;y++){
        const cs=Math.cos(y*v),sn=Math.sin(y*v),co=Math.cos(y*u),si=Math.sin(y*u)
        const edge=extra+margin+(.5-(y-extra)/H)*scale*.14
        for(let x=0;x<w;x++,d+=4){
          const k=x*4
          const threshold=.5+.245*(a[k]*cs-a[k+1]*sn+a[k+2]*co+a[k+3]*si)
          const light=(.2126*raw[d]+.7152*raw[d+1]+.0722*raw[d+2])/255
          const darkness=1-light
          const tint=j?clamp((darkness-.17)*1.44):clamp(.05+darkness*1.17-.38*darkness**4)
          const exposure=clamp((x-edge)/(.164*scale))
          const coverage=tint*exposure*exposure*(3-2*exposure)
          dots[d+3]=coverage<.01?0:255*clamp(.5+(coverage-threshold)*step*.77)
        }
      }
      ctx.putImageData(img,0,0)
    })
    print()
  }
  function print(){
    c.fillStyle=p.paper;c.fillRect(0,0,W,H)
    const phase=t*2*Math.PI
    const offset=.088*rise+.048*(1-Math.cos(phase))-.013*Math.sin(phase*2)
    const skew=.011*Math.sin(phase)-.026*rise
    for(let i=0;i<screens.length;i++){
      const sign=i?-.42:1
      c.save();c.globalCompositeOperation='multiply'
      c.translate(W*.72+offset*scale*sign,H*.48+skew*scale*sign)
      c.rotate(sign*(.05*rise+.019*Math.sin(phase)))
      c.drawImage(screens[i],-extra-W*.72,-extra-H*.48)
      c.restore()
    }
  }
  function shift(v){
    rise=clamp(v,-1,1)
    canvas.setAttribute('aria-valuenow',Math.round(rise*100))
    print()
  }
  api.resize((w,h)=>{
    const d=Math.min(2,Math.sqrt(1500000/Math.max(1,w*h)),2100/Math.max(w,h,1))
    W=canvas.width=Math.max(1,Math.round(w*d));H=canvas.height=Math.max(1,Math.round(h*d))
    scale=Math.min(W,H)
    screen()
  })
  canvas.setAttribute('aria-valuenow',Math.round(100*rise))
  api.on(portrait,'load',screen)
  if(p.images?.[0])portrait.src=p.images[0]
  function drag(e){
    api.stop();const b=canvas.getBoundingClientRect()
    shift(2*(e.clientX-b.left)/Math.max(1,b.width)-1)
  }
  api.on(canvas,'pointerdown',e=>{if(e.button===0){canvas.setPointerCapture(e.pointerId);drag(e)}})
  api.on(canvas,'pointermove',e=>{if(canvas.hasPointerCapture(e.pointerId))drag(e)})
  api.on(canvas,'keydown',e=>{
    const v={Home:-1,End:1,ArrowRight:rise+.05,ArrowLeft:rise-.05,ArrowUp:rise+.05,ArrowDown:rise-.05}[e.key]
    if(typeof v==='number'){api.stop();e.preventDefault();shift(v)}
  })
  function seek(q){t=q;print()}
  return {seek,play(){api.tween(p.duration,seek)}}
}
