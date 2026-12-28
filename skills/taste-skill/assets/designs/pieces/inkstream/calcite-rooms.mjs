export const meta={
  id:'calcite-rooms',title:'Calcite rooms',kind:'component',ratio:1.55,
  tags:['nautilus','natural history','shell','relief'],
  use:'Illuminate the chambers of a spiral shell beside a natural history caption.',
  interaction:'Sweep a light across the cut face. Left and right arrows change its incidence.',
  defaults:{paper:'#331930',ink:'#f6deb9',accent:'#c37870',growth:.177,chambers:18,lamp:.34,duration:6200}
}

export function mount(root,p,api) {
  api.css(`
    .calcite{display:block;width:100%;height:100%;cursor:ew-resize;touch-action:pan-y}
    .calcite:focus-visible{outline:2px solid var(--ink);outline-offset:-4px}
  `)
  const canvas=api.el('canvas',{class:'calcite',role:'slider','aria-label':'Angle of light','aria-valuemin':0,'aria-valuemax':100,tabindex:0},root)
  const c=canvas.getContext('2d',{alpha:false})
  const swatch=api.el('canvas').getContext('2d',{willReadFrequently:true})
  const color=ink=>{swatch.fillStyle=ink;swatch.fillRect(0,0,1,1);return swatch.getImageData(0,0,1,1).data}
  const ground=color(p.paper),ivory=color(p.ink),rose=color(p.accent)
  const clip=(x,l=0,h=1)=>Math.max(l,Math.min(h,x))
  const tau=Math.PI*2,k=clip(+p.growth,.109,.24),ratio=Math.exp(-tau*k),divisions=clip(Math.round(p.chambers),9,36)
  const stride=tau/divisions
  let W,H,S,frame,normalX,normalY,shape,curvature,light=clip(+p.lamp),time=0
  function section(){
    const x0=W*(.36+.19*clip(W/H-.74)), y0=H*(W<H?.52:.465)
    S=Math.min(W*.84,H*.97)
    frame=c.createImageData(W,H)
    normalX=new Float32Array(W*H);normalY=new Float32Array(W*H)
    shape=new Float32Array(W*H);curvature=new Float32Array(W*H)
    // A logarithmic polar map unwraps the shell into one straight band.
    // Its fractional turn is the exact inward distance across a chamber.
    let seed=9145
    for(let y=0,d=0;y<H;y++){
      const v=(y-y0)/S
      for(let x=0;x<W;x++,d++){
        const u=(x-x0)/S,r=Math.sqrt(u*u+v*v)+1e-8
        if(r>.79)continue
        const a=Math.atan2(v,u),theta=a+.49
        const growth=-Math.log(r/.706)/k
        const q=(growth-theta)/tau
        const turn=Math.floor(q), phase=theta+tau*turn
        const b=(1-Math.exp(-k*tau*(q-turn)))/(1-ratio)
        const s=phase+.49*Math.sin(Math.PI*b)-.07*Math.sin(tau*b)
        if(s<0)continue
        const span=s<1.17?s/1.17:(s-1.17)/stride
        const f=span-Math.floor(span), edge=Math.min(f,1-f),wall=Math.min(b,1-b)
        const ridge=clip((.048-edge)*r*S*.55+.41)
        const shell=clip((.042-wall)*r*S*.55+.5)
        const pearl=Math.exp(-88*Math.min(edge,wall))+.21*Math.exp(-32*Math.abs(b-.058))
        const hollow=Math.sqrt(Math.max(0,Math.sin(Math.PI*f)*Math.sin(Math.PI*b)))
        seed=(Math.imul(seed,1664525)+1013904223)>>>0
        const grain=(seed/4294967296-.5)*.064
        const comb=(.5+.5*Math.cos((b+.026*Math.sin(14*s))*230))**5
        const plate=Math.max(ridge,shell)
        const grad=.119+.28*hollow+.16*f+.25*(1-b)
        shape[d]=grad+(.87-grad)*plate+.11*pearl+grain+.061*comb*clip(r*4)
        const nx=(.5-b)*1.75,ny=(.5-f)*1.73
        normalX[d]=nx*u/r-ny*v/r
        normalY[d]=nx*v/r+ny*u/r
        curvature[d]=.29*(1-plate)*(.6+hollow)+.058
      }
    }
  }
  function shine(){
    const a=light*4.65-3.68+1.91*Math.sin(time*tau-.15)
    const lx=Math.cos(a),ly=Math.sin(a)
    const out=frame.data
    for(let i=0,d=0;i<shape.length;i++){
      let m=0,n=0
      if(shape[i]>0){
        const dot=lx*normalX[i]+ly*normalY[i]
        const gleam=clip(1-5.8*Math.abs(dot-.53))
        const value=shape[i]+curvature[i]*(dot+.44*gleam*gleam)
        m=clip(value*1.95);n=clip((value-.51)*2.19)
      }
      out[d++]=ground[0]+(rose[0]-ground[0])*m+(ivory[0]-rose[0])*n
      out[d++]=ground[1]+(rose[1]-ground[1])*m+(ivory[1]-rose[1])*n
      out[d++]=ground[2]+(rose[2]-ground[2])*m+(ivory[2]-rose[2])*n
      out[d++]=255
    }
    c.putImageData(frame,0,0)
  }
  function illuminate(v){
    light=clip(v);canvas.setAttribute('aria-valuenow',Math.round(light*100));shine()
  }
  api.resize((w,h)=>{
    const d=Math.min(2,Math.sqrt(1000000/Math.max(1,w*h)),1840/Math.max(w,h,1))
    W=canvas.width=Math.max(1,Math.round(w*d));H=canvas.height=Math.max(1,Math.round(h*d))
    section();illuminate(light)
  })
  function aim(e){
    api.stop();const b=canvas.getBoundingClientRect()
    illuminate((e.clientX-b.left)/Math.max(1,b.width))
  }
  api.on(canvas,'pointerdown',e=>{if(e.button===0){canvas.setPointerCapture(e.pointerId);aim(e)}})
  api.on(canvas,'pointermove',e=>{if(canvas.hasPointerCapture(e.pointerId))aim(e)})
  api.on(canvas,'keydown',e=>{
    const v={Home:0,End:1,ArrowRight:light+.05,ArrowLeft:light-.05,ArrowUp:light+.05,ArrowDown:light-.05}[e.key]
    if(typeof v==='number'){api.stop();e.preventDefault();illuminate(v)}
  })
  function seek(t){time=t;shine()}
  return {seek,play(){api.tween(p.duration,seek)}}
}
