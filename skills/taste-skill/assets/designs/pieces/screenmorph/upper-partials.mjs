export const meta = {
  id:'upper-partials', title:'Upper partials', kind:'transition',
  tags:['audio','waveform','interference'],
  use:'Connect two sound works with an opening cut shaped by a travelling chord.',
  interaction:'A low vibration gathers overtones. The notes pull apart into two banks of fine lines as the new view opens.',
  ratio:1.75,
  defaults:{paper:'#0d1e26', ink:'#fcfff0', accent:'#deff68', frequency:3, duration:1590}
}

let serial=0
export function mount(root,p,api) {
  const {el,svg,from,to}=api
  const name='upper-partials-'+(++serial)
  api.css(`
    .soundboard,.insert,.wire{position:absolute;inset:0}
    .wire{pointer-events:none;width:100%;height:100%;fill:none}
  `)
  const board=el('div',{class:'soundboard'},root)
  board.appendChild(from)
  const cut=el('div',{class:'insert'},board)
  cut.appendChild(to)
  const wires=svg('svg',{class:'wire','aria-hidden':'true'},board)
  const banks=[-1,1].map(side=>{
    const bar=svg('g',{},wires)
    const paths=Array.from({length:10},(_,i)=>svg('path',{
      stroke:i===0?p.paper:i===1||i===6?p.accent:p.ink,
      opacity:i<=2?1:1-.055*i
    },bar))
    return {bar,paths,side}
  })
  const defs=svg('defs',{},svg('svg',{width:0,height:0,'aria-hidden':'true'},root))
  const f=svg('filter',{id:name,x:0,y:0,filterUnits:'userSpaceOnUse','color-interpolation-filters':'sRGB'},defs)
  const map=svg('feImage',{result:'note',y:0,preserveAspectRatio:'none'},f)
  const playhead=svg('feDisplacementMap',{in:'SourceGraphic',in2:'note',xChannelSelector:'R',yChannelSelector:'G'},f)
  const freq=Math.max(.5,Math.min(7,Number(p.frequency)||3))
  const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
  let w=1,h=1,last=0

  // Two frame widths of audio. Translate the lookup strip instead of
  // uploading a new texture for every sample of the playhead.
  function score(){
    const score=el('canvas')
    score.width=560;score.height=45
    const g=score.getContext('2d'),texture=g.createImageData(560,45)
    const sin=Math.sin
    for(let i=0;i<560;i++){
      const x=(i+.5)/280
      const beat=2*Math.PI*freq*x
      const envelope=.64+.36*sin(Math.PI*(2.85*x-.56))
      const sound=envelope*(.66*sin(beat)+.23*sin(beat*2.02+2.6*x)+.11*sin(beat*4.06))
      for(let j=0;j<45;j++){
        const y=(j+.5)/45
        const k=4*(i+560*j)
        texture.data[k]=127.5
        texture.data[k+1]=127.5+127.5*sound*sin(Math.PI*y)
        texture.data[k+3]=255
      }
    }
    g.putImageData(texture,0,0)
    f.setAttribute('width',w)
    f.setAttribute('height',h)
    map.setAttribute('width',2*w)
    map.setAttribute('height',h)
    map.setAttribute('href',score.toDataURL())
  }

  function seek(t){
    last=t
    from.inert=t>=.5
    to.inert=t<.5
    cut.style.pointerEvents=to.inert?'none':'auto'
    from.style.opacity=t===1?'0':'1'
    cut.style.opacity=t===0?'0':'1'
    if(!t||t===1){
      board.style.filter=board.style.transform=cut.style.clipPath='none'
      to.style.transform=from.style.transform='none'
      cut.style.background='transparent'
      wires.style.visibility='hidden'
      return
    }
    const pulse=ease(t/.27)*ease((1-t)/.255)
    const power=pulse*(.84+.16*Math.cos((t-.38)*16))
    const gap=ease((t-.168)/.7)
    const edge=h*.5*(1-gap)
    const thick=Math.max(.54,Math.min(w,h)*.0023)
    const travel=.18*t+.82*ease(t)
    map.setAttribute('x',-w*(.03+.94*travel))
    playhead.setAttribute('scale',.555*h*power)
    board.style.filter='url(#'+name+')'
    board.style.transform='scaleX('+(1+.016*pulse)+')'
    cut.style.background='var(--paper)'
    cut.style.clipPath=gap===1?'none':'inset('+edge+'px 0)'
    to.style.transform='scaleY('+(1+.41*(1-gap))+')'
    from.style.transform='scaleY('+(1+.135*pulse)+')'
    wires.style.visibility='visible'
    wires.style.opacity=String(ease(t/.13)*ease((.97-t)/.17))
    for(const {bar,paths,side} of banks){
      bar.setAttribute('transform','translate(0 '+(h/2+side*(gap*h/2))+')')
      paths.forEach((path,i)=>{
        const lift=Math.max(0,i-2)/7
        const y=side*power*(.097*h*lift**1.55)
        const arc=side*power*h*.06*lift*Math.sin(t*13+i*.22)
        path.setAttribute('d','M-1 '+y+'Q'+(w*.46)+' '+(y+arc)+' '+(w+1)+' '+y)
        path.setAttribute('stroke-width',thick*(i===0?9:i===1?5:i===2?1.8:1))
      })
    }
  }
  api.resize((a,b)=>{
    w=Math.max(a,1);h=Math.max(b,1)
    score()
    seek(last)
  })
  return {seek,play:()=>api.tween(p.duration,seek)}
}
