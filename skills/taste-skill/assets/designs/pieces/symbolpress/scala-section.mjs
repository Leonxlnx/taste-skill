export const meta = {
  id:'scala-section',title:'Scala in section',kind:'component',
  tags:['architecture','axonometric','portfolio','steps'],
  use:'Review a selection of buildings framed by the studio’s staircase sign.',
  interaction:'Choose a city or press an arrow key. Drag across the steps to pull the section out in depth.',
  ratio:1.55,
  defaults:{paper:'#edeee9',ink:'#171818',accent:'#df3925',font:'"Archivo",Arial,sans-serif',
    text:'scala',places:['Berlin','Lisbon','Nantes','Cologne'],images:['@city/0','@city/2','@city/3','@city/7'],duration:1250}
}
export function mount(root,p,api){
  api.css(`
    .sheet{position:absolute;inset:0;display:grid;grid-template-columns:30% 70%;grid-template-rows:1fr 1fr;padding:6cqh 4.8cqw}
    .sign{align-self:start;display:grid;justify-items:start;gap:min(1.7cqw,2.4cqh)}
    .sign svg{width:min(7.7cqw,14cqh);height:auto}
    .title{max-width:100%;font-weight:800;line-height:.84;letter-spacing:-.084em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding-right:.09em}
    .steps{min-height:0;min-width:0;grid-column:2;grid-row:1/3;cursor:ew-resize;touch-action:pan-y;align-self:stretch}
    .steps svg{width:100%;height:100%;display:block}
    .cities{align-self:end;display:flex;flex-direction:column;align-items:start}
    .cities button{background:none;border:0;padding:0;cursor:pointer;font-size:min(3.21cqw,5.25cqh);line-height:1.06;font-weight:550;letter-spacing:-.052em;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .cities button[aria-pressed=true]{color:var(--accent)}
    @container (aspect-ratio<1.09){
      .sheet{grid-template-rows:auto minmax(0,1fr) auto;grid-template-columns:1fr;gap:3cqh;padding:5.5cqh 5.2cqw}
      .sign{display:flex;align-items:center;gap:2.5cqw}
      .sign svg{width:10cqw;flex-shrink:0}
      .steps{grid-row:2;grid-column:1}
      .cities{flex-direction:row;gap:4cqw;justify-content:center}
      .cities button{font-size:4.7cqw;padding:.18em 0;min-width:0}
    }
  `)
  const sheet=api.el('div',{class:'sheet'},root)
  const sign=api.el('div',{class:'sign'},sheet)
  const mark=api.svg('svg',{viewBox:'0 0 96 87','aria-hidden':'true'},sign)
  const symbol=api.svg('path',{fill:'currentColor'},mark)
  const title=api.el('span',{class:'title'},sign,p.text)
  const stage=api.el('div',{class:'steps',role:'slider',tabindex:'0','aria-valuemin':'0','aria-valuemax':'100','aria-label':'Projection depth'},sheet)
  const svg=api.svg('svg',{viewBox:'0 0 806 679','aria-hidden':'true'},stage)
  const defs=api.svg('defs',{},svg)
  const silhouette=api.svg('path',{},api.svg('clipPath',{id:'scala-elevation'},defs))
  const flight=api.svg('g',{},svg)
  const side=api.svg('path',{fill:'var(--ink)'},flight)
  const roof=api.svg('g',{fill:'var(--accent)'},flight)
  const treads=Array.from({length:4},()=>api.svg('path',{},roof))
  const front=api.svg('g',{'clip-path':'url(#scala-elevation)'},flight)
  api.svg('rect',{x:0,y:0,width:564,height:536,fill:'var(--ink)'},front)
  const image=api.svg('image',{width:570,height:552,y:-8,preserveAspectRatio:'xMidYMid slice'},front)
  const places=p.places?.length?p.places:[p.text]
  const menu=api.el('div',{class:'cities',role:'group','aria-label':'Project location'},sheet)
  const controls=places.map((name,i)=>{
    const b=api.el('button',{type:'button'},menu,name)
    api.on(b,'click',()=>travel(i,true))
    return b
  })
  let selected=-1,depth=.68,drag=null
  function swap(i){
    if(i===selected)return
    selected=i
    controls.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
    if(p.images.length)image.setAttribute('href',p.images[i%p.images.length])
    stage.setAttribute('aria-label',places[i]+', projection depth')
  }
  function section(q,heightsNow){
    depth=q
    const dx=214*q,dy=-112*q
    stage.setAttribute('aria-valuenow',Math.round(100*q))
    flight.setAttribute('transform',`translate(${(806-564-dx)*.5} ${(679-536-dy-Math.min(...heightsNow))*.5})`)
    image.setAttribute('x',-5*q)
    let cut='M0 536',logo=''
    // Parallel edges stay collinear in both the small print and the large projection.
    for(let i=0;i<4;i++){
      const left=i*141,right=left+141,y=heightsNow[i]
      cut+='V'+y+'H'+right
      treads[i].setAttribute('d',`M${left} ${y+.4} l${dx} ${dy} h141 l${-dx} ${-dy}Z`)
      const u=18*i,v=y*.141+7
      logo+=`M${u} ${v}h18l${6+14*q} ${-3-6*q}h-18Z M${u} ${v+5}h14V83h-14Z`
    }
    silhouette.setAttribute('d',cut+'V536Z')
    symbol.setAttribute('d',logo)
    side.setAttribute('d',`M563.5 ${heightsNow[3]}l${dx} ${dy}V${536+dy}L563.5 536Z`)
  }
  const rest=[382,255,128,1]
  function draw(from,to,t,initial=.68){
    const punch=Math.sin(Math.PI*t)
    const surfaces=rest.map((y,i)=>{
      const local=Math.min(1,Math.max(0,(t-.022*i)/.813))
      const lift=Math.sin(Math.PI*local)**3
      return y+(462-y)*lift
    })
    image.setAttribute('opacity',1-Math.sin(Math.PI*Math.min(1,t/.88))**15)
    swap(t<.44?from:to)
    section(initial+(.68-initial)*t+(.99-Math.max(initial,.68)) *punch,surfaces)
  }
  function seek(t){draw(0,1%places.length,t)}
  function travel(to,emit){
    const from=selected,initial=depth
    api.tween(p.duration,t=>draw(from,to,t,initial))
    if(emit)root.dispatchEvent(new CustomEvent('select',{detail:{index:to},bubbles:true,composed:true}))
  }
  function go(by,notify=true){travel((selected+by+places.length)%places.length,notify)}
  api.on(stage,'pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return
    api.stop()
    drag={id:e.pointerId,x:e.clientX,depth,width:Math.max(1,stage.getBoundingClientRect().width)}
    stage.setPointerCapture(e.pointerId)
  })
  api.on(stage,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    image.setAttribute('opacity',1)
    const q=drag.depth+(e.clientX-drag.x)*2.1/drag.width
    section(Math.max(0,Math.min(1,q)),rest)
  })
  api.on(stage,'pointerup',e=>{
    if(drag?.id!==e.pointerId)return
    if(Math.abs(e.clientX-drag.x)<5)go(1)
    drag=null
  })
  api.on(stage,'lostpointercapture',()=>{drag=null})
  api.on(sheet,'keydown',e=>{
    if(e.target===stage){
      const val={ArrowLeft:depth-.1,ArrowRight:depth+.1,Home:0,End:1}[e.key]
      if(val!=null){e.preventDefault();api.stop();section(Math.max(0,Math.min(1,val)),rest);return}
      if(e.key==='Enter'||e.key===' '){e.preventDefault();go(1)}
    }else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault()
      const i=(selected+(e.key==='ArrowLeft'?-1:1)+places.length)%places.length
      travel(i,true);controls[i].focus({preventScroll:true})
    }
  })
  api.resize((w,h)=>{
    title.style.fontSize=Math.min((w<1.09*h?.137:.101)*w,h*.154,(w<1.09*h?.72:.253)*w/Math.max(1,String(p.text).length*.478))+'px'
    const size=40/Math.max(6,places.length)
    for(const b of controls)b.style.maxHeight=size+'cqh'
  })
  seek(0)
  return {seek,play:()=>go(1,false)}
}
