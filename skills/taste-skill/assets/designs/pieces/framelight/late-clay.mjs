export const meta={
  id:'late-clay',title:'Late clay',kind:'component',
  tags:['tennis','sunlight','shadow','diptych'],
  use:'Pair two outdoor sports photographs in the last light on a clay court.',
  interaction:'Swing the racket shadow or select a stroke. Left and right keys change ends.',
  ratio:1.55,
  defaults:{paper:'#edb557',ink:'#321c13',accent:'#fff2d6',font:'Newsreader, Georgia, serif',
    images:['@motion/4','@motion/6'],strokes:['Serve','Return'],duration:1420}
}
export function mount(root,p,api){
  api.css(`
   .clay{position:absolute;inset:0;cursor:grab;user-select:none;touch-action:pan-y pinch-zoom}
   .clay:active{cursor:grabbing}
   .chalk,.shadow{position:absolute;inset:0;pointer-events:none}
   .chalk{width:100%;height:100%;stroke:var(--accent);opacity:.84;fill:none;stroke-width:6}
   .print{position:absolute;overflow:hidden;pointer-events:none}
   .print img{width:100%;height:100%;object-fit:cover;position:absolute;inset:0}
   .shadow{width:100%;height:100%;mix-blend-mode:multiply;overflow:visible}
   .type{position:absolute;display:flex;align-items:baseline;left:6.5%;bottom:3.3%;width:87%;gap:3.8cqw}
   button{position:relative;cursor:pointer;background:none;padding:.13em .03em .05em;border:0;line-height:1.05;letter-spacing:-.05em;max-width:60%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
   button[aria-pressed=false]{opacity:.71}
   button:hover,button:focus-visible{opacity:1;text-decoration:underline;text-decoration-thickness:.03em;text-underline-offset:.1em}
   @container (max-aspect-ratio:1/1){.type{bottom:6%;gap:6cqw}}
  `)
  const {el,on,svg}=api
  const court=el('div',{class:'clay'},root)
  const chalk=svg('svg',{class:'chalk',viewBox:'0 0 1000 675',preserveAspectRatio:'none','aria-hidden':true},court)
  svg('path',{d:'M189 -10L1080 511 M604 232L1120 94'},chalk)
  const print=el('div',{class:'print','aria-hidden':true},court)
  const shots=[0,1].map(i=>el('img',{src:p.images[i%p.images.length],alt:'',draggable:false},print))
  shots[0].style.objectPosition='60% 48%'
  shots[1].style.objectPosition='49% 62%'
  const shade=svg('svg',{class:'shadow','aria-hidden':true},court)
  const shadow=svg('g',{fill:'var(--ink)',stroke:'var(--ink)','stroke-linejoin':'round','stroke-linecap':'round'},shade)
  const hoop=svg('g',{fill:'none'},shadow)
  svg('ellipse',{cx:0,cy:0,rx:149,ry:213,'stroke-width':15},hoop)
  // End every individual string on the ellipse, with tighter spacing near the throat.
  let mesh=''
  for(let k=-8;k<=8;k++){
    const x=k*16,y=213*Math.sqrt(1-(x/149)**2)
    mesh+='M'+x+' '+(-y)+'V'+y
  }
  for(let k=-11;k<=11;k++){
    const y=k*18,x=149*Math.sqrt(1-(y/213)**2)
    mesh+='M'+(-x)+' '+y+'H'+x
  }
  svg('path',{d:mesh,'stroke-width':2.8},hoop)
  svg('path',{d:'M-92 168 Q-34 233 -13 334 L-11 360 M91 168 Q36 231 13 334 L11 360','stroke-width':17},hoop)
  svg('path',{d:'M-21 319L21 319L26 527L34 537L34 560L-34 560L-34 537L-25 527Z'},shadow)
  svg('path',{d:'M-13 532 Q-32 574 -91 626 L-183 786 L-58 807 L67 655 Q85 612 47 519 Q43 492 19 481 L18 524Z'},shadow)
  const names=el('div',{class:'type',role:'group','aria-label':'Change ends'},court)
  const buttons=meta.defaults.strokes.map((fallback,i)=>{
    const node=el('button',{type:'button'},names,String(p.strokes?.[i]||fallback))
    on(node,'click',()=>swing(i))
    return node
  })
  let w=1,h=1,pos=0,index=0,grab
  const clamp=x=>Math.max(0,Math.min(1,x))
  const smooth=x=>x*x*(3-2*x)
  function draw(q){
    pos=q
    const vertical=w<h,arc=Math.sin(q*Math.PI),k=smooth(q)
    const X=w*((vertical?.733:.777)-k*.52),Y=h*((vertical?.59:.398)+arc*.072+k*.037)
    const span=Math.min(w*(vertical?.00137:.00094),h*.00146)
    shadow.setAttribute('transform','translate('+X+' '+Y+') rotate('+(-39+k*84)+') skewX(-11) scale('+(span*.9)+' '+span+')')
    shade.style.filter='blur('+(span*(1.55+arc*2.35))+'px)'
    shade.style.opacity=.52+.088*arc
    const W=w*((vertical?.758:.572)+.173*arc)
    const H=h*((vertical?.564:.66)+.066*arc)
    const left=.068*w+(w*.864-W)*k
    Object.assign(print.style,{left:left+'px',width:W+'px',height:H+'px',top:(h*(vertical?.064:.078))+'px'})
    const edge=(1-k)*134-17
    shots[1].style.clipPath='polygon('+(edge+17)+'% 0,100% 0,100% 100%,'+(edge-17)+'% 100%)'
    shots[0].style.transform='scale('+(1+.15*k)+') translateX('+(-4*k)+'%)'
    shots[1].style.transform='scale('+(1+.09*(1-k))+')'
    buttons.forEach((b,i)=>{
      const strength=i?k:1-k
      const em=Math.min(w*(vertical?.157:.129),h*.172)*(.49+.51*strength)
      b.style.fontSize=Math.min(em,w*(1.06+.33*strength)/Math.max(1,b.textContent.length))+'px'
      b.setAttribute('aria-pressed',String(i===Math.round(k)))
    })
  }
  api.resize((W,H)=>{w=W||1;h=H||1;draw(pos)})
  function commit(i){
    if(i===index)return
    index=i
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function swing(i){
    const from=pos
    commit(i)
    api.tween(p.duration*(.28+.58*Math.abs(i-from)),t=>draw(from+(i-from)*smooth(t)))
  }
  on(court,'keydown',e=>{
    if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return
    const i=Number(e.key==='ArrowRight')
    e.preventDefault();buttons[i].focus({preventScroll:true});swing(i)
  })
  on(court,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||names.contains(e.target))return
    api.stop();grab={id:e.pointerId,x:e.clientX,q:pos};court.setPointerCapture(e.pointerId)
  })
  on(court,'pointermove',e=>{
    if(grab?.id===e.pointerId)draw(clamp(grab.q+(grab.x-e.clientX)/(.57*w)))
  })
  on(court,'pointerup',e=>{
    if(grab?.id!==e.pointerId)return
    const dx=grab.x-e.clientX
    grab=null;swing(Math.abs(dx)<6?1-index:Math.round(clamp(pos+Math.sign(dx)*.215)))
  })
  on(court,'pointercancel',()=>{if(grab){grab=null;swing(index)}})
  function seek(t){draw(t);index=Math.round(t)}
  function play(){api.tween(p.duration,t=>{draw(smooth(t));commit(Math.round(pos))})}
  return {seek,play}
}
