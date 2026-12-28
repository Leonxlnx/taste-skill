export const meta={
  id:'carriage-party',title:'Carriage party',kind:'component',tags:['seating','rail travel','availability','group selection'],
  use:'Locate seats together at one table on a 32-seat railway carriage. The seat finder prefers side-by-side pairs and never splits a party across the aisle.',
  interaction:'Tap an open seat or drag between tables. Arrows move to a nearby selection. Plus and minus adjust party size. Escape restores the original places.',
  ratio:1.6,
  defaults:{paper:'#eeefec',ink:'#222a32',accent:'#c83234',font:'DM Sans, system-ui, sans-serif',
    coach:'D',fare:32,party:3,blocked:[2,3,10,11,14,18,26,29,30],duration:3400}
}
export function mount(root,p,api){
  api.css(`
    .hall{position:absolute;inset:0;user-select:none;--body:min(2.15cqw,3.8cqh)}
    .map{position:absolute;width:100%;height:79%;top:0;touch-action:pan-y;cursor:pointer}
    .map.upright{touch-action:pan-x}
    .map:focus-visible{outline-offset:-4px;outline-color:var(--accent)}
    .map text{font-family:var(--font);pointer-events:none;letter-spacing:-.03em}
    .chair{cursor:pointer}
    .chair.sold{cursor:not-allowed}
    .chair:not(.sold):hover .cushion{stroke:var(--accent);stroke-width:3}
    .summary{position:absolute;left:8%;right:8%;bottom:3.1%;height:17%;border-top:1px solid color-mix(in srgb,var(--ink) 24%,transparent);display:flex;align-items:center;justify-content:space-between;padding-top:1.4%;font-size:var(--body);font-variant-numeric:tabular-nums;white-space:nowrap;letter-spacing:-.02em}
    .number{display:flex;gap:.52em;align-items:center}
    .number span{min-width:3.3em;text-align:center}
    button{display:grid;place-items:center;cursor:pointer;width:1.85em;height:1.85em;border-radius:50%;border:1px solid color-mix(in srgb,var(--ink) 45%,transparent);background:none;padding:0}
    button svg{width:53%}
    button:disabled{opacity:.35;cursor:default}
    button:enabled:hover{color:var(--paper);background:var(--ink)}
    output{font-size:1.26em;font-weight:630;letter-spacing:-.045em;color:var(--accent)}
    .price{min-width:3.55em;text-align:right;font-size:1.35em;letter-spacing:-.04em}
    @container(max-aspect-ratio:1.23){
      .summary{font-size:min(3.43cqw,3.65cqh);left:5%;right:5%;height:14%;bottom:3%}
      .price{font-size:1.21em;min-width:auto}
      output{font-size:1.13em}
      .number{gap:.38em}
      button{width:2.08em;height:2.08em}
    }
  `)
  const hall=api.el('div',{class:'hall'},root)
  const map=api.svg('svg',{class:'map',role:'slider',tabindex:'0','aria-label':'Available seats together at a table','aria-valuemin':1},hall)
  const ink='var(--ink)',paper='var(--paper)',accent='var(--accent)'
  const world=api.svg('g',{},map)
  const rect=(g,x,y,width,height,rx,fill,attrs={})=>api.svg('rect',{x,y,width,height,rx,fill,...attrs},g)
  const line=(d,stroke,width,attrs={})=>api.svg('path',{d,fill:'none',stroke,'stroke-width':width,...attrs},world)
  const pale='color-mix(in srgb,var(--ink) 10%,var(--paper))'
  rect(world,43,47,914,406,64,ink,{opacity:.075})
  rect(world,43,40,914,406,64,accent)
  rect(world,53,56,894,374,52,'#fdfdfa')
  for(const x of [51,949]){
    const f=x<100?1:-1
    rect(world,x-12,166,24,154,5,ink)
    rect(world,x-10,174,20,138,3,pale)
    for(let i=0;i<5;i++)line('M'+(x-8+i*4)+' 175v136',ink,1.35,{opacity:.65})
    line('M'+(x+45*f)+' 60V194M'+(x+45*f)+' 292V426',ink,5,{opacity:.18})
  }
  for(const y of [42,427]){
    for(let i=0;i<4;i++){
      const x=200+200*i
      rect(world,x-74,y,148,17,5,ink)
      rect(world,x-69,y+4,138,9,3,'#c7e0e7')
      rect(world,x-2,y,4,17,0,ink)
    }
  }
  for(const x of [300,500,700])line('M'+x+' 57V192M'+x+' 294V429',ink,2.25,{opacity:.15})
  const direction=api.svg('g',{},world)
  api.svg('path',{d:'M138 243h258m208 0h258m-14-12 14 12-14 12',stroke:ink,'stroke-width':2,fill:'none',opacity:.43},direction)
  const coach=api.svg('text',{x:500,y:252,fill:ink,'font-size':26,'font-weight':640,'text-anchor':'middle'},world,'Coach '+p.coach)
  if(String(p.coach).length>3){coach.setAttribute('textLength',156);coach.setAttribute('lengthAdjust','spacingAndGlyphs')}
  const positions=[],blocked=new Set((p.blocked||[]).map(Number))
  for(let bay=0;bay<8;bay++){
    const x=200+(bay%4)*200,y=bay<4?138:348
    rect(world,x-20,y-63,40,126,9,pale)
    line('M'+x+' '+(y-61)+'v122',ink,1.2,{opacity:.18})
    for(let j=0;j<4;j++){
      const n=4*bay+j+1,side=j<2?1:-1
      const cx=x-54*side,cy=y+([0,3].includes(j)?-34:34)
      const group=api.svg('g',{class:'chair'+(blocked.has(n)?' sold':''),transform:'translate('+cx+' '+cy+')','aria-hidden':true},world)
      api.svg('title',{},group,'Seat '+n+(blocked.has(n)?' · Taken':' · Table '+(bay+1)))
      rect(group,-33,-32,66,64,0,'transparent')
      const body=api.svg('g',{transform:'scale('+side+' 1)'},group)
      const seat=rect(body,-26,-28,53,56,9,paper,{class:'cushion',stroke:ink,'stroke-width':1.5})
      const back=api.svg('path',{d:'M7 -28H-20Q-29 -28-29-19V19Q-29 28-20 28H7',stroke:ink,'stroke-linecap':'round','stroke-width':5,fill:'none'},body)
      const label=api.svg('text',{x:0,y:7,fill:ink,'font-size':20,'font-weight':650,'text-anchor':'middle'},group,n)
      if(blocked.has(n)){
        body.setAttribute('opacity',.18)
        seat.setAttribute('fill',ink)
        label.textContent=''
        api.svg('path',{d:'M-6 -6 6 6M-6 6 6-6',stroke:ink,'stroke-width':2.8,opacity:.48},group)
      }
      positions.push({n,x:cx,y:cy,group,seat,back,label})
    }
  }
  const summary=api.el('div',{class:'summary'},hall)
  const number=api.el('div',{class:'number'},summary)
  const button=(name,d)=>{
    const el=api.el('button',{type:'button','aria-label':name},number)
    const s=api.svg('svg',{viewBox:'0 0 20 20','aria-hidden':true},el)
    api.svg('path',{d,stroke:'currentColor','stroke-width':1.7,'stroke-linecap':'round'},s)
    return el
  }
  const less=button('One fewer seat','M3 10h14')
  const qty=api.el('span',{},number)
  const more=button('One more seat','M3 10h14M10 3v14')
  const choice=api.el('output',{'aria-live':'off'},summary)
  const price=api.el('span',{class:'price'},summary)
  const groups=[[],[],[],[],[]]
  const subsets=[[1],[2],[3],[4],[1,2],[3,4],[1,4],[2,3],[1,2,3],[2,3,4],[1,3,4],[1,2,4],[1,2,3,4]]
  for(let bay=0;bay<8;bay++)for(const slots of subsets){
    const nums=slots.map(n=>bay*4+n),k=nums.length
    if(nums.some(n=>blocked.has(n)))continue
    const avg=key=>nums.reduce((sum,n)=>sum+positions[n-1][key],0)/k
    groups[k].push({bay,nums,index:groups[k].length,k,x:avg('x'),y:avg('y'),rank:k===2&&slots[1]-slots[0]!==1||k===2&&slots[0]===2?1:0})
  }
  const closest=(list,loc,metric=g=>(g.x-loc.x)**2+(g.y-loc.y)**2+g.rank*1400)=>list.reduce((best,g)=>!best||metric(g)<metric(best)?g:best,null)
  const max=groups.reduce((a,g,i)=>g.length?i:a,0)
  const start=closest(groups[Math.min(max,Math.max(1,Math.round(Number(p.party)||3)))],{x:380,y:135})
  let current=start,drag=null,heights=[],vertical=false
  const scores=run=>positions.map(({n})=>Number(!!run&&run.nums.includes(n)))
  function paint(run,weights){
    current=run;heights=weights
    positions.forEach(({seat,back,label,n},i)=>{
      if(blocked.has(n))return
      const v=weights[i]
      const tint='color-mix(in srgb,'+accent+' '+(v*100)+'%,'+paper+')'
      const stroke='color-mix(in srgb,'+accent+' '+(v*100)+'%,'+ink+')'
      seat.setAttribute('fill',tint)
      seat.setAttribute('stroke',stroke)
      seat.setAttribute('transform','translate('+(v*3)+' 0)')
      back.setAttribute('stroke',stroke)
      label.setAttribute('fill',v>.52?'white':ink)
    })
    less.disabled=!run||run.k<=1
    more.disabled=!run||run.k>=max
    if(!run){
      qty.textContent='0 seats';choice.textContent='Sold out';price.textContent=''
      map.setAttribute('aria-disabled','true');map.setAttribute('aria-valuenow','1');map.setAttribute('aria-valuemax','1')
      return
    }
    const {nums,k}=run
    const amount=k*Number(p.fare)
    qty.textContent=k+(k===1?' seat':' seats')
    choice.textContent=nums.join(', ')
    price.textContent='£'+(Number.isInteger(amount)?amount:amount.toFixed(2))
    map.setAttribute('aria-valuemax',groups[k].length)
    map.setAttribute('aria-valuenow',run.index+1)
    map.setAttribute('aria-valuetext',qty.textContent+' in coach '+p.coach+', '+choice.textContent+', '+price.textContent)
  }
  function notify(){
    if(current)root.dispatchEvent(new CustomEvent('select',{detail:{index:current.index,coach:p.coach,seats:[...current.nums]},bubbles:true,composed:true}))
  }
  function interpolate(a,b,t){
    return a.map((v,i)=>{
      const f=Math.min(1,Math.max(0,(t-i%4*.085)/.745))
      return v+(b[i]-v)*(.5-.5*Math.cos(Math.PI*f))
    })
  }
  function choose(run){
    if(!run)return
    const a=heights,b=scores(run)
    api.tween(315,t=>paint(run,interpolate(a,b,t)))
    notify()
  }
  function adjust(k){if(current&&groups[current.k+k])choose(closest(groups[current.k+k],current))}
  api.on(less,'click',()=>adjust(-1))
  api.on(more,'click',()=>adjust(1))
  api.on(map,'keydown',e=>{
    if(!current)return
    const list=groups[current.k],{x,y}=current
    const dest={Home:list[0],End:list.at(-1),Escape:start}
    if(e.key==='+'||e.key==='-'||e.key==='='){e.preventDefault();adjust(e.key==='-'?-1:1);return}
    if(e.key in dest){e.preventDefault();choose(dest[e.key]);return}
    const dir={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key]
    if(!dir)return
    e.preventDefault()
    const [u,v]=vertical?[dir[1],-dir[0]]:dir
    const along=g=>(g.x-x)*u+(g.y-y)*v,across=g=>Math.abs((g.x-x)*v-(g.y-y)*u)
    choose(closest(list.filter(g=>along(g)>.1),current,g=>along(g)+across(g)*2+g.rank*5))
  })
  const hit=e=>{
    const point=map.createSVGPoint()
    point.x=e.clientX;point.y=e.clientY
    const pt=point.matrixTransform(world.getScreenCTM().inverse())
    let best=null,dist=2450
    for(const seat of positions){
      const d=(pt.x-seat.x)**2+(pt.y-seat.y)**2
      if(d<dist){best=seat;dist=d}
    }
    if(!best||!current||blocked.has(best.n))return
    const match=closest(groups[current.k].filter(g=>g.nums.includes(best.n)),best)
    if(match&&match!==current)choose(match)
  }
  api.on(map,'pointerdown',e=>{
    if(e.button||drag)return
    drag={id:e.pointerId,from:current}
    map.setPointerCapture(e.pointerId);hit(e)
  })
  api.on(map,'pointermove',e=>{if(e.pointerId===drag?.id)hit(e)})
  const end=e=>{if(e.pointerId===drag?.id){if(e.type==='pointercancel')choose(drag.from);drag=null}}
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(map,name,end)
  api.resize((w,h)=>{
    vertical=w<h
    const span=Math.min(825,Math.max(486,1000*(vertical?w/(h*.79):h*.79/w)))
    const factor=span/486
    map.setAttribute('viewBox',vertical?'0 0 '+span+' 1000':'0 0 1000 '+span)
    world.setAttribute('transform',(vertical?'translate('+span+' 0) rotate(90) ':'')+'scale(1 '+factor+')')
    map.classList.toggle('upright',vertical)
    for(const {label} of positions)label.setAttribute('transform','scale(1 '+1/factor+') rotate('+(vertical?-90:0)+') scale('+Math.min(1.34,factor)+')')
    coach.setAttribute('transform','translate(500 243) scale(1 '+1/factor+') translate(-500 -243)')
  })
  function seek(t){
    if(!start)return
    const path=[start,closest(groups[start.k],{x:790,y:150}),closest(groups[Math.min(max,start.k+1)],{x:400,y:348})]
    const u=Math.min(2,Math.max(0,(t-.08)*2.34)),index=Math.min(1,Math.floor(u))
    const a=path[index],b=path[index+1]
    paint(u-index<.5?a:b,interpolate(scores(a),scores(b),u-index))
  }
  paint(start,scores(start))
  return {seek,play(){api.tween(p.duration,seek)}}
}
