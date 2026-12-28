export const meta={
  id:'one-room-pairings',title:'Slip and Fold',brand:'One Room',role:'chooser',kind:'layout',ratio:1.55,
  tags:['upholstery','sofa','textile','colour'],parts:['slip-chaise','twill-sett'],
  use:'Pair a sectional sofa with a woven throw, tune the width of its check and move the footrest.',
  interaction:'Choose an upholstery colour. Slide the ottoman or drag across the throw to change its weave. Both pieces also accept arrow keys.',
  defaults:{
    brandName:'One Room',paper:'#f4f4e9',ink:'#16352f',accent:'#304c87',font:'Archivo, sans-serif',
    title:'Slip sofa & Fold throw',coverNames:['Inkwell','Sumac','Reed'],second:'#9c3d30',third:'#576d47',
    trims:['#df6430','#bf9bc1','#eab850'],bolster:['#d8592b','#e6b1b1','#d9942e'],
    arrangements:['Left chaise','Separate ottoman','Right chaise'],labels:['Contrast threads','per repeat'],
    hint:'Slide the footrest to change sides.',threads:17,duration:2450
  }
}

export function mount(root,p,api){
  const name=String(p.brandName??'').trim()||meta.brand
  const get=(values,i,fallback)=>Array.isArray(values)&&values.length?String(values[i%values.length]):fallback
  const numThreads=Math.max(4,Math.min(40,Math.round(Number(p.threads)||17)))
  const palette=[p.accent,p.second,p.third]
  const labels=palette.map((_,i)=>get(p.coverNames,i,meta.defaults.coverNames[i]))
  api.css(`
    .atelier{position:absolute;inset:0;isolation:isolate;color:var(--ink);background:var(--paper)}
    .daybed{position:absolute;inset:14% .5% 21% 33.5%;mask-image:linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent),linear-gradient(transparent,#000 9%,#000 90%,transparent);mask-composite:intersect}
    .cloth{position:absolute;inset:0 auto 0 -65%;width:105%;z-index:2;pointer-events:none;mask-image:linear-gradient(90deg,#000 90%,transparent 100%)}
    .bolt{position:absolute;inset:0;pointer-events:auto}
    .selvedge{position:absolute;top:69%;left:5.7%;z-index:3;transform:rotate(-12deg);width:20.8%;padding:1.5cqw 1.65cqw 1.44cqw;background:var(--paper);color:var(--ink);box-shadow:0 .09cqw .15cqw #1d130f64,inset .24cqw 0 0 #fff6,inset -.32cqw 0 .11cqw #201d0b1c;pointer-events:none;text-align:center}
    .selvedge:after{content:'';position:absolute;inset:.48cqw;border:1px dashed color-mix(in srgb,var(--ink) 45%,transparent);border-radius:.26cqw}
    .maker{display:block;font:760 3.2cqw/.98 var(--font);letter-spacing:-.083em;overflow-wrap:anywhere}
    .repeat{margin-top:.84cqw;font:490 1.06cqw/1.1 var(--font);letter-spacing:-.026em}
    h2,.ticket p{margin:0;text-wrap:balance;overflow-wrap:anywhere}
    .ticket{position:absolute;left:46.5%;width:49%;top:6.4%;text-align:center;pointer-events:none}
    h2{font:600 min(3.43cqw,5.3cqh)/1 var(--font);letter-spacing:-.064em}
    .ticket p{font:430 min(1.54cqw,2.7cqh)/1.13 'Newsreader',Georgia,serif;letter-spacing:-.02em;margin-top:.61em}
    .colours{position:absolute;left:37%;right:3.4%;bottom:6%;display:flex;align-items:flex-start;justify-content:space-evenly;gap:1.1cqw}
    .colours button{display:flex;flex-direction:column;align-items:center;gap:.22em;padding:.1em .14em .19em;min-width:0;max-width:31%;cursor:pointer;color:var(--ink);background:none;border:0;font:500 min(2.14cqw,3.8cqh)/1.08 var(--font);letter-spacing:-.052em;overflow-wrap:anywhere;text-wrap:balance}
    .colours button svg{width:3.65em;max-width:100%;height:auto;overflow:visible;transform-origin:50% 80%}
    .colours button[aria-pressed=true]{font-weight:720}
    .colours button[aria-pressed=false] svg{transform:scale(.75)}
    .colours button:hover svg{transform:translateY(-.1em) scale(1.04)}
    .colours button:focus-visible{outline-offset:3px}
    .colours button[aria-pressed=false] .loop{opacity:0}
    .colours button[aria-pressed=true] .loop{opacity:1}
    .colours.long button{font-size:min(1.59cqw,2.8cqh)}
    @container (max-aspect-ratio:1/1){
      .cloth{inset:-1% auto auto -23%;width:132%;height:31.5%;mask-image:linear-gradient(90deg,#000 93%,transparent)}
      .selvedge{width:42%;left:10%;top:10.1%;padding:3.6cqw 2.45cqw}
      .selvedge:after{inset:1.15cqw}
      .maker{font-size:7.1cqw}
      .repeat{font-size:min(2.8cqw,1.58cqh);margin-top:1.45cqw}
      .ticket{top:34.5%;left:4%;width:92%}
      h2{font-size:min(7.5cqw,4.35cqh)}
      .ticket p{font-size:min(4.24cqw,2.32cqh);margin-top:.43em}
      .daybed{inset:42.5% 0 19%}
      .colours{inset:auto 5% 6%;gap:3cqw}
      .colours button{font-size:min(5.1cqw,2.97cqh);gap:.3em;min-height:44px}
      .colours.long button{font-size:min(4.2cqw,2.37cqh)}
    }
    @container (min-aspect-ratio:21/10){
      .selvedge{top:63%}
      .daybed{inset-block:16% 20%}
      .colours{bottom:4.6%}
    }
  `)
  const room=api.el('section',{class:'atelier','aria-label':name},root)
  const ticket=api.el('header',{class:'ticket'},room)
  const heading=api.el('h2',{},ticket,p.title)
  const description=api.el('p',{},ticket)
  const scene=api.el('div',{class:'daybed'},room)
  const cloth=api.el('div',{class:'cloth'},room)
  const bolt=api.el('div',{class:'bolt'},cloth)
  const tag=api.el('div',{class:'selvedge'},room)
  const mark=api.el('strong',{class:'maker'},tag,name)
  const note=api.el('div',{class:'repeat'},tag)
  const group=api.el('div',{class:'colours'+(labels.some(s=>s.length>11)?' long':''),role:'group','aria-label':'Upholstery and throw colours'},room)
  let index=0,position=2,count=numThreads,weaveStart=numThreads,tall=false
  const seatProps=i=>({font:p.font,paper:p.paper,ink:p.ink,accent:palette[i],pillow:get(p.bolster,i,p.accent),position:2,duration:+p.duration*.75})
  const swatchProps=i=>({paper:p.paper,ink:palette[i],accent:get(p.trims,i,p.ink),stripe:p.ink,threads:count,duration:p.duration})
  const sofa=api.part('slip-chaise',scene,seatProps(0))
  const throwPart=api.part('twill-sett',bolt,swatchProps(0))
  const controls=labels.map((text,i)=>{
    const button=api.el('button',{type:'button','aria-pressed':String(i===0)},group)
    const skein=api.svg('svg',{viewBox:'0 0 132 55','aria-hidden':'true'},button)
    // An embroidery thread runs through the centre of each folded hank.
    for(let n=0;n<11;n++){
      const dy=Math.sin(n*2.7)*3,x=n*1.6
      const d='M65 27 C'+(34-x)+' '+(4+dy)+' '+(3+x/2)+' '+(9+dy)+' '+(15+x/2)+' '+(27+dy)+' S53 34 66 27 C89 '+(15+dy)+' '+(125-x)+' 16 '+(119-x/2)+' '+(28+dy)+' Q106 '+(44+dy)+' 64 28'
      api.svg('path',{d,fill:'none',stroke:palette[i],'stroke-width':3.5,'stroke-linecap':'round'},skein)
    }
    api.svg('path',{d:'M58 16 L74 17 70 39 55 37Z',fill:get(p.trims,i,p.ink)},skein)
    const loop='M14 30 C-8 54 34 46 63 47 S104 61 128 41'
    api.svg('path',{class:'loop',d:loop,fill:'none',stroke:palette[i],'stroke-width':2.8,'stroke-linecap':'round'},skein)
    api.el('span',{},button,text)
    api.on(button,'click',()=>choose(i))
    return button
  })
  function updateLabels(){
    note.textContent=get(p.labels,0,'Contrast threads')+' · '+count+' '+get(p.labels,1,'per repeat')
    description.textContent=get(p.arrangements,position,'')+' · '+String(p.hint)
  }
  function bind(i){
    index=i
    controls.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===index)))
    sofa.update(seatProps(i))
    if(position!==2)sofa.seek(position===1?.51:1)
    weaveStart=count
    throwPart.update(swatchProps(i))
    updateLabels()
    root.dispatchEvent(new CustomEvent('select',{detail:{index:i,cover:labels[i],threads:count,position},bubbles:true,composed:true}))
  }
  function moveFabric(t){
    const shift=tall?'translateY('+(t*6)+'cqh)':'translateX('+(t*16)+'cqw)'
    cloth.style.transform=shift
    tag.style.transform=shift+' rotate('+(-12+2*t)+'deg)'
  }
  function choose(i){
    if(i===index){interrupt();return}
    let changed=false
    api.tween(+p.duration*.345,t=>{
      const s=Math.sin(t*Math.PI)**2
      moveFabric(s)
      scene.style.opacity=String(1-.94*s)
      scene.style.transform='translateX('+(s*.95)+'cqw)'
      if(t>=.5&&!changed){changed=true;bind(i)}
    })
  }
  function interrupt(){
    api.stop();moveFabric(0);scene.style.opacity='1';scene.style.transform=''
  }
  for(const node of [scene,bolt])for(const event of ['pointerdown','keydown'])api.on(node,event,interrupt,true)
  api.on(scene,'select',e=>{
    position=Math.min(2,Math.max(0,Number(e.detail?.index)||0));updateLabels()
  })
  api.on(bolt,'select',e=>{
    if(Number.isFinite(e.detail?.threads)){count=e.detail.threads;updateLabels()}
  })
  api.resize((w,h)=>{
    tall=w<=h
    mark.style.fontSize=(tall?7.1:3.2)*Math.min(1,Math.sqrt(9/name.length))+'cqw'
    if(String(p.title).length>27)heading.style.fontSize=tall?'min(5.4cqw,3.08cqh)':'min(2.44cqw,4.41cqh)'
  })
  // Keep the label in step with the 88-thread repeat while the collection is scrubbed.
  function seek(t){
    const k=.5-.5*Math.cos(t*Math.PI)
    moveFabric(Math.sin(Math.PI*t)**2*.38)
    scene.style.opacity='1';scene.style.transform=''
    sofa.seek(t);throwPart.seek(t)
    position=t<.255?2:t<.755?1:0
    count=Math.round(weaveStart+(36-weaveStart)*k)
    updateLabels()
  }
  updateLabels()
  return {seek,play(){api.tween(+p.duration,seek)},destroy(){api.stop()}}
}
