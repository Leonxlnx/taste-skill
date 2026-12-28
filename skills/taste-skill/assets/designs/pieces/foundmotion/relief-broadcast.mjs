export const meta={
  id:'relief-broadcast',title:'Relief broadcast',kind:'component',ratio:1.55,
  tags:['digital sculpture','portrait','luminance','oscilloscope'],
  use:'Raise the bright parts of a monochrome still into a relief of continuous scan lines. A passing impulse throws the lines out of register.',
  interaction:'Pull a line up or down and let it ring. Tap for an impulse. Left and right move the pickup. Up and down change relief depth. Space plucks the image.',
  defaults:{images:['@wild/9'],paper:'#10130f',ink:'#f0f3db',accent:'#adde24',duration:2700,depth:.46}
}
export function mount(root,p,api){
  api.css(`
    .relief{display:block;width:100%;height:100%;touch-action:pan-y;cursor:crosshair}
    .relief:focus-visible{outline:2px solid var(--ink);outline-offset:-4px}
  `)
  const canvas=api.el('canvas',{class:'relief',tabindex:'0',role:'group','aria-label':'Scan line relief. Arrows position the pickup and adjust depth. Space plucks.'},root)
  const c=canvas.getContext('2d'),src=api.el('img',{alt:''})
  const clamp=(n,lo=0,hi=1)=>Math.min(hi,Math.max(lo,n))
  const base=clamp(Number.isFinite(+p.depth)?+p.depth:.46)
  let W=1,H=1,nx=1,ny=1,light,depth=base,pos=.46,row=.47,amp=.063,radius=.13
  const chart=api.el('canvas')
  chart.width=32;chart.height=1
  const ink=chart.getContext('2d',{willReadFrequently:true})
  const ramp=ink.createLinearGradient(0,0,31,0)
  ramp.addColorStop(0,p.paper);ramp.addColorStop(.46,p.accent);ramp.addColorStop(.94,p.ink)
  ink.fillStyle=ramp;ink.fillRect(0,0,32,1)
  const stops=ink.getImageData(0,0,32,1).data
  const palette=Array.from({length:32},(_,i)=>'rgb('+stops.slice(4*i,4*i+3).join(',')+')')
  function sample(){
    if(!src.naturalWidth)return
    const a=api.el('canvas')
    a.width=nx=clamp(Math.round(W/3.35),92,288)
    a.height=ny=clamp(Math.round(H/5.45),48,136)
    const b=a.getContext('2d',{willReadFrequently:true})
    const s=Math.max(W/src.naturalWidth,H/src.naturalHeight)
    const w=src.naturalWidth*s*nx/W,h=src.naturalHeight*s*ny/H
    b.drawImage(src,(nx-w)*.5,(ny-h)*.5,w,h)
    try{
      const px=b.getImageData(0,0,nx,ny).data
      light=new Float32Array(nx*ny)
      for(let j=0;j<light.length;j++)light[j]=(px[4*j]*.3+px[4*j+1]*.6+px[4*j+2]*.1)/255
    }catch{light=null}
    draw()
  }
  function draw(){
    c.fillStyle=p.paper;c.fillRect(0,0,W,H)
    if(!light){
      if(src.naturalWidth)c.drawImage(src,0,0,W,H)
      return
    }
    const paths=palette.map(()=>new Path2D())
    const xs=new Float32Array(nx),wave=new Float32Array(nx),intensity=new Float32Array(nx)
    for(let i=0;i<nx;i++){
      const u=i/(nx-1),delta=Math.abs(u-pos)-radius
      xs[i]=W*(.041+.918*u)
      intensity[i]=Math.exp(-delta*delta*96)
      wave[i]=amp*intensity[i]*Math.cos(delta*31)
    }
    const room=H*.81/(ny-1)
    for(let j=0;j<ny;j++){
      const v=j/(ny-1),y=H*(.121+.801*v)
      const envelope=Math.exp(-21*(v-row)**2)
      let ox=0,oy=0,last=0
      for(let i=0;i<nx;i++){
        const l=light[i+j*nx]
        const z=depth*(.72*l+.28*last)
        const x=xs[i]+(xs[i]-W*.5)*(v-.5)*.064
        const sy=y-H*(z*.089+wave[i]*envelope*(.53+l))
        if(i){
          const col=clamp(Math.round(1+(last+l)*14+envelope*intensity[i]*Math.abs(amp)*50),0,31)
          paths[col].moveTo(ox,oy);paths[col].lineTo(x,sy)
        }
        ox=x;oy=sy;last=l
      }
    }
    c.lineCap='round'
    paths.forEach((path,j)=>{
      c.strokeStyle=palette[j]
      c.lineWidth=Math.max(.56,room*(.23+.72*j/31))
      c.stroke(path)
    })
  }
  function seek(t){
    depth=base;pos=.38;row=.43
    radius=.04+.83*t
    amp=.105*(1-.78*t)*Math.cos(3*Math.PI*t)
    draw()
  }
  function ring(a){
    api.tween(1480,t=>{
      radius=.93*t
      amp=a*Math.cos(4*Math.PI*t)*(1-t)**2
      draw()
    })
  }
  let drag
  api.on(canvas,'pointerdown',e=>{
    if(e.button!==0||drag)return
    api.stop()
    const r=canvas.getBoundingClientRect()
    pos=clamp((e.clientX-r.left)/r.width);row=clamp((e.clientY-r.top)/r.height)
    drag={id:e.pointerId,r,y:e.clientY}
    amp=.065;radius=0
    canvas.setPointerCapture(e.pointerId)
    draw()
  })
  api.on(canvas,'pointermove',e=>{
    if(e.pointerId!==drag?.id)return
    pos=clamp((e.clientX-drag.r.left)/drag.r.width)
    amp=clamp((drag.y-e.clientY)/drag.r.height,-.21,.21)
    draw()
  })
  api.on(canvas,'lostpointercapture',e=>{
    if(e.pointerId!==drag?.id)return
    drag=null;ring(Math.abs(amp)<.012 ? .085 : amp)
  })
  api.on(canvas,'keydown',e=>{
    if(!['ArrowLeft','ArrowUp','ArrowDown','ArrowRight',' '].includes(e.key))return
    api.stop();e.preventDefault()
    if(e.key===' ')return ring(.102)
    depth=clamp(depth+.087*((e.key==='ArrowUp')-(e.key==='ArrowDown')))
    pos=clamp(pos+.052*((e.key==='ArrowRight')-(e.key==='ArrowLeft')))
    amp=.043;radius=0
    draw()
  })
  api.resize((w,h)=>{
    const d=Math.min(1.7,1460/Math.max(1,w,h))
    W=canvas.width=Math.max(1,Math.round(w*d));H=canvas.height=Math.max(1,Math.round(h*d))
    sample()
  })
  api.on(src,'load',sample)
  if(p.images?.length)src.src=p.images[0]
  return {seek,play:()=>api.tween(p.duration,seek)}
}
