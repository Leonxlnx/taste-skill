export const meta={
  id:'spectrum-swing',title:'Spectrum swing',kind:'text',
  tags:['dispersion','spectrum','music','arc'],
  use:'Fan a record title into a spectrum with a movable optical centre.',
  interaction:'Touch the name to pivot the next fan there. Enter plays a full swing. The arrow keys move the pivot.',
  ratio:1.75,
  defaults:{
    text:'Stereo',paper:'#100f17',ink:'#fffdf2',accent:'#6948ed',
    spectrum:['#416cef','#3ab6de','#37c58c','#e5d94b','#fc8b41','#e34243'],
    font:'Archivo, Arial, sans-serif',duration:3300
  }
}

export function mount(root,p,api){
  const copy=String(p.text??'').trim()||'Stereo'
  const palette=[p.accent,...(Array.isArray(p.spectrum)?p.spectrum.slice(0,12):meta.defaults.spectrum)]
  const font='italic 900 190px '+p.font
  api.css('button{width:100%;height:100%;display:block;border:0;padding:0;background:transparent;cursor:crosshair}canvas{display:block;width:100%;height:100%}button:focus-visible{outline:2px solid var(--ink);outline-offset:-4px}')
  const button=api.el('button',{type:'button','aria-label':copy+' — move the spectral fan'},root)
  const canvas=api.el('canvas',{'aria-hidden':'true'},button)
  const c=canvas.getContext('2d')
  let w,h,sw,sh,plates=[],pivot=.07,progress=0
  function setPlates(width,height){
    if(!width||!height)return
    const scale=Math.min(2,1460/width,1200/height)
    w=canvas.width=Math.max(2,Math.round(width*scale))
    h=canvas.height=Math.max(2,Math.round(height*scale))
    c.font=font
    const lines=[]
    for(const paragraph of copy.split(/\n/)){
      let soFar=''
      for(const token of paragraph.trim().split(/\s+/)){
        const line=soFar?soFar+' '+token:token
        if(soFar&&c.measureText(line).width>Math.max(700,500*w/h)){lines.push(soFar);soFar=token}
        else soFar=line
      }
      if(soFar)lines.push(soFar)
    }
    const bounds=lines.map(s=>c.measureText(s))
    const row=Math.max(1,...bounds.map(m=>m.actualBoundingBoxAscent+m.actualBoundingBoxDescent))
    const widest=Math.max(1,...bounds.map(m=>m.actualBoundingBoxRight+m.actualBoundingBoxLeft))
    const total=row*(lines.length*1.09-.09)
    const k=Math.min(.805*w/widest,.493*h/total)
    sw=Math.ceil(widest*k)+6
    sh=Math.ceil(total*k)+6
    plates=palette.concat(p.ink).map(colour=>{
      const sheet=api.el('canvas')
      sheet.width=sw;sheet.height=sh
      const g=sheet.getContext('2d')
      g.translate(sw/2,3)
      g.scale(k,k)
      g.fillStyle=colour
      g.font=font
      bounds.forEach((b,i)=>g.fillText(lines[i],.5*(b.actualBoundingBoxLeft-b.actualBoundingBoxRight),(1+1.09*i)*row-b.actualBoundingBoxDescent))
      return sheet
    })
    seek(progress)
  }
  function seek(t){
    progress=t
    if(!w)return
    const a=2*Math.PI*t
    const spread=Math.cos(a)*(.92+.08*Math.cos(2*a))
    const axis=(pivot-.5)*sw
    const radius=sw/2+Math.abs(axis)
    const theta=Math.min(.48,.436*h/Math.max(radius,1),.2*w/Math.max(sh,1))
    // Offset the whole name by half the fan's travel to keep its optical mass centred.
    const counter=-Math.sign(spread)*.53*theta*Math.pow(Math.abs(spread),.78)
    const y=h*.5
    c.clearRect(0,0,w,h)
    const paint=(image,angle)=>{
      const x=Math.cos(angle),z=Math.sin(angle)
      c.setTransform(x,z,-z,x,w/2+axis,y)
      c.drawImage(image,-sw/2-axis,-sh/2)
    }
    // Each interval has a distinct leading lip. Subdividing just the interval
    // sweeps a solid spectral band through the counters without motion blur.
    for(let i=palette.length-1;i>=0;i--){
      const far=(i+1)/palette.length
      const near=i/palette.length
      const steps=Math.max(1,Math.min(7,Math.ceil(Math.abs(spread)*theta*radius/7/palette.length)))
      for(let j=0;j<steps;j++){
        const f=near+(far-near)*(1-j/steps)
        paint(plates[i],counter+theta*spread*f)
      }
    }
    paint(plates[palette.length],counter)
    c.resetTransform()
  }
  function play(){api.tween(p.duration,seek)}
  api.on(button,'click',e=>{
    if(e.detail){
      const box=button.getBoundingClientRect()
      pivot=Math.min(.99,Math.max(.01,.5+((e.clientX-box.left)/box.width-.5)*w/sw))
    }
    if(api.reduced)seek(progress<.25 ? .5 : 0)
    else play()
  })
  api.on(button,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return
    api.stop();e.preventDefault()
    pivot=Math.max(0,Math.min(1,pivot+(e.key==='ArrowRight' ? .09 : -.09)))
    seek(progress)
  })
  api.resize(setPlates)
  const fonts=root.ownerDocument.fonts
  if(fonts&&!fonts.check(font,copy))fonts.load(font,copy).then(()=>{
    if(!api.signal.aborted)setPlates(root.clientWidth,root.clientHeight)
  }).catch(()=>{})
  return {seek,play}
}
