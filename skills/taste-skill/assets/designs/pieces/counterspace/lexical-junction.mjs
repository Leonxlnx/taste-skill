export const meta={
  id:'lexical-junction',title:'Lexical junction',kind:'text',
  tags:['crossword','shared letter','rotation','kinetic typography'],
  use:'Lock two words on a common letter and rotate their reading directions around that joint.',
  interaction:'Tap or press Enter to turn the words. Arrow keys move the joint a quarter turn.',
  ratio:1.16,defaults:{text:'SLOW DOWN',font:'Space Grotesk, Arial, sans-serif',paper:'#ebe762',ink:'#171715',accent:'#d21d46',duration:3750}
}

export function mount(root,p,api){
  const copy=String(p.text??'').trim()||meta.defaults.text
  const splitter=Intl.Segmenter?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null
  const split=s=>splitter?Array.from(splitter.segment(s),v=>v.segment):Array.from(s)
  const words=copy.split(/\s+/u)
  let a=split(words[0]),b=split(words.slice(1).join(' '))
  if(!b.length&&a.length>1)b=a.splice(Math.ceil(a.length/2))
  const pack=a=>{
    const groups=[],step=Math.ceil(a.length/24)
    for(let i=0;i<a.length;i+=step)groups.push(a.slice(i,i+step).join(''))
    return groups
  }
  a=pack(a);b=pack(b)
  let i=Math.floor(a.length/2),j=Math.ceil(b.length/2),cost=Infinity
  for(let u=0;u<a.length;u++)for(let v=0;v<b.length;v++){
    if(a[u]!==b[v]||!a[u].trim())continue
    const d=Math.abs(2*u-a.length+1)+Math.abs(2*v-b.length+1)
    if(d<cost){i=u;j=v;cost=d}
  }
  const shared=Number.isFinite(cost)
  api.css('button,svg{display:block;width:100%;height:100%}button{border:0;background:none;cursor:pointer;padding:0}button:focus-visible{outline-offset:-6px}text{font-family:var(--font);font-weight:700;font-size:200px;white-space:pre}')
  const control=api.el('button',{type:'button','aria-label':copy+' — rotate around the shared letter'},root)
  const svg=api.svg('svg',{'aria-hidden':'true',preserveAspectRatio:'none'},control)
  const carrier=api.svg('g',{},svg),glyphs=[]
  for(const [arm,line] of [a,b].entries())line.forEach((text,index)=>{
    if(arm&&shared&&index===j)return
    const hub=!arm&&index===i
    const glyph=api.svg('text',{fill:hub?p.accent:p.ink},carrier,text)
    const distance=arm?index-j+(!shared&&index>=j?1:0):index-i
    glyphs.push({text,arm,distance,glyph,hub})
  })
  let width=0,height=0,clock=0,unit=1
  const s=api.el('canvas').getContext('2d'),font='700 200px '+p.font
  function measure(){
    if(api.signal.aborted)return
    s.font=font;unit=1
    for(const g of glyphs){
      const m=s.measureText(g.text)
      g.w=m.actualBoundingBoxLeft+m.actualBoundingBoxRight
      g.h=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent
      unit=Math.max(unit,g.w,g.h)
      g.glyph.setAttribute('x',m.actualBoundingBoxLeft-g.w/2)
      g.glyph.setAttribute('y',m.actualBoundingBoxAscent-g.h/2)
    }
    seek(clock)
  }
  function seek(t){
    clock=t
    if(!width||!height)return
    // Motion dwells at each readable axis, with individual glyphs kept upright.
    const sector=Math.floor(t*4),u=t*4-sector,s=u*u*(3-2*u)
    const angle=(sector+s)*Math.PI/2,free=Math.sin(Math.PI*s)**2
    let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity
    for(const g of glyphs){
      const theta=angle+g.arm*Math.PI/2
      const pitch=unit*(1.025+.32*free)
      const reach=pitch*g.distance
      const x=Math.cos(theta)*reach,y=Math.sin(theta)*reach
      const scale=g.hub?1.12+.32*free:1-.095*free
      const lead=.95+.05*Math.abs(Math.cos(theta))
      g.glyph.setAttribute('transform','translate('+x+' '+y+') scale('+(scale*lead)+' '+scale+')')
      x0=Math.min(x0,x-g.w*scale/2);x1=Math.max(x1,x+g.w*scale/2)
      y0=Math.min(y0,y-g.h*scale/2);y1=Math.max(y1,y+g.h*scale/2)
    }
    const sw=Math.max(1,x1-x0),sh=Math.max(1,y1-y0)
    const scale=Math.min(width*.865/sw,height*.866/sh)
    const kx=Math.min(scale*1.35,width*.865/sw),ky=Math.min(scale*1.2,height*.866/sh)
    carrier.setAttribute('transform','translate('+width/2+' '+height/2+') scale('+kx+' '+ky+') translate('+(-(x0+x1)/2)+' '+(-(y0+y1)/2)+')')
  }
  function play(){api.tween(p.duration,seek)}
  api.on(control,'click',play)
  api.on(control,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return
    api.stop();e.preventDefault()
    seek(((Math.round(clock*4)+(e.key==='ArrowRight'?1:-1)+4)%4)/4)
  })
  measure()
  api.resize((w,h)=>{width=w;height=h;svg.setAttribute('viewBox','0 0 '+Math.max(1,w)+' '+Math.max(1,h));seek(clock)})
  root.ownerDocument.fonts?.load(font,copy).then(measure,()=>{})
  return {seek,play}
}
