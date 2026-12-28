export const meta = {
  id:'silver-narrows',title:'Silver Narrows',kind:'component',ratio:1.55,
  tags:['nautical','chart','measurement','dividers','coast','photography'],
  use:'Read straight-line distances across an imaginary sound with a pair of articulated dividers. Coordinates are in chart units, with the scale supplied in metres per unit.',
  interaction:'Pull the free leg, tap a mooring, or press Left and Right to take a new span from the jetty.',
  defaults:{
    paper:'#e8f3f1',ink:'#163650',accent:'#bf3529',font:'Newsreader, Georgia, serif',
    images:['@coast/2','@coast/0','@coast/3','@coast/5'],metresPerUnit:7.5,
    origin:{name:'Salt Jetty',x:139,y:419},duration:4900,initial:1,
    points:[
      {name:'Seal Rock',caption:'The gap in the outer reef',x:451,y:166},
      {name:'Needle Bay',caption:'The mooring below the cliffs',x:635,y:290},
      {name:'The Narrows',caption:'Between the two headlands',x:552,y:409},
      {name:'Little Hand',caption:'The end of the breakwater',x:463,y:495}
    ]
  }
}
let serial=0
export function mount(root,p,api){
  const stops=(Array.isArray(p.points)&&p.points.length?p.points:meta.defaults.points).slice(0,8)
  const {ink,paper,accent}=p
  const images=Array.isArray(p.images)?p.images:[]
  const id='narrows-photo-'+(++serial)
  const bound=(x,min,max)=>Math.min(max,Math.max(min,Number(x)||0))
  const positions=stops.map((s,i)=>[bound(s?.x??490,210,840),bound(s?.y??(110+i*80),88,505)])
  const from=[bound(p.origin?.x??139,44,380),bound(p.origin?.y??419,220,500)]
  const scale=bound(p.metresPerUnit,.01,1e5)
  api.css(`
  .chart{position:absolute;inset:0;cursor:grab;outline-offset:-5px;user-select:none;touch-action:pan-y pinch-zoom}
  .chart:focus-visible{outline:2px solid var(--accent)}.chart:active{cursor:grabbing}
  .chart svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
  .note{position:absolute;inset:auto 0 4.5% 4.2%;width:48%;pointer-events:none}
  .note strong{display:block;font:420 min(5.4cqw,8.3cqh)/1.08 var(--font);letter-spacing:-.054em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .note span{font:500 min(1.7cqw,3cqh)/1.2 'DM Sans',Arial,sans-serif;letter-spacing:-.035em;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .mark{position:absolute;transform:translate(-50%,65%);font:500 min(1.95cqw,3.8cqh)/1 var(--font);max-width:16%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;pointer-events:none;background:var(--paper);padding:.13em .14em 0}
  .reading{position:absolute;white-space:nowrap;background:var(--paper);padding:.28em .41em .18em;color:var(--accent);font:600 min(2.23cqw,3.9cqh)/1 'IBM Plex Mono',monospace;letter-spacing:-.07em;transform-origin:center;pointer-events:none}
  @container(max-aspect-ratio:1){.mark{font-size:min(3.2cqw,3.4cqh);max-width:21%}.reading{font-size:min(3.8cqw,4.4cqh)}.note{bottom:3.4%}.note strong{font-size:min(8.7cqw,6.6cqh)}.note span{font-size:min(3.2cqw,3cqh);white-space:normal;display:-webkit-box;overflow-wrap:anywhere;-webkit-line-clamp:2;-webkit-box-orient:vertical}}
  `)
  const chart=api.el('div',{class:'chart',tabindex:0,role:'slider','aria-label':'Span from '+String(p.origin?.name??'the jetty'),'aria-valuemin':1,'aria-valuemax':stops.length},root)
  const svg=api.svg('svg',{viewBox:'0 0 1000 640',preserveAspectRatio:'none','aria-hidden':true},chart)
  const defs=api.svg('defs',{},svg)
  const path=(g,d,fill,stroke,width=1,extra={})=>api.svg('path',{d,fill,stroke,'stroke-width':width,...extra},g)
  const group=(g,transform,opacity)=>api.svg('g',{transform,opacity},g)
  const disk=(g,x,y,r,fill,stroke,width=1)=>api.svg('circle',{cx:x,cy:y,r,fill,stroke,'stroke-width':width},g)
  const grid=group(svg,null,.22)
  for(let i=0;i<8;i++){
    const a=i*Math.PI/8,x=Math.cos(a)*1100,y=Math.sin(a)*1100
    path(grid,'M'+(88-x)+' '+(83-y)+'L'+(88+x)+' '+(83+y),'none',ink,.8)
  }
  let graticule=''
  for(let x=87;x<1000;x+=153)graticule+='M'+x+' 0V640'
  for(let y=83;y<640;y+=153)graticule+='M0 '+y+'H1000'
  path(grid,graticule,'none',ink,1.1)
  const rose=group(svg,'translate(88 83) rotate(13)')
  disk(rose,0,0,41,paper,ink);disk(rose,0,0,34,paper,ink)
  for(let k=0;k<8;k++){
    const blade=group(rose,'rotate('+45*k+') scale('+(k%2?.54:1)+')')
    path(blade,'M-7 -4L0 -47L7 -4Z',paper,ink,1.4)
    path(blade,'M-7 -4L0 -47V0Z',ink)
  }
  disk(rose,0,0,5,accent,paper,2)
  // Trace the surveyed edge and its parallel tide lines. The photograph occupies the far shore.
  const coastline='M416 -17L441 15L467 18L487 37L472 66L487 86L528 91L543 119L514 142L514 171L568 204L598 193L628 201L657 229L683 228L706 245L699 275L711 285L708 321L674 333L651 354L626 347L597 354L587 373L626 400L611 415L609 437L568 447L540 471L543 494L493 535L516 555L560 571L573 613L534 660'
  const shoal='M-10 299L22 310L39 327L51 353L38 372L66 402L93 401L105 424L96 445L62 440L51 456L24 451L-10 491'
  for(let i=1;i<=9;i++){
    path(svg,coastline,'none',ink,i%3?1:1.45,{transform:'translate('+(-i*8.6)+' '+(Math.sin(i*1.72)*4)+')',opacity:1/(1+i*.7)})
    path(svg,shoal,'none',ink,1,{transform:'translate('+(i*5.2)+' '+(Math.cos(i)*2)+')',opacity:.25})
  }
  path(svg,shoal+'Z',ink)
  const island='M356 86L381 63L418 49L408 72L394 93L402 113L392 121L363 105ZM438 109L455 97L462 111L450 119ZM394 478L413 470L440 479L420 500L396 511L382 500Z'
  path(svg,island,paper,ink,2)
  path(svg,'M369 88L396 71L389 94L392 111L372 101ZM397 486L424 479L407 496L394 497Z',ink)
  path(svg,'M44 421H138M49 430H138M130 404V441M120 405V439','none',ink,3)
  const edge=coastline+'L1040 660V-17Z'
  const clip=api.svg('clipPath',{id},defs);path(clip,edge,ink)
  path(svg,edge,ink)
  const plate=group(svg)
  plate.setAttribute('clip-path','url(#'+id+')')
  const photos=images.slice(0,stops.length).map(url=>api.svg('image',{x:410,y:0,width:590,height:640,preserveAspectRatio:'xMidYMid slice',href:url},plate))
  path(svg,coastline,'none',paper,8);path(svg,coastline,'none',ink,2)
  const labels=[p.origin,...stops].map((s,i)=>{
    const [x,y]=i?positions[i-1]:from
    disk(svg,x,y,10,paper,ink,2);disk(svg,x,y,4,ink)
    const label=api.el('div',{class:'mark','aria-hidden':true},chart,s?.name??'')
    label.style.left=x/10+'%';label.style.top=y/6.4+'%'
    return label
  })
  const course=path(svg,'','none',accent,2.7,{'stroke-dasharray':'9 6'})
  const readout=api.el('div',{class:'reading','aria-hidden':true},chart)
  const instrument=group(svg)
  const legs=[0,1].map(()=>{
    const g=group(instrument)
    path(g,'M-5 220L0 285L5 220Z',ink,ink,1)
    path(g,'M-15 0H15L11 83L7 241H-7L-11 83Z',ink,paper,2)
    path(g,'M-6 28L-4 214M5 25L3 118','none',paper,2.3)
    path(g,'M-9 162H9M-9 171H9M-9 180H9','none',paper,2.5)
    disk(g,0,232,4,paper)
    return g
  })
  const pivot=group(instrument)
  path(pivot,'M-7 -56H7V0H-7Z',ink,paper,2)
  path(pivot,'M-8 -55H8M-8 -50H8M-8 -45H8M-8 -40H8','none',paper,1.7)
  disk(pivot,0,0,25,ink,paper,2.5);disk(pivot,0,0,16,paper);disk(pivot,0,0,10,accent)
  path(pivot,'M-6 5L6 -5','none',paper,2)
  const pin=disk(svg,0,0,16,'none',accent,3.5)
  const note=api.el('div',{class:'note','aria-hidden':true},chart)
  const title=api.el('strong',{},note),caption=api.el('span',{},note)
  let current=-1,requested=bound(Math.round(p.initial),0,stops.length-1)
  let here=positions[requested],aspect=1
  function measure(pos){
    here=pos
    const [x,y]=pos,[a,b]=from,dx=x-a,dy=y-b,d=Math.max(.001,Math.hypot(dx,dy))
    // The hinge is the upper intersection of two equal circles around the tips.
    const length=Math.max(285,d*.512),h=Math.sqrt(Math.max(0,length**2-d**2/4))
    const u=(x+a)/2+dy/d*h,v=(y+b)/2-dx/d*h
    const angle=Math.atan2(dy,dx)*180/Math.PI
    pivot.setAttribute('transform','translate('+u+' '+v+') rotate('+angle+')')
    ;[from,pos].forEach(([tx,ty],i)=>{
      const s=Math.atan2(u-tx,ty-v)*180/Math.PI
      legs[i].setAttribute('transform','translate('+u+' '+v+') rotate('+s+') scale(1 '+length/285+')')
    })
    course.setAttribute('d','M'+a+' '+b+'L'+x+' '+y)
    pin.setAttribute('cx',x);pin.setAttribute('cy',y)
    readout.style.left=(x+a)/20+'%';readout.style.top=(y+b)/12.8+'%'
    readout.style.transform='translate(-50%,-50%) rotate('+Math.atan2(dy/aspect,dx)+'rad)'
    const span=(d*scale/1000).toFixed(2)+' km'
    readout.textContent=span
    const distances=positions.map(([tx,ty])=>Math.hypot(x-tx,y-ty))
    const winner=distances.indexOf(Math.min(...distances))
    if(winner!==current){
      current=winner;title.textContent=stops[winner]?.name??'';caption.textContent=stops[winner]?.caption??''
      labels.forEach((v,i)=>{v.style.visibility=i===winner+1?'hidden':'visible'})
      photos.forEach((img,i)=>img.setAttribute('opacity',Number(i===winner%photos.length)))
      chart.setAttribute('aria-valuenow',winner+1)
      const [tx,ty]=positions[winner]
      chart.setAttribute('aria-valuetext',title.textContent+', '+(Math.hypot(tx-a,ty-b)*scale/1000).toFixed(2)+' kilometres. '+caption.textContent)
    }
  }
  function report(i){
    if(requested===i)return
    requested=i;root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
  }
  function spanTo(index){
    const i=bound(index,0,stops.length-1),[x,y]=here,[tx,ty]=positions[i]
    api.tween(Math.min(p.duration,570),t=>{
      const f=.5-.5*Math.cos(t*Math.PI);measure([x+(tx-x)*f,y+(ty-y)*f])
    })
    report(i)
  }
  api.resize((w,h)=>{aspect=Math.max(.1,w/Math.max(1,h)*.64);measure(here)})
  let held=null
  function coords(e){
    const r=chart.getBoundingClientRect()
    return [bound((e.clientX-r.left)*1000/r.width,290,691),bound((e.clientY-r.top)*640/r.height,130,495)]
  }
  api.on(chart,'pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return
    api.stop();held={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};chart.setPointerCapture(e.pointerId)
  })
  api.on(chart,'pointermove',e=>{
    if(e.pointerId!==held?.id)return
    if(Math.hypot(e.clientX-held.x,e.clientY-held.y)>5)held.moved=true
    if(held.moved)measure(coords(e))
  })
  api.on(chart,'pointerup',e=>{
    if(e.pointerId!==held?.id)return
    const [x,y]=coords(e),d=positions.map(([u,v])=>Math.hypot(x-u,y-v))
    spanTo(d.indexOf(Math.min(...d)));held=null
  })
  api.on(chart,'lostpointercapture',()=>{if(held){held=null;spanTo(current)}})
  api.on(chart,'keydown',e=>{
    const jump={ArrowLeft:requested-1,ArrowRight:requested+1,Home:0,End:stops.length-1}
    if(Object.hasOwn(jump,e.key)){e.preventDefault();spanTo(jump[e.key])}
  })
  function seek(t){
    const q=t*(stops.length-1),i=Math.floor(q),j=Math.min(i+1,stops.length-1)
    const f=.5-.5*Math.cos(Math.min(1,(q-i)*1.3)*Math.PI)
    measure(positions[i].map((x,k)=>x+(positions[j][k]-x)*f));report(current)
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
