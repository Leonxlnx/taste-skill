export const meta={
  id:'filter-duet',title:'Filter duet',kind:'text',
  tags:['translucency','overlap','orbit','colour'],
  use:'Join the two parts of an identity with an orbit of translucent letterforms.',
  interaction:'Turn the words around each other by dragging or using the arrows. Tap or press Enter to exchange their places.',
  ratio:1.55,
  defaults:{text:'TWIN\nTONE',paper:'#fcf8f0',ink:'#1161dc',accent:'#fa443e',font:'Unbounded, Arial, sans-serif',duration:3800}
}

export function mount(root,p,api){
  const copy=String(p.text??'').trim()||'TWIN\nTONE'
  function divide(){
    const cuts=Array.from(copy.matchAll(/\s+/g),m=>m.index)
    if(cuts.length){
      const cut=copy.includes('\n')?copy.indexOf('\n'):cuts.reduce((a,b)=>Math.abs(a-copy.length/2)<Math.abs(b-copy.length/2)?a:b)
      return [copy.slice(0,cut),copy.slice(cut)].map(v=>v.trim().replace(/\s+/g,' '))
    }
    const parts=typeof Intl.Segmenter==='function'?Array.from(new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(copy),s=>s.segment):[copy]
    if(parts.length<2)return [copy,copy]
    const halfway=Math.ceil(parts.length/2)
    return [parts.slice(0,halfway).join(''),parts.slice(halfway).join('')]
  }
  api.css('button{display:block;width:100%;height:100%;background:var(--paper);padding:0;border:0;cursor:grab;touch-action:pan-y}button:active{cursor:grabbing}button:focus-visible{outline:2px solid var(--ink);outline-offset:-4px}svg{display:block;width:100%;height:100%;overflow:visible;isolation:isolate}text{font-family:var(--font);font-size:160px;font-weight:840;letter-spacing:-.043em;mix-blend-mode:multiply;user-select:none;unicode-bidi:plaintext}')
  const dial=api.el('button',{type:'button','aria-label':copy+' — turn the colour filters'},root)
  const svg=api.svg('svg',{'aria-hidden':'true'},dial)
  const layers=divide().map((line,i)=>api.svg('text',{fill:i?p.accent:p.ink},svg,line))
  const tau=Math.PI*2
  let bounds,w,h,angle=.28
  function measure(width,height){
    if(!width||!height)return
    w=width;h=height
    svg.setAttribute('viewBox','0 0 '+w+' '+h)
    bounds=layers.map(layer=>layer.getBBox())
    rotate(angle)
  }
  function rotate(a){
    angle=a
    if(!bounds)return
    const [one,two]=bounds
    const sx=Math.sin(a),cy=Math.cos(a)
    const dx=.399*(one.width+two.width)*sx
    const dy=.285*(one.height+two.height)*cy
    // Reframe the union continuously. At a quarter turn the two lines become
    // a single setting, still touching at the outermost coloured strokes.
    const left=Math.min(-dx-one.width,dx-two.width)/2
    const right=Math.max(-dx+one.width,dx+two.width)/2
    const top=Math.min(-dy-one.height,dy-two.height)/2
    const bottom=Math.max(-dy+one.height,dy+two.height)/2
    const scale=Math.min(.87*w/Math.max(1,right-left),.824*h/Math.max(1,bottom-top))
    layers.forEach((layer,i)=>{
      const b=bounds[i],side=i?1 : -1
      const x=w/2+scale*(side*dx-right-left)/2
      const y=h/2+scale*(side*dy-bottom-top)/2
      const tilt=side*1.7*Math.sin(2*a)
      layer.setAttribute('transform','translate('+x+' '+y+') scale('+scale+') rotate('+tilt+') translate('+(-b.x-b.width/2)+' '+(-b.y-b.height/2)+')')
      const axis=side*.38+a
      layer.setAttribute('fill-opacity',String(.865+.135*Math.cos(axis)*Math.cos(axis)))
    })
  }
  const ease=t=>t*t*(3-2*t)
  function seek(t){rotate(.28+tau*(t*.35+.65*ease(t)))}
  function play(){api.tween(p.duration,seek)}
  let hold,moved=false,origin
  function polar(e){
    const rect=dial.getBoundingClientRect()
    return Math.atan2(e.clientX-rect.left-rect.width*.5,e.clientY-rect.top-rect.height*.5)
  }
  api.on(dial,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop()
    hold=polar(e)-angle;origin=[e.clientX,e.clientY];moved=false
    dial.setPointerCapture(e.pointerId)
  })
  api.on(dial,'pointermove',e=>{
    if(!dial.hasPointerCapture(e.pointerId))return
    if(Math.hypot(e.clientX-origin[0],e.clientY-origin[1])>3)moved=true
    if(moved)rotate(polar(e)-hold)
  })
  api.on(dial,'click',e=>{
    if(e.detail&&moved)return
    const from=angle
    api.tween(p.duration*.62,t=>rotate(from+Math.PI*ease(t)))
  })
  api.on(dial,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return
    api.stop();e.preventDefault()
    rotate(angle+(e.key==='ArrowRight' ? .09 : -.09))
  })
  api.resize(measure)
  const fonts=root.ownerDocument.fonts
  if(fonts&&!fonts.check('840 160px '+p.font,copy))fonts.load('840 160px '+p.font,copy).then(()=>{
    if(!api.signal.aborted)measure(root.clientWidth,root.clientHeight)
  }).catch(()=>{})
  return {seek,play}
}
