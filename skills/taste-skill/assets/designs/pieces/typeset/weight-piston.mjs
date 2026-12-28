export const meta={
  id:'weight-piston', title:'Weight piston', kind:'text',
  tags:['variable font','weight','compression','elastic'],
  use:'Send a compression wave through a heavy wordmark without changing its overall width.',
  interaction:'Scrub to move the pressure point or replay to release the type.',
  ratio:2,
  defaults:{text:'CRUSH',font:'Unbounded, Arial, sans-serif',paper:'#fac5de',ink:'#211322',accent:'#e22215',duration:1920}
}

export function mount(root,p,api){
  const text=String(p.text??'').trim()||meta.defaults.text
  const svg=api.svg('svg',{role:'img','aria-label':text,preserveAspectRatio:'none'},root)
  api.css('svg{position:absolute;inset:0;width:100%;height:100%;background:var(--paper)}text{font-family:var(--font);font-size:200px;font-kerning:none;white-space:pre}')
  const chars=globalThis.Intl?.Segmenter
    ?Array.from(new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(text),part=>part.segment)
    :Array.from(text)
  const length=Math.max(1,Math.ceil(chars.length/48))
  const groups=[]
  for(let i=0;i<chars.length;i+=length){
    const cluster=chars.slice(i,i+length).join('')
    const type=api.svg('text',{x:0,y:0,fill:p.ink,lengthAdjust:'spacingAndGlyphs','aria-hidden':'true'},svg,cluster)
    groups.push({cluster,type})
  }
  const font='850 200px '+p.font
  const ruler=root.ownerDocument.createElement('canvas').getContext('2d')
  const clamp=x=>Math.max(0,Math.min(1,x))
  const smooth=x=>(x=clamp(x),x*x*(3-2*x))
  let t=api.reduced?1:.315,width=0,height=0,inkHeight,baseline,line,cap
  function arrange(){
    if(!width||!height)return
    ruler.font=font
    ruler.fontKerning='none'
    const m=ruler.measureText(text)
    baseline=m.actualBoundingBoxAscent
    inkHeight=Math.max(1,baseline+m.actualBoundingBoxDescent)
    let total=0
    for(const g of groups){
      g.advance=Math.max(1,ruler.measureText(g.cluster).width)
      g.type.setAttribute('textLength',g.advance)
      g.mid=total+g.advance/2
      total+=g.advance
    }
    for(const g of groups)g.mid/=total
    line=Math.min(width*.94,height*.56*total/inkHeight)
    cap=Math.min(height*.405,line/total*inkHeight*1.65)
    seek(t)
  }
  function seek(progress){
    t=clamp(progress)
    if(!line)return
    // One slow heavy pulse rightwards, then a short rebound travelling left.
    const front=-.05+1.23*smooth(t/.69)
    const back=1.16-1.44*smooth((t-.475)/.49)
    const release=1-smooth((t-.73)/.23)
    let sum=0
    for(const g of groups){
      const push=Math.exp(-((g.mid-front)**2)/.033)*release
      const echo=Math.exp(-((g.mid-back)**2)/.026)*smooth((t-.49)/.1)*release
      const offset=(1-smooth(t/.61))*.31
      g.pressure=push
      g.weight=Math.round(850-625*push-165*echo)
      g.width=g.advance*(1-.685*push+.65*echo+offset*Math.sin(g.mid*6.28))
      g.stretch=1+1.04*push-.48*echo
      sum+=g.width
    }
    let x=(width-line)/2
    for(const g of groups){
      const cell=line*g.width/sum
      const sy=cap*g.stretch/inkHeight
      const y=height*.5+(baseline-inkHeight*.5)*sy
      g.type.setAttribute('transform','translate('+x+' '+y+') scale('+(cell/g.advance)+' '+sy+')')
      g.type.style.fontWeight=String(g.weight)
      g.type.style.fontVariationSettings='"wght" '+g.weight
      g.type.style.fill='color-mix(in srgb,var(--accent) '+(100*smooth((g.pressure-.025)/.66))+'%,var(--ink))'
      x+=cell
    }
  }
  api.resize((w,h)=>{
    width=w
    height=h
    svg.setAttribute('viewBox','0 0 '+Math.max(1,w)+' '+Math.max(1,h))
    arrange()
  })
  root.ownerDocument.fonts?.load(font,text).then(()=>{if(!api.signal.aborted)arrange()}).catch(()=>{})
  return {seek,play:()=>api.tween(p.duration,seek)}
}
