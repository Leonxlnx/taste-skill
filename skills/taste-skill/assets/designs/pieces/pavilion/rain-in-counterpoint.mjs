export const meta={
  id:'rain-in-counterpoint',title:'Rain in counterpoint',kind:'component',
  tags:['woodblock','angle','comparison','typography'],
  use:'Compare the steepness of the rain in two of Hiroshige’s prints.',
  interaction:'Pull the slant of the lettering sideways or choose a print. Home balances the pair.',
  ratio:1.62,defaults:{
    paper:'#192e50',ink:'#f6f3e5',accent:'#c9dfef',font:'"Instrument Serif",Georgia,serif',
    images:['@woodcut/6','@woodcut/1'],word:'Rain',titles:['Shōno','Atake'],dates:['1833','1857'],
    descriptions:['Driving Rain at Shōno','Sudden Shower over Shin-Ōhashi Bridge and Atake'],duration:2950}
}
export function mount(root,p,api) {
  api.css(`
    .weather{position:absolute;inset:0;touch-action:pan-y;cursor:ew-resize;user-select:none;overflow:hidden}
    .weather:focus-visible{outline-offset:-5px;outline-color:var(--ink)}
    .print{position:absolute;inset:0;overflow:hidden}
    img{pointer-events:none;position:absolute;max-width:none;transform-origin:50% 50%}
    .channel{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
    .letter{position:absolute;left:0;top:0;transform-origin:0 50%;line-height:.98;color:var(--ink);letter-spacing:-.048em;white-space:nowrap;pointer-events:none}
    .work{position:absolute;bottom:0;background:var(--paper);color:var(--accent);border:0;cursor:pointer;padding:1.8cqh 2.4cqw 2cqh;display:flex;align-items:baseline;gap:1.4cqw;max-width:40%;white-space:nowrap;font-size:min(3.55cqw,6.1cqh);line-height:1;letter-spacing:-.02em}
    .work.left{left:0}.work.right{right:0}
    .work span{font:500 .47em Manrope,Arial,sans-serif;letter-spacing:.01em}
    .work:hover,.work[aria-pressed=true]{color:var(--ink)}
    .work:hover .place,.work[aria-pressed=true] .place{text-decoration:underline;text-underline-offset:.12em}
    .work .place{font:inherit;overflow:hidden;text-overflow:ellipsis}
    .work:focus-visible{outline-offset:-4px}
    @container(max-aspect-ratio: 1/1){.work{font-size:min(6.7cqw,6cqh);gap:2.2cqw;padding:2.3cqw 3.75cqw 3cqw}}
  `)
  const weather=api.el('div',{class:'weather',role:'slider',tabindex:'0','aria-label':'Compare the slant of the rain','aria-valuemin':'-1','aria-valuemax':'1'},root)
  const prints=[0,1].map(i=>{
    const crop=api.el('div',{class:'print'},weather)
    const img=api.el('img',{src:p.images[i%p.images.length]||null,alt:p.descriptions[i]||'',draggable:'false'},crop)
    const choice=api.el('button',{class:'work '+(i?'right':'left'),type:'button','aria-label':p.descriptions[i]||p.titles[i]||'Choose print'},root)
    api.el('div',{class:'place'},choice,p.titles[i]||meta.defaults.titles[i])
    api.el('span',{},choice,p.dates[i])
    api.on(choice,'click',()=>pick(target===i*2-1?0:i*2-1))
    return {crop,img,choice}
  })
  const axis=api.svg('svg',{class:'channel','aria-hidden':'true'},weather)
  const rain=api.svg('g',{stroke:'var(--accent)','stroke-width':.85},axis)
  const lines=Array.from({length:28},(_,i)=>api.svg('line',{opacity:[.62,.24,.46,.88][i%4]},rain))
  const letters=api.el('div',{class:'letter','aria-hidden':'true'},weather,p.word)
  let W=1,H=1,state=0,target=0,grab=null
  function move(q){
    state=q
    const strength=Math.abs(q),tall=W<H
    // A mobile hinge changes both the width of the proofs and the direction of their engraved rain lines.
    const center=W*(.51-(tall?.206:.238)*q)
    const slant=Math.min((.327-.197*q)*H,W*(.347-.075*strength))
    const breadth=Math.min(W*(tall?.27:.235),H*.407)*(1-.45*strength)
    const top=center+slant/2, bottom=center-slant/2
    prints.forEach(({img,crop,choice},i)=>{
      const x=top+(i?1:-1)*breadth*.5,y=bottom+(i?1:-1)*breadth*.5
      crop.style.clipPath=i?`polygon(${x}px 0,100% 0,100% 100%,${y}px 100%)`:`polygon(0 0,${x}px 0,${y}px 100%,0 100%)`
      const ratio=i?1075/1600:1600/1068
      const width=i?W-y:x
      const height=Math.max(H*1.16,width*1.17/ratio)
      const w=height*ratio
      const left=i?W-width*.5-w*.49:width*.5-w*.438
      const shift=i?.629:.543
      const a=i?.132:.52
      const skew=Math.atan(slant/H)-Math.atan(a)
      const angle=skew*.33*(1-strength)
      Object.assign(img.style,{
        width:w+'px',height:height+'px',
        left:Math.max((i?W:width)-w*.935,Math.min((i?y:0)-w*.065,left))+'px',
        top:Math.max(H-height*.923,Math.min(-height*.08,H*.52-height*shift))+'px',
        transform:`rotate(${angle}rad) scale(${1.047+.135*Math.sin(Math.PI*strength)})`
      })
      choice.setAttribute('aria-pressed',String((i===0?-q:q)>.5))
    })
    const angle=Math.atan2(-H,slant)
    const length=Math.hypot(H,slant)
    const type=Math.min(breadth*.86,length*1.45/Math.max(1,String(p.word).length))
    letters.style.fontSize=type+'px'
    letters.style.transform=`translate(${center}px,${H/2-type*.49}px) rotate(${angle}rad) translate(-50%,-.038em)`
    lines.forEach((line,i)=>{
      const side=i<14?-1:1,order=i%14
      const d=side*breadth*(.485-order*.009)
      const length=(1.03-(order%6)*.093)*H
      const y1=order<2?0:((order*59%19)/19-.21)*H+q*H*.27
      const y2=order<2?H:y1+length
      line.setAttribute('x1',top+d-y1*slant/H)
      line.setAttribute('x2',top+d-y2*slant/H)
      line.setAttribute('y1',y1);line.setAttribute('y2',y2)
    })
    weather.setAttribute('aria-valuenow',q.toFixed(2))
    weather.setAttribute('aria-valuetext',q<-.45?p.descriptions[0]:q>.45?p.descriptions[1]:'Both prints')
  }
  function pick(q){
    const from=state
    target=q
    api.tween(.28*p.duration*Math.max(.27,Math.sqrt(Math.abs(q-from))),t=>move(from+(q-from)*t*t*(3-2*t)))
    if(q!==0)root.dispatchEvent(new CustomEvent('select',{detail:{index:q<0?0:1},bubbles:true,composed:true}))
  }
  api.on(weather,'pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return
    api.stop();grab={id:e.pointerId,x:e.clientX,q:state}
    weather.setPointerCapture(e.pointerId)
  })
  api.on(weather,'pointermove',e=>{
    if(e.pointerId!==grab?.id)return
    move(Math.max(-1,Math.min(1,grab.q-(e.clientX-grab.x)/Math.max(1,W*.29))))
  })
  api.on(weather,'pointerup',e=>{
    if(e.pointerId!==grab?.id)return
    const x=(e.clientX-weather.getBoundingClientRect().left)/W
    const tap=Math.abs(e.clientX-grab.x)<4
    grab=null
    pick(tap?(target?0:x<.5?-1:1):Math.round(state))
  })
  api.on(weather,'lostpointercapture',()=>{if(grab){grab=null;pick(target)}})
  api.on(weather,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight','Escape','Home'].includes(e.key))return
    e.preventDefault();pick(e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0)
  })
  api.resize((w,h)=>{W=w;H=h;move(state)})
  function seek(t){
    const u=t<.44?-Math.min(1,t/.35):Math.min(1,(t-.44)/.56)
    const q=t<.44?-Math.sin(-u*Math.PI/2):-Math.cos(u*Math.PI)
    target=Math.round(q);move(q)
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
