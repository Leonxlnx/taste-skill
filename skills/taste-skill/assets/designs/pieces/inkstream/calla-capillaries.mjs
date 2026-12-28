export const meta = {
  id:'calla-capillaries', title:'Calla capillaries', kind:'component',
  tags:['refraction','botanical','photography','glass'],
  use:'Lay a perfume name in the dark left margin of a refracted botanical still life.',
  interaction:'Pull the glass channels across the flower or shift them with the arrow keys.',
  ratio:1.66,
  defaults:{paper:'#0e080d',ink:'#f7e9dc',accent:'#ceb48a',images:['@garden/1'],margin:0.31,refraction:0.94,duration:6400}
}

export function mount(root,p,api) {
  api.css(`
    .meniscus{display:block;width:100%;height:100%;cursor:ew-resize;touch-action:pan-y}
    .meniscus:focus-visible{outline:2px solid var(--ink);outline-offset:-5px}
  `)
  const sheet = api.el('canvas',{class:'meniscus',role:'slider',tabindex:0,'aria-label':'Position of the glass channels','aria-valuemin':0,'aria-valuemax':100,'aria-valuenow':60},root)
  const ctx=sheet.getContext('2d',{alpha:false})
  const src=api.el('canvas'), read=src.getContext('2d',{willReadFrequently:true})
  const flower=api.el('img',{alt:'',decoding:'async'})
  const clamp=(n,lo=0,hi=1)=>Math.min(hi,Math.max(lo,n))
  const span=clamp(+p.margin,0,0.64), strength=clamp(+p.refraction,0,1.8)
  const swatch=c=>{read.fillStyle=c; read.fillRect(0,0,1,1); return read.getImageData(0,0,1,1).data}
  const white=swatch(p.ink), gold=swatch(p.accent)
  let W=1,H=1, edge=0, width=0, focal=0, clock=0, control=.6, photo, raster

  function prepare() {
    src.width=W;src.height=H
    read.fillStyle=p.paper;read.fillRect(0,0,W,H)
    edge=W*span*clamp((W/H-.5)/.83)
    width=W-edge
    focal=edge+.51*width
    if(flower.naturalWidth) {
      const w=flower.naturalWidth, h=flower.naturalHeight
      const scale=Math.max(width/w,H/h)
      read.drawImage(flower,edge+(width-scale*w)*.5,(H-scale*h)*.34,w*scale,h*scale)
    } else {
      // A folded bract keeps the glass legible if the photograph is unavailable.
      read.save();read.translate(focal,H*.44);read.scale(Math.min(.77*H,width),H)
      const g=read.createLinearGradient(-.2,.22,.28,.05)
      ;[p.paper,p.accent,p.ink,p.paper,p.accent].forEach((col,i)=>g.addColorStop(i/4,col))
      read.fillStyle=g;read.beginPath();read.moveTo(-.36,-.17)
      read.bezierCurveTo(.12,-.64,.52,-.23,.16,.08)
      read.bezierCurveTo(-.05,.25,.08,.42,.12,.58)
      read.lineTo(.065,.58);read.bezierCurveTo(-.05,.17,.04,-.34,-.36,-.17)
      read.fill();read.restore()
    }
    const mask=read.createLinearGradient(Math.max(0,edge-1),0,edge+width*.29,0)
    mask.addColorStop(0,p.paper);mask.addColorStop(1,'transparent')
    read.fillStyle=mask;read.fillRect(0,0,edge+width*.29,H)
    try {photo=read.getImageData(0,0,W,H).data;raster=ctx.createImageData(W,H)}
    catch {photo=null}
    paint()
  }

  function paint() {
    const t=clock*2*Math.PI, scale=Math.min(H,width)
    const tracks=[
      [-.244,.072,.149,5.25,.84],[-.148,.019,.138,5.25,.84],
      [.056,.142,.135,5.55,2.13],[.245,.046,.094,6.1,2.24]
    ]
    const x0=focal+(control-.6)*width*.9
    if(photo) raster.data.set(photo)
    else ctx.drawImage(src,0,0)
    for(const [offset,weight,arc,freq,lag] of tracks) {
      for(let y=0;y<H;y++) {
        const v=y/H, a=v*freq+lag+.83*Math.sin(t+.5*lag), b=9*v+lag-t
        const wave=arc*Math.sin(a)+.026*Math.cos(b)+.083*Math.cos(t+lag)
        const center=x0+(offset+wave)*scale
        const slope=(freq*arc*Math.cos(a)-.234*Math.sin(b))*scale/H
        const r=Math.max(1,weight*scale*(.95+.32*Math.sin(5*v-t+lag)))
        const left=Math.max(0,Math.floor(center-r)),right=Math.min(W,Math.ceil(center+r))
        if(left>=right)continue
        if(!photo) {
          const s=clamp(left+r*.52*strength,0,W-1)
          ctx.drawImage(src,s,y,Math.min(W-s,right-left),1,left,y,right-left,1)
          ctx.fillStyle=p.accent;ctx.globalAlpha=.4;ctx.fillRect(left,y,1,1);ctx.globalAlpha=1
          continue
        }
        const data=raster.data
        const power=3.48*r*strength/(1+slope*slope)
        for(let x=left;x<right;x++) {
          const u=(x+.5-center)/r, d=1-u*u
          if(d<=0)continue
          const pull=power*d*d*(.065-u)
          const sx=clamp(x+pull,0,W-1), sy=clamp(y-slope*pull,0,H-1)
          const fx=sx|0,fy=sy|0,ix=(fy*W+fx)*4
          const x1=fx===W-1?0:4, y1=fy===H-1?0:4*W
          const mix=sx-fx, my=sy-fy, dest=(y*W+x)*4
          const shade=1-.29*d*(1-u)*strength
          const rim=Math.max(0,1-Math.abs(u+.875)*r/(.75+r*.018))
          const gleam=Math.max(0,1-Math.abs(u-.69)*6)
          const iris=Math.max(0,1-Math.abs(u+.56)*3.9)
          const f=(rim*.57+gleam*gleam*.19)*strength, tint=iris*iris*.12*strength
          for(let k=0;k<3;k++) {
            const j=ix+k
            const s=photo[j]+(photo[j+x1]-photo[j])*mix
            const e=photo[j+y1]+(photo[j+y1+x1]-photo[j+y1])*mix
            data[dest+k]=(s+(e-s)*my)*shade*(1-f-tint)+white[k]*f+gold[k]*tint
          }
        }
      }
    }
    if(photo)ctx.putImageData(raster,0,0)
  }
  api.resize((w,h)=>{
    const ratio=Math.min(1.7,Math.sqrt(1000000/Math.max(1,w*h)),1950/Math.max(1,w,h))
    W=sheet.width=Math.max(1,Math.round(w*ratio)); H=sheet.height=Math.max(1,Math.round(h*ratio))
    prepare()
  })
  api.on(flower,'load',prepare)
  if(p.images?.[0])flower.src=p.images[0]
  function move(value) {
    api.stop();control=clamp(value)
    sheet.setAttribute('aria-valuenow',Math.round(control*100))
    paint()
  }
  function slide(e) {
    const r=sheet.getBoundingClientRect()
    move((e.clientX-r.left)/Math.max(r.width,1))
  }
  api.on(sheet,'pointerdown',e=>{if(e.button!==0)return;sheet.setPointerCapture(e.pointerId);slide(e)})
  api.on(sheet,'pointermove',e=>{if(sheet.hasPointerCapture(e.pointerId))slide(e)})
  api.on(sheet,'keydown',e=>{
    const v={ArrowRight:control+.04,ArrowUp:control+.04,ArrowLeft:control-.04,ArrowDown:control-.04,Home:0,End:1}[e.key]
    if(typeof v==='number'){e.preventDefault();move(v)}
  })
  function seek(t){clock=t;paint()}
  return {seek,play(){api.tween(p.duration,seek)}}
}
