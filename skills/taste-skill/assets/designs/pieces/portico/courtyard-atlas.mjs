export const meta={
  id:'courtyard-atlas',title:'Courtyard atlas',kind:'component',ratio:1.72,
  tags:['floor plan','architecture','interiors','photography','wayfinding'],
  use:'Pair a conceptual courtyard plan with six interior references, each seen from a camera station on the plan.',
  interaction:'Choose a camera on the plan or tap the photograph to walk on. Use the arrow keys to visit adjacent stations.',
  defaults:{images:['@rooms/0','@rooms/5','@rooms/7','@rooms/8','@rooms/4','@rooms/2'],
    focusY:[50,50,50,50,50,50],
    names:['Timber room','Sitting room','Window seat','Stair hall','Bedroom','Library'],
    paper:'#f5f7f3',ink:'#18211f',accent:'#304de7',font:'Newsreader, Georgia, serif',duration:8100}
}

export function mount(root,p,api){
  api.css(`
    .sheet{position:absolute;inset:0;display:grid;grid-template-columns:55% 45%;user-select:none;isolation:isolate}
    .drawing{display:grid;grid-template-rows:minmax(0,1fr) auto;min-width:0;min-height:0;padding:4cqmin 2.4cqmin 5cqmin}
    .drawing svg{display:block;width:100%;height:100%;min-height:0;cursor:crosshair}
    .drawing text{font-family:var(--font)}
    .room{justify-self:center;align-self:start;margin:1.3cqmin 0 0;max-width:95%;font-weight:400;font-size:min(6.6cqmin,4.3cqw);line-height:1.13;letter-spacing:-.045em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .room::before{content:'';display:inline-block;width:.58em;height:.58em;margin-right:.37em;background:var(--accent);clip-path:polygon(0 42%,100% 0,58% 100%,45% 56%);vertical-align:.12em}
    .camera{outline:0;cursor:pointer}
    .camera:hover .target,.camera:focus-visible .target{stroke:var(--accent);stroke-width:3}
    .picture{position:relative;display:block;padding:0;border:0;cursor:e-resize;background:var(--ink);overflow:hidden;isolation:isolate;min-width:0;min-height:0}
    .picture:focus-visible{outline:3px solid var(--accent);outline-offset:-6px}
    .frame,.frame img{position:absolute;inset:0;display:block;width:100%;height:100%}
    .frame{overflow:hidden}
    .frame[hidden]{display:none}
    .frame img{pointer-events:none;object-fit:cover}
    @container (aspect-ratio < 11/10){
      .sheet{grid-template-columns:100%;grid-template-rows:56% 44%}
      .drawing{padding:1.6cqmin 1.8cqmin 2.1cqmin}
      .room{font-size:min(6cqw,5.2cqh);margin-top:.1cqmin}
    }
  `)
  const {svg}=api,{paper,ink,accent}=p
  const scene=api.el('div',{class:'sheet'},root)
  const drawing=api.el('div',{class:'drawing'},scene)
  const plan=svg('svg',{viewBox:'0 0 620 460','aria-label':'Courtyard floor plan. Select a camera position.'},drawing)
  const name=api.el('div',{class:'room'},drawing)
  const picture=api.el('button',{class:'picture',type:'button','aria-label':'Next room'},scene)
  const defs=svg('defs',{},plan)
  const path=(g,d,sw=1.2,fill='none',stroke=ink,opacity=1)=>svg('path',{d,fill,stroke,'stroke-width':sw,opacity},g)
  const rect=(g,x,y,width,height,sw=1,fill='none',rx=0)=>svg('rect',{x,y,width,height,rx,fill,stroke:ink,'stroke-width':sw},g)
  const circle=(g,cx,cy,r,fill='none',sw=1)=>svg('circle',{cx,cy,r,fill,stroke:ink,'stroke-width':sw},g)
  const group=(g,transform,attrs={})=>svg('g',{transform,...attrs},g)
  const rad=Math.PI/180
  const retreat=p.plan==='retreat'
  const cams=[retreat?[112,156,-70]:[90,155,-35],retreat?[196,337,-130]:[186,335,174],[247,385,-90],[350,155,-136],[410,191,-30],[528,388,-123]]
  const names=cams.map((_,i)=>String(p.names?.[i%p.names?.length]||meta.defaults.names[i]))
  const frames=cams.map((_,i)=>{
    const node=api.el('div',{class:'frame'},picture)
    const photo=api.el('img',{alt:'',draggable:'false'},node)
    if(p.images?.length)photo.src=p.images[i%p.images.length]
    const focus=p.focusY?.[i]
    if(Number.isFinite(focus))photo.style.objectPosition='50% '+Math.max(0,Math.min(100,focus))+'%'
    return {node,photo}
  })
  const hatch=svg('pattern',{id:'cat-walk',patternUnits:'userSpaceOnUse',width:8,height:8,patternTransform:'rotate(45)'},defs)
  path(hatch,'M0 0V8',.8)
  const furniture=group(plan,null,{'stroke-width':1.2})
  const chair=group(defs,null,{id:'cat-chair'})
  rect(chair,-10,-10,20,20,1.3,paper,4)
  path(chair,'M-12 -1V6Q-12 13 -6 13H6Q12 13 12 6V-1',2)
  const seat=(x,y,a,s=1)=>svg('use',{href:'#cat-chair',transform:`translate(${x} ${y}) rotate(${a}) scale(${s})`},furniture)
  // In the writers’ retreat, the first room is a single chair facing into the light.
  if(retreat){
    const armchair=group(furniture,'translate(139 81) rotate(20)')
    path(armchair,'M-23 13L-24 -9C-24 -25 24 -25 24 -9L23 13Q23 19 17 20H-17Q-23 19 -23 13Z',1.8,paper)
    path(armchair,'M-18 17V-7Q-18 -14 0 -14Q18 -14 18 -7V17M-17 11Q0 16 17 11M-17 -5Q0 -10 17 -5',1.15)
    path(armchair,'M-21 -10V12M21 -10V12',2)
    circle(furniture,95,85,13,paper,1.45)
    const book=group(furniture,'translate(95 85) rotate(-17)')
    path(book,'M-8 -5Q-4 -6 0 -4Q4 -6 8 -5V5Q4 4 0 6Q-4 4 -8 5ZM0 -4V6',.95)
  }else{
    rect(furniture,93,76,88,41,1.6,paper,2)
    for(const x of [108,137,166]){
      seat(x,67,180);seat(x,126,0)
      circle(furniture,x,86,6.8);circle(furniture,x,107,6.8)
    }
  }
  rect(furniture,49,42,18,89,1.45)
  path(furniture,'M51 47L65 86L51 126M49 85H67',.85)
  const sx=303,sy=100
  for(const r of [14,46,49])circle(furniture,sx,sy,r,'none',1.45)
  for(let i=0;i<26;i++){
    const a=rad*i*12
    path(furniture,`M${sx+14*Math.sin(a)} ${sy+14*Math.cos(a)}L${sx+46*Math.sin(a)} ${sy+46*Math.cos(a)}`,1)
  }
  path(furniture,'M303 132A32 32 0 1 0 276 117M274 106L276 118L285 110',1.5)
  rect(furniture,459,76,101,96,1.5)
  rect(furniture,463,79,73,90,1.25,paper,3)
  for(const y of [80,126])rect(furniture,538,y,18,42,1.1,paper,3)
  path(furniture,'M526 80V169M531 80V169M465 80L478 91L466 97',1)
  for(const y of [51,176]){rect(furniture,535,y,22,20);circle(furniture,546,y+10,7)}
  // The hearth, a reading table, full-height shelves and a line of built-ins.
  rect(furniture,45,282,22,87,1.5,'url(#cat-walk)')
  rect(furniture,50,294,19,64,1.2,ink)
  rect(furniture,108,253,90,32,1.5,paper,4)
  rect(furniture,114,260,78,23,1.1,paper,2)
  path(furniture,'M140 260V283M166 260V283M111 256H195')
  rect(furniture,119,304,58,27,1.3,paper,13)
  circle(furniture,131,317,6);seat(126,364,31,1.52);seat(175,365,-31,1.52)
  rect(furniture,395,247,153,15,1.2,paper);rect(furniture,395,262,16,146,1.2,paper)
  for(let i=0;i<32;i++){
    const k=3.7+(i*7%5)*.8
    path(furniture,`M${400+i*4.5} 248v${k+5}M396 ${266+i*4.4}h${k+6}`,.94)
  }
  rect(furniture,446,297,74,44,1.6,paper)
  rect(furniture,461,311,25,17,1.15,paper,1)
  path(furniture,'M473 312V327M495 311l10 4-5 10-10-4Z')
  for(const x of [458,483,508]){seat(x,287,180);seat(x,351,0)}
  // Glazed central cloister and an espalier viewed from above.
  rect(furniture,269,204,82,140,1.5,paper)
  rect(furniture,273,208,74,132,1,paper)
  for(let i=0;i<8;i++)path(furniture,`M271 ${205+19*i}h-4m82 0h4`,2)
  for(let i=0;i<8;i++)path(furniture,`M273 ${282+i*7}H347`,.75)
  const branch=group(furniture,'translate(310 249)')
  for(let i=0;i<17;i++){
    const twig=group(branch,`rotate(${i*137.5})`)
    const l=17+(i*17%19)
    path(twig,`M0 0Q-5 ${-l*.61} 0 ${-l}m0 7l7-9m-8 12l-8-7`,.97)
    path(twig,`M-9 ${-l+3}q-3-7 6-7q3-7 8-1q8-1 6 6`,.87)
  }
  circle(branch,0,0,2.4,ink)
  const walls=[]
  const cut=(x,y,u,v,thick=7)=>{
    walls.push([x,y,u,v])
    path(plan,`M${x} ${y}L${u} ${v}`,thick)
  }
  const glass=(x,y,u,v)=>{
    const a=x===u?2:0,b=y===v?2:0
    path(plan,`M${x-a} ${y-b}L${u-a} ${v-b}M${x+a} ${y+b}L${u+a} ${v+b}`,1.3)
    for(let i=1;i<4;i++){
      const X=x+(u-x)*i/4,Y=y+(v-y)*i/4
      path(plan,`M${X-a*2} ${Y-b*2}l${a*4} ${b*4}`,1.45)
    }
    walls.push([x,y,u,v])
  }
  for(const [x,y,a,b] of [[43,38,77,38],[197,38,424,38],[520,38,569,38],[46,38,46,414],[566,38,566,415],[43,411,83,411],[191,411,286,411],[330,411,441,411],[540,411,569,411]])cut(x,y,a,b,8)
  for(const args of [[77,38,197,38],[424,38,520,38],[83,411,191,411],[441,411,540,411],[286,411,330,411]])glass(...args)
  for(const args of [[46,184,177,184],[217,38,217,184],[217,240,217,411],[378,38,378,171],[378,211,378,355],[378,398,378,411],[378,228,566,228],[217,179,235,179],[272,179,378,179]])cut(...args,5.4)
  for(const [x,y,a,l] of [[177,184,-90,40],[378,171,0,40],[235,179,-90,37],[378,355,0,43],[286,411,-90,44]]){
    const hinge=group(plan,`translate(${x} ${y}) rotate(${a})`)
    path(hinge,`M0 0H${l}`,2.3);path(hinge,`M${l} 0A${l} ${l} 0 0 1 0 ${l}`,.9)
  }
  for(const [x,y,u,v] of [[269,204,351,204],[269,344,351,344],[269,204,269,344],[351,204,351,344]])walls.push([x,y,u,v])
  path(plan,'M46 9V30M217 10V30M378 10V30M566 10V30M35 21H577M15 38H38M15 184H38M15 411H38M26 27V422M46 421V445M566 421V445M34 435H577',.82)
  for(const [x,y] of [[46,21],[217,21],[378,21],[566,21],[26,38],[26,184],[26,411],[46,435],[566,435]])path(plan,`M${x-4} ${y+4}l8-8`,1.65)
  const cone=path(plan,'',1.5,accent,accent,.37),axis=path(plan,'',1.4,'none',accent)
  axis.setAttribute('stroke-dasharray','5 3')
  const markers=cams.map(([x,y,a],i)=>{
    const marker=group(plan,`translate(${x} ${y})`,{class:'camera',role:'button',tabindex:'0','aria-label':names[i]})
    svg('circle',{r:24,fill:'transparent'},marker)
    svg('circle',{r:16,fill:'none',class:'target'},marker)
    const pin=circle(marker,0,0,10.6,paper,1.7)
    const dir=path(marker,'M-4 -5L6 0L-4 5L-2 0Z',.75,ink)
    dir.setAttribute('transform',`rotate(${a})`)
    return {marker,pin,dir}
  })
  // Clip each sight ray against the first opaque partition.
  function hit(x,y,t){
    const u=Math.cos(t*rad),v=Math.sin(t*rad)
    let d=168
    for(const [a,b,c,e] of walls){
      const X=c-a,Y=e-b,det=u*Y-v*X
      if(Math.abs(det)<.00001)continue
      const r=((a-x)*Y-(b-y)*X)/det,s=((a-x)*v-(b-y)*u)/det
      if(r>0&&r<d&&s>=0&&s<=1)d=r
    }
    return [x+u*d,y+v*d]
  }
  let active=0,announced=0
  function pose(a,b,t){
    const current=t<.5?a:b
    active=current
    name.textContent=names[current]
    picture.setAttribute('aria-label',names[current]+'. Show next room')
    frames.forEach(({node,photo},i)=>{
      node.hidden=i!==a&&i!==b
      if(node.hidden)return
      node.style.zIndex=i===b?'2':'1'
      node.style.clipPath=i===b&&a!==b?`inset(0 0 0 ${(1-t)*100}%)`:'none'
      photo.style.transform=a===b?'none':`translateX(${i===b?8*(1-t):-6*t}%) scale(${1+(i===b?1-t:t)*.18})`
    })
    for(let i=0;i<markers.length;i++){
      const {marker,pin,dir}=markers[i]
      marker.setAttribute('aria-pressed',String(i===current))
      pin.setAttribute('fill',i===current?accent:paper);pin.setAttribute('stroke',i===current?accent:ink)
      for(const prop of ['fill','stroke'])dir.setAttribute(prop,i===current?paper:ink)
    }
    const [x,y,angle]=cams[current]
    const spread=31*(a===b?1:.22+.78*Math.abs(2*t-1))
    let d=`M${x} ${y}`
    for(let j=0;j<=56;j++)d+='L'+hit(x,y,angle-spread+2*spread*j/56)
    cone.setAttribute('d',d+'Z');axis.setAttribute('d',`M${x} ${y}L${hit(x,y,angle)}`)
  }
  function visit(index){
    const from=active,to=(index+cams.length)%cams.length
    if(to!==announced){
      announced=to
      root.dispatchEvent(new CustomEvent('select',{detail:{index:to},bubbles:true,composed:true}))
    }
    api.tween(685,t=>pose(from,to,.5-.5*Math.cos(Math.PI*t)))
  }
  api.on(plan,'click',e=>{
    const m=plan.getScreenCTM()
    if(!m)return
    const x=(e.clientX-m.e)/m.a,y=(e.clientY-m.f)/m.d
    const distances=cams.map(([u,v])=>(u-x)**2+(v-y)**2)
    visit(distances.indexOf(Math.min(...distances)))
  })
  api.on(picture,'click',()=>visit(active+1))
  markers.forEach(({marker},i)=>api.on(marker,'keydown',e=>{
    if(e.key===' '||e.key==='Enter'){e.preventDefault();visit(i)}
  }))
  api.on(scene,'keydown',e=>{
    const j={ArrowRight:active+1,ArrowDown:active+1,ArrowLeft:active-1,ArrowUp:active-1,Home:0,End:5}[e.key]
    if(typeof j!=='number')return
    e.preventDefault();visit(j);markers[(j+6)%6].marker.focus({preventScroll:true})
  })
  pose(0,0,0)
  function seek(t){
    const v=t*5,i=Math.min(Math.floor(v),4),u=Math.max(0,Math.min(1,(v-i-.13)/.8))
    pose(i,i+1,.5-.5*Math.cos(Math.PI*u))
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
