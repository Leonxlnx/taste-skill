export const meta={
  id:'omori-reverie',title:'Ōmori reverie',kind:'component',ratio:1.6,
  tags:['water','collage','woodblock','bird'],
  use:'Float the boat from Kuniyoshi’s Ōmori across the plumage of a preening mandarin duck.',
  interaction:'Drag the boat, tap the reeds or use the arrow keys to push the hull across the water.',
  defaults:{paper:'#5f8b96',ink:'#142b37',accent:'#f2dbac',font:'Georgia, serif',
    images:['@woodcut/2','@wild/0'],duration:4600}
}

export function mount(root,p,api){
  api.css(`
    .reach{position:absolute;inset:0;cursor:grab;overflow:hidden;touch-action:pan-y;user-select:none}
    .reach:active{cursor:grabbing}
    .reach:focus-visible{outline:2px solid var(--accent);outline-offset:-4px}
    .reach *{position:absolute;pointer-events:none}
    .reach img{object-fit:cover}
    .below,.bar,.creek,.wake{inset:0;width:100%;height:100%}
    .below,.bar{overflow:hidden}
    .bar{opacity:.83}
    .creek{overflow:visible}
    .hull{transform-origin:34% 84%;filter:drop-shadow(0 .55cqmin .4cqmin #122229a8)}
    .wake,.creek{fill:none;stroke-width:1.6;stroke-linecap:round}
  `)
  const reach=api.el('div',{class:'reach',role:'slider',tabindex:0,'aria-label':'Boat position among the reeds','aria-valuemin':0,'aria-valuemax':100},root)
  const sky=api.el('img',{src:p.images[0],alt:''},reach)
  const below=api.el('div',{class:'below'},reach)
  const water=api.el('img',{src:p.images[1%p.images.length],alt:''},below)
  const slices=[[.009,.013],[.028,.008],[.052,.014],[.086,.006],[.112,.004],[.158,.006],[.208,.003]].map(([y,d])=>{
    const bar=api.el('div',{class:'bar'},below)
    const photo=api.el('img',{src:p.images[1%p.images.length],alt:''},bar)
    return {bar,photo,y,d}
  })
  const stream=api.svg('svg',{class:'creek','aria-hidden':true},reach)
  const edges=[['paper',2.2],['ink',1.8],['accent',.8]].map(([color,width])=>api.svg('path',{stroke:'var(--'+color+')','stroke-width':width},stream))
  const wake=api.svg('svg',{class:'wake',viewBox:'0 0 1060 751','aria-hidden':true},reach)
  const curves=[
    'M124 587Q78 604 136 615L200 623M87 604Q35 609 12 600',
    'M173 605Q108 613 180 625Q318 633 366 646',
    'M423 660C574 664 679 652 604 641M358 666Q306 664 225 653',
    'M552 650Q688 642 612 612M527 672Q636 672 682 654'
  ].map((d,i)=>api.svg('path',{d,stroke:i===1?'var(--ink)':'var(--accent)','stroke-width':i%2?2:1.5},wake))
  const boat=api.el('img',{src:p.images[0],alt:'',class:'hull'},reach)
  const contour=[[115,561],[130,557],[155,551],[122,536],[125,533],[171,548],[178,542],[269,565],[262,553],[271,544],[315,537],[328,528],[312,523],[301,516],[297,491],[279,487],[295,481],[309,472],[327,469],[339,476],[348,500],[359,527],[373,555],[402,533],[417,527],[425,511],[443,507],[462,514],[463,531],[449,544],[451,552],[468,567],[487,568],[488,575],[457,576],[456,588],[500,594],[603,594],[590,614],[565,627],[501,644],[405,643],[300,630],[193,610],[151,600],[129,579]]
  boat.style.clipPath='polygon('+contour.map(([x,y])=>100*x/1060+'% '+100*y/751+'%').join(',')+')'
  let w=1,h=1,v=.65,drag
  const clamp=x=>Math.min(1,Math.max(0,x))
  function pose(a){
    v=clamp(a)
    const shore=.414*h,phase=v*Math.PI*4.5
    const width=Math.max(w*1.14,h*1.13),scale=width/1060
    Object.assign(sky.style,{width:width+'px',height:751*scale+'px',left:(w-width)*(.55+.105*v)+'px',top:shore-458*scale+'px'})
    const wave=offset=>Array.from({length:71},(_,i)=>{
      const x=w*i/70
      return [x,shore+offset+h*(.003*Math.sin(i*.65+phase)+.0021*Math.sin(i*1.75+phase*.6)+.0026*Math.cos(i*.28))]
    })
    below.style.clipPath='polygon('+wave(0).map(([x,y])=>x+'px '+y+'px').join(',')+',100% 100%,0 100%)'
    const W=Math.max(w*1.159,.963*h),H=W/1.5
    const left=(w-W)*(.3+.25*v),top=shore-.078*H
    const position={width:W+'px',height:H+'px',left:left+'px',top:top+'px'}
    Object.assign(water.style,position)
    slices.forEach(({bar,photo,y,d},i)=>{
      const ripple=(1-i*.11)*Math.sin(phase*1.3+i*8.15)
      const mid=shore+y*h
      bar.style.clipPath='polygon(0 '+mid+'px,43% '+(mid+2)+'px,100% '+mid+'px,100% '+(mid+d*h)+'px,53% '+(mid+d*h*.88)+'px,0 '+(mid+d*h)+'px)'
      Object.assign(photo.style,position,{transform:'translate('+(ripple*.044*W)+'px,'+(ripple*.015*H)+'px)'})
    })
    edges.forEach((line,i)=>line.setAttribute('d','M'+wave([0,2,4.35][i]).map(([x,y])=>x.toFixed(1)+' '+y.toFixed(1)).join('L')))
    const bw=Math.min(1.42*w,Math.max(w*.852,h*.92)),bh=bw*751/1060
    const x=(.245+.51*v)*w,y=shore+h*(.046+.014*Math.sin(v*Math.PI)+.003*Math.cos(phase))
    const hull={left:x-.34*bw+'px',top:y-.836*bh+'px',width:bw+'px',height:bh+'px'}
    Object.assign(boat.style,hull,{transform:'rotate('+(Math.sin(phase)*1.5-2)+'deg)'})
    Object.assign(wake.style,hull)
    curves.forEach((path,i)=>path.setAttribute('transform','translate('+Math.sin(phase+i)*14+' '+(3+Math.sin(phase*2+i)*3)+')'))
    reach.setAttribute('aria-valuenow',Math.round(v*100))
  }
  api.resize((W,H)=>{w=W;h=H;pose(v)})
  function glide(goal){
    const from=v
    api.tween(Math.min(p.duration,1800)*Math.max(.32,Math.abs(goal-v)),t=>pose(from+(goal-from)*(.5-.5*Math.cos(t*Math.PI))))
  }
  api.on(reach,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();reach.setPointerCapture(e.pointerId)
    drag={from:v,x:e.clientX,box:reach.getBoundingClientRect(),moved:false}
  })
  api.on(reach,'pointermove',e=>{
    if(!drag||!reach.hasPointerCapture(e.pointerId))return
    const dx=e.clientX-drag.x
    if(Math.abs(dx)>4)drag.moved=true
    if(drag.moved)pose(drag.from+dx/(drag.box.width*.51))
  })
  api.on(reach,'pointerup',e=>{
    if(!drag||!e.isPrimary)return
    if(!drag.moved)glide(clamp(((e.clientX-drag.box.left)/drag.box.width-.245)/.51))
    drag=null
  })
  api.on(reach,'pointercancel',()=>{drag=null})
  api.on(reach,'keydown',e=>{
    const next={ArrowLeft:v-.08,ArrowRight:v+.08,ArrowDown:v-.08,ArrowUp:v+.08,Home:0,End:1}[e.key]
    if(next==null)return
    e.preventDefault();api.stop();pose(next)
  })
  function seek(t){pose(.65+.25*Math.sin(t*Math.PI*2)-.38*t)}
  return {seek,play:()=>api.tween(p.duration,seek)}
}
