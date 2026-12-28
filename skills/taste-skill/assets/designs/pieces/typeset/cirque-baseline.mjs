export const meta={
  id:'cirque-baseline',title:'Cirque baseline',kind:'text',
  tags:['editorial','arc','serif','orbit'],
  use:'Cast a magazine name around a moving disc, then open the curve into a masthead.',
  interaction:'Scrub to vary the radius or replay to release the letters.',
  ratio:1.55,
  defaults:{text:'Cirque',font:'Instrument Serif, Georgia, serif',paper:'#10352f',ink:'#fff5da',accent:'#fa492e',duration:2510}
}

export function mount(root,p,api){
  const word=String(p.text??'').trim()||meta.defaults.text
  const canvas=api.el('canvas',{role:'img','aria-label':word},root)
  api.css('canvas{position:absolute;inset:0;width:100%;height:100%;background:var(--paper)}')
  const c=canvas.getContext('2d')
  const font='400 190px '+p.font
  const clamp=x=>Math.max(0,Math.min(1,x))
  const ease=x=>(x=clamp(x),x*x*(3-2*x))
  const parts=globalThis.Intl?.Segmenter
    ?Array.from(new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(word),g=>g.segment)
    :Array.from(word)
  const glyphs=[]
  const stride=Math.ceil(parts.length/60)||1
  for(let i=0;i<parts.length;i+=stride)glyphs.push({s:parts.slice(i,i+stride).join('')})
  let t=api.reduced?1:.425,advance,H,asc
  function measure(){
    c.font=font
    const m=c.measureText(word)
    advance=Math.max(1,m.width)
    asc=m.actualBoundingBoxAscent
    H=Math.max(1,asc+m.actualBoundingBoxDescent)
    let prefix=''
    for(const g of glyphs){
      prefix+=g.s
      g.w=c.measureText(g.s).width
      g.mid=c.measureText(prefix).width-g.w/2-advance/2
    }
    seek(t)
  }
  function seek(progress){
    t=clamp(progress)
    if(!advance)return
    const {width,height}=canvas
    c.clearRect(0,0,width,height)
    const unwind=ease((t-.155)/.645)
    const settle=ease((t-.66)/.285)
    const theta=(1-unwind)*Math.PI*1.52-.241*Math.sin(settle*Math.PI)
    const pitch=(-.66+.79*ease(t/.45))*(1-ease((t-.41)/.438))
    const L=advance+(1-unwind)*Math.max(advance*.3,H*2.7)
    const bend=theta/L
    const middle=Math.abs(bend)<.00001?0:(1-Math.cos(theta/2))/(2*bend)
    const sweep=Math.abs(theta)>.001?2*Math.sin(Math.min(Math.PI,Math.abs(theta))/2)/Math.abs(bend):L
    const wide=sweep+H*Math.min(1,Math.abs(theta)*.5)
    const high=2*Math.abs(middle)+H
    const scale=Math.min(.867*width/(wide*Math.cos(pitch)+high*Math.abs(Math.sin(pitch))),
      .787*height/(high*Math.cos(pitch)+wide*Math.abs(Math.sin(pitch))))
    c.save()
    c.translate(width/2,height/2)
    c.scale(scale,scale)
    c.rotate(pitch)
    const ball=ease((t-.035)/.788)
    const radius=Math.min(.16*L,.385*high)*(1-ease((t-.559)/.31))
    if(radius>0){
      c.beginPath()
      c.arc((ball-.43)*.71*advance,high*(.18*Math.cos(Math.PI*2*ball)+.037),radius,0,Math.PI*2)
      c.fillStyle=p.accent
      c.fill()
    }
    c.fillStyle=p.ink
    if(t>=.945)c.fillText(word,-advance/2,asc-H/2)
    else for(const g of glyphs){
      const d=g.mid*L/advance
      const a=bend*d
      const x=Math.abs(bend)<1e-8?d:Math.sin(a)/bend
      const y=Math.abs(bend)<1e-8?0:(1-Math.cos(a))/bend-middle
      c.save()
      c.translate(x,y)
      c.rotate(a)
      c.fillText(g.s,-g.w/2,asc-H/2)
      c.restore()
    }
    c.restore()
  }
  api.resize((w,h)=>{
    const d=Math.min(2,globalThis.devicePixelRatio||1,2400/Math.max(1,w,h))
    canvas.width=Math.max(1,Math.round(w*d))
    canvas.height=Math.max(1,Math.round(h*d))
    measure()
  })
  root.ownerDocument.fonts?.load(font,word).then(()=>{if(!api.signal.aborted)measure()}).catch(()=>{})
  return {seek,play:()=>api.tween(p.duration,seek)}
}
