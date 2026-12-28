export const meta={
  id:'orve-expansion',title:'Steel over neoprene',kind:'layout',brand:'Orvé',role:'chooser',
  parts:['concertina-steel'],ratio:1.55,tags:['horology','bracelet','wrist','fit'],
  use:'Try the Cap 39’s steel expansion bracelet against a bare wrist and two wetsuit thicknesses.',
  interaction:'Pull along the links or use the arrow keys to set a wrist size. Choose a sleeve thickness to see the extra reach of the twenty links.',
  defaults:{brandName:'Orvé',paper:'#641c2a',ink:'#fff5ed',accent:'#becdd0',font:'Newsreader, Georgia, serif',wrist:172,duration:3500}
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .steel,.pull{position:absolute;inset:0}
    .steel{pointer-events:none}
    .pull{cursor:grab;touch-action:pan-y;user-select:none;outline-offset:-5px}
    .pull:active{cursor:grabbing}
    .measure,.fit{position:absolute;display:flex;flex-direction:column;pointer-events:none}
    .measure{top:5.4%;left:4.6%;gap:2.2cqh}
    p{margin:0}
    .instruction{font:450 min(1.47cqw,2.38cqh)/1.2 Archivo,Arial,sans-serif;letter-spacing:-.01em}
    .wrist{display:flex;align-items:baseline;gap:.07em;margin-left:-.035em;font:380 min(14.3cqw,21cqh)/.86 var(--font);letter-spacing:-.067em;font-variant-numeric:lining-nums tabular-nums}
    .unit{font-size:.405em;letter-spacing:-.04em}
    .fit{bottom:5.7%;right:4.6%;align-items:flex-end;gap:1.2cqh}
    .reach{font:415 min(2.27cqw,3.8cqh)/1.14 var(--font);letter-spacing:-.029em;white-space:nowrap}
    .allowance{font:425 min(1.19cqw,1.97cqh)/1.2 Archivo,Arial,sans-serif}
    .allowance:empty{display:none}
    .options{display:flex;align-items:center;gap:min(2.1cqw,3.8cqh);pointer-events:auto}
    button{position:relative;font:470 min(1.38cqw,2.32cqh)/1.2 Archivo,Arial,sans-serif;text-align:center;padding:.7em 0;cursor:pointer;background:none;border:none}
    button::after{content:'';position:absolute;bottom:.28em;height:1.5px;left:0;right:0;background:currentColor;transform:scaleX(0)}
    button:hover{text-shadow:0 0 .025em currentColor}
    button[aria-pressed=true]::after{transform:scaleX(1)}
    @container (max-aspect-ratio:1/1){
      .measure{left:6.5%;top:5.5%;gap:2cqh}
      .instruction{font-size:min(3.9cqw,2.3cqh)}
      .wrist{font-size:min(28cqw,17cqh)}
      .fit{right:6.5%;bottom:5%;gap:1.7cqh}
      .reach{font-size:min(5.35cqw,2.95cqh)}
      .allowance{font-size:min(3.43cqw,1.88cqh)}
      button{font-size:min(3.98cqw,2.5cqh)}
      .options{gap:min(5.3cqw,3.4cqh)}
    }
    @container (min-aspect-ratio:7/10) and (max-aspect-ratio:1/1){
      .measure{left:5%;top:4.2%;gap:1.6cqh}
      .wrist{font-size:15cqh}
      .fit{right:5%;bottom:4%;gap:1cqh}
      .reach{font-size:2.9cqh}
      button{font-size:2.12cqh}
    }
  `)
  const host=api.el('div',{class:'steel',inert:'','aria-hidden':'true'},root)
  const steel=api.part('concertina-steel',host,{paper:p.paper,ink:'#131923',accent:p.accent})
  const pull=api.el('div',{class:'pull',role:'slider',tabindex:0,'aria-label':(brandName===meta.brand?'':brandName+' ')+'Cap 39 wrist circumference in millimetres','aria-valuemin':160,'aria-valuemax':190},root)
  const measure=api.el('div',{class:'measure','aria-hidden':'true'},root)
  api.el('p',{class:'instruction'},measure,'Pull the links to set your wrist size.')
  const readout=api.el('div',{class:'wrist'},measure)
  const value=api.el('span',{},readout)
  api.el('span',{class:'unit'},readout,'mm')
  const fit=api.el('div',{class:'fit'},root)
  const allowance=api.el('p',{class:'allowance'},fit)
  const reach=api.el('p',{class:'reach'},fit)
  const options=api.el('div',{class:'options',role:'group','aria-label':'Neoprene thickness'},fit)
  const buttons=['Bare wrist','3 mm suit','5 mm suit'].map((name,i)=>{
    const button=api.el('button',{type:'button'},options,name)
    api.on(button,'click',()=>choose(i))
    return button
  })
  const caseLength=43,thickness=[0,3,5],clamp=n=>Math.min(190,Math.max(160,n))
  const initial=clamp(Math.round(Number(p.wrist)||172))
  const ease=t=>t*t*(3-2*t)
  let wrist=initial,layer=0,index=0,drag=null
  function select(i){
    index=i
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
  }
  // Twenty links, 20 mm wide, and a 43 mm lug-to-lug case. A sleeve
  // adds 2π times its uncompressed thickness to the nominal circumference.
  // Invert the expansion curve to keep the drawing at the measured pitch.
  function set(mm,neoprene){
    wrist=clamp(mm)
    layer=neoprene
    const span=wrist+2*Math.PI*layer-caseLength
    const pitch=span*276/(20*20)
    const fraction=Math.max(0,Math.min(1,((pitch-72)/53-.16)/.83))
    steel.seek(.59*Math.acos(1-2*fraction)/Math.PI)
    const display=String(Math.round(wrist))
    if(value.textContent!==display){
      value.textContent=display
      pull.setAttribute('aria-valuenow',display)
      pull.setAttribute('aria-valuetext',display+' millimetres')
    }
    const bracelet=Math.round(span),total=bracelet+caseLength
    const support=total>Math.round(wrist)?total+' mm before compression':''
    if(allowance.textContent!==support)allowance.textContent=support
    const result=bracelet+' mm bracelet + '+caseLength+' mm case'
    if(reach.textContent!==result)reach.textContent=result
  }
  function choose(i){
    const from=layer
    select(i)
    api.tween(.21*p.duration,t=>set(wrist,from+(thickness[i]-from)*ease(t)))
    root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
  }
  api.on(pull,'pointerdown',e=>{
    if(e.button!==0||drag)return
    api.stop()
    const b=pull.getBoundingClientRect()
    const angle=b.width<b.height?-.72:-.33
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:Math.round(wrist),distance:.49*b.width,dx:Math.cos(angle),dy:Math.sin(angle)}
    pull.setPointerCapture(e.pointerId)
    set(drag.start,thickness[index])
  })
  api.on(pull,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const along=(e.clientX-drag.x)*drag.dx+(e.clientY-drag.y)*drag.dy
    set(Math.round(drag.start+along*30/drag.distance),thickness[index])
  })
  api.on(pull,'lostpointercapture',()=>{drag=null})
  api.on(pull,'keydown',e=>{
    const current=Math.round(wrist)
    const size={ArrowUp:current+1,ArrowRight:current+1,ArrowDown:current-1,ArrowLeft:current-1,PageUp:current+5,PageDown:current-5,Home:160,End:190}[e.key]
    if(!Number.isFinite(size))return
    api.stop();e.preventDefault()
    set(size,thickness[index])
  })
  function seek(t){
    const a=ease(Math.min(1,t/.35)),b=ease(Math.min(1,Math.max(0,(t-.4)/.22))),c=ease(Math.max(0,(t-.71)/.29))
    const i=t<.4?0:t<.71?1:2
    if(i!==index)select(i)
    set(initial+(182-initial)*a,3*b+2*c)
  }
  select(0);set(initial,0)
  return {seek,play(){api.tween(p.duration,seek)}}
}
