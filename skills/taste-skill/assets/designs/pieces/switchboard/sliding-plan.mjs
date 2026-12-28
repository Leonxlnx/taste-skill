export const meta={
  id:'sliding-plan',title:'Sliding plan',kind:'component',tags:['floor plan','architecture','dimensions','partition'],
  use:'Trade usable floor area between a studio and a lounge in an eight-metre bay. The partition occupies ten centimetres. Furniture stays to scale.',
  interaction:'Pull the partition or tap the plan. Arrow keys move five centimetres, Shift moves half a metre. Home and End reach the limits. Escape resets the split.',
  ratio:1.55,
  defaults:{paper:'#193c8c',ink:'#eaf4ff',accent:'#e5ff86',font:'Space Grotesk, system-ui, sans-serif',
    rooms:['Studio','Lounge'],partition:340,duration:2900}
}
export function mount(root,p,api){
  api.css(`
    .plan{position:absolute;inset:0;width:100%;height:100%;user-select:none;touch-action:pan-y}
    .plan.upright{touch-action:pan-x}
    text{font-family:var(--font);font-variant-numeric:tabular-nums;letter-spacing:-.02em;pointer-events:none}
    .room{font-size:21px;font-weight:450}
    .area{font-size:34px;font-weight:560;letter-spacing:-.042em}
    .measure{font-size:20px;letter-spacing:.015em}
    .wall{cursor:ew-resize;outline:none}
    .upright .wall{cursor:ns-resize}
    .wall:hover .arrows,.wall:focus-visible .arrows{stroke:var(--ink);stroke-width:3}
    .wall:focus-visible .grab{stroke:var(--ink);stroke-dasharray:6 5}
  `)
  const svg=api.svg('svg',{class:'plan','aria-label':'Floor plan, 8 metres by 4 metres',role:'group'},root)
  const ink='var(--ink)',paper='var(--paper)',accent='var(--accent)'
  const world=api.svg('g',{stroke:ink,'stroke-width':1.45,fill:'none','stroke-linejoin':'round'},svg)
  const path=(g,d,attrs={})=>api.svg('path',{d,...attrs},g)
  const rect=(g,x,y,width,height,attrs={})=>api.svg('rect',{x,y,width,height,...attrs},g)
  const circle=(g,cx,cy,r,attrs={})=>api.svg('circle',{cx,cy,r,...attrs},g)
  const group=(parent,attrs={})=>api.svg('g',attrs,parent)
  const move=(g,x,y,angle=0)=>g.setAttribute('transform','translate('+x+' '+y+') rotate('+angle+')')
  const label=(g,cls,copy)=>api.svg('text',{class:cls,'text-anchor':'middle',stroke:'none',fill:ink},g,copy)
  const floor=group(world,{opacity:.19,'stroke-width':.85})
  for(let y=10;y<400;y+=15){
    path(floor,'M0 '+y+'h800')
    for(let x=((y-10)/15%3)*64+34;x<800;x+=192)path(floor,'M'+x+' '+y+'v'+Math.min(15,400-y))
  }
  const shade=rect(world,0,0,340,400,{fill:ink,opacity:'.052',stroke:'none'})
  const exterior=group(world,{fill:ink,stroke:'none'})
  for(const [x,y,a,b] of [[-16,-16,16,432],[800,-16,16,432],[0,-16,60,16],[240,-16,320,16],[740,-16,60,16],[0,400,60,16],[150,400,500,16],[740,400,60,16]])
    rect(exterior,x,y,a,b)
  for(const x of [60,560]){
    const window=group(world,{transform:'translate('+x+' -16)'})
    rect(window,0,0,180,16)
    path(window,'M0 6h180M0 10h180M88 0v16M92 0v16')
  }
  for(const mirror of [false,true]){
    const door=group(world,{transform:mirror?'translate(800 0) scale(-1 1)':null})
    rect(door,60,310,4,90,{fill:paper})
    path(door,'M60 310A90 90 0 0 1 150 400',{'stroke-dasharray':'5 3'})
    path(door,'M60 416h90',{opacity:'.4'})
  }
  const cabinet=group(world,{fill:paper,'stroke-width':1.55})
  rect(cabinet,0,125,40,164)
  for(let k=0;k<4;k++){
    const y=125+k*41
    path(cabinet,'M0 '+y+'h40M36 '+(y+14)+'v13')
  }
  const desk=group(world,{fill:paper})
  rect(desk,-85,24,170,75,{rx:3})
  rect(desk,-29,41,58,8,{rx:2})
  rect(desk,-11,47,22,10,{rx:3})
  rect(desk,-25,70,44,13,{rx:2})
  rect(desk,25,70,7,10,{rx:4})
  path(desk,'M-21 75h36M-21 79h27',{opacity:.52})
  rect(desk,49,44,23,32,{transform:'rotate(12 60 60)'})
  circle(desk,-65,50,10);circle(desk,-65,50,6)
  path(desk,'M-74 48q-7 2 0 5')
  path(desk,'M-24 150Q-28 126-20 113Q0 106 20 113Q28 126 24 150Q0 161-24 150Z')
  path(desk,'M-27 146Q0 156 27 146L27 153Q0 164-27 153Z')
  const sofa=group(world,{fill:paper})
  rect(sofa,-106,20,212,90,{rx:9})
  rect(sofa,-91,38,91,71,{rx:7})
  rect(sofa,0,38,91,71,{rx:7})
  rect(sofa,-98,22,196,17,{rx:8})
  rect(sofa,-88,44,38,33,{rx:5,transform:'rotate(-12 -69 60)'})
  rect(sofa,47,41,36,35,{rx:6,transform:'rotate(17 65 58)'})
  api.svg('ellipse',{cx:0,cy:172,rx:62,ry:30},sofa)
  rect(sofa,7,158,17,25,{transform:'rotate(14 15 170)'})
  circle(sofa,-30,171,8)
  const plant=group(world,{fill:paper,transform:'translate(751 182)'})
  circle(plant,0,0,24)
  for(let k=0;k<9;k++)path(plant,'M0 0Q-16 -20 1 -'+(31+(k*7)%14)+'Q17 -22 0 0Z',{transform:'rotate('+k*40+')'})
  const names=[0,1].map(i=>{
    const g=group(world)
    const name=String(p.rooms?.[i]||meta.defaults.rooms[i])
    const text=label(g,'room',name)
    if(name.length>12){text.setAttribute('textLength',136);text.setAttribute('lengthAdjust','spacingAndGlyphs')}
    move(text,0,-12)
    const area=label(g,'area','')
    move(area,0,25)
    return {g,area}
  })
  const dims=[0,1,2].map(()=>{
    const g=group(world,{opacity:.95})
    const rule=path(g,'',{'stroke-width':1.2})
    const value=label(g,'measure','')
    return {g,rule,value}
  })
  const mark=group(world,{class:'wall',role:'slider',tabindex:'0','aria-label':'Partition position in centimetres','aria-valuemin':270,'aria-valuemax':520})
  rect(mark,-36,-10,72,416,{stroke:'none',fill:'transparent'})
  rect(mark,-5,0,10,400,{fill:accent,stroke:paper,'stroke-width':1})
  rect(mark,-7,0,14,9,{fill:accent,stroke:'none'})
  rect(mark,-7,391,14,9,{fill:accent,stroke:'none'})
  rect(mark,-41,173,82,54,{class:'grab',stroke:'none',fill:paper,rx:27})
  path(mark,'M-4 178v44M4 178v44M-15 200h-16l8-8M-31 200l8 8M15 200h16l-8-8M31 200l-8 8',
    {class:'arrows',stroke:accent,'stroke-width':2.8,'stroke-linecap':'round'})
  const clamp=x=>Math.min(520,Math.max(270,Math.round(x/5)*5))
  const initial=clamp(Number(p.partition)||340)
  let current=initial,vertical=false,drag=null
  function dimension({rule,value},distance){
    rule.setAttribute('d','M0 -12v25M-6 6 6 -6M0 0H'+(distance/2-47)+'M'+(distance/2+47)+' 0H'+distance+'m0 -12v25m-6 -7 12 -12')
    value.textContent=(distance/100).toFixed(2)+' m'
    move(value,distance/2,7)
  }
  function draw(v){
    const a=clamp(v),b=790-a
    current=a
    move(mark,a+5,0)
    shade.setAttribute('width',a)
    move(desk,a/2,0)
    move(sofa,800-b/2-9,0)
    move(names[0].g,a/2+14,250,vertical?-90:0)
    move(names[1].g,800-b/2-6,266,vertical?-90:0)
    names[0].area.textContent=(a*.04).toFixed(1)+' m²'
    names[1].area.textContent=(b*.04).toFixed(1)+' m²'
    mark.setAttribute('aria-valuenow',a)
    mark.setAttribute('aria-valuetext',(a/100).toFixed(2)+' metres on the left of the partition, '+(b/100).toFixed(2)+' metres on the right')
    move(dims[0].g,0,-59)
    move(dims[1].g,a+10,-59)
    move(dims[2].g,-60,400,-90)
    dimension(dims[0],a);dimension(dims[1],b);dimension(dims[2],400)
  }
  api.resize((w,h)=>{
    vertical=w<h
    svg.classList.toggle('upright',vertical)
    svg.setAttribute('viewBox',vertical?'-483 -491 612 984':'-113 -115 984 612')
    world.setAttribute('transform',vertical?'translate(0 -400) rotate(90)':'translate(0 0)')
    mark.setAttribute('aria-orientation',vertical?'vertical':'horizontal')
    draw(current)
  })
  function signal(){root.dispatchEvent(new CustomEvent('select',{detail:{index:(current-270)/5,widthCm:current},bubbles:true,composed:true}))}
  const local=e=>{
    const pt=svg.createSVGPoint()
    pt.x=e.clientX;pt.y=e.clientY
    return pt.matrixTransform(world.getScreenCTM().inverse()).x-5
  }
  api.on(svg,'pointerdown',e=>{
    if(e.button||drag)return
    api.stop()
    drag={id:e.pointerId,from:current,offset:mark.contains(e.target)?local(e)-current:0}
    svg.setPointerCapture(e.pointerId)
    mark.focus({preventScroll:true})
    draw(local(e)-drag.offset)
  })
  api.on(svg,'pointermove',e=>{if(e.pointerId===drag?.id)draw(local(e)-drag.offset)})
  const end=e=>{
    if(e.pointerId!==drag?.id)return
    if(e.type==='pointercancel')draw(drag.from)
    drag=null;signal()
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])api.on(svg,type,end)
  api.on(mark,'keydown',e=>{
    const d=e.shiftKey?50:5
    const to={ArrowLeft:current-d,ArrowUp:current-d,ArrowRight:current+d,ArrowDown:current+d,Home:270,End:520,Escape:initial}[e.key]
    if(to==null)return
    e.preventDefault();api.stop();draw(to);signal()
  })
  const ease=t=>.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,t)))
  function seek(t){draw(initial+(510-initial)*ease(t/.58)-115*ease((t-.64)/.36))}
  return {seek,play(){api.tween(p.duration,seek)}}
}
