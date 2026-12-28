export const meta = {
  id:'kiln-turnout',title:'Kiln turnout',kind:'component',ratio:1.75,
  tags:['railway','switch','logistics','ceramics','process'],
  use:'A three-way railway switch for a workshop process. Route a small train to a siding and inspect its cargo.',
  interaction:'Press a track or destination. The train backs clear before the points change. Use arrow keys to select the adjoining siding.',
  defaults:{
    paper:'#291d2c',ink:'#f5abdc',accent:'#e3fa5a',font:'Anton, Impact, sans-serif',
    duration:4800,initial:0,
    points:[
      {name:'Form',caption:'Throw the bodies on a wheel.'},
      {name:'Fire',caption:'Stack the dry pots in the kiln.'},
      {name:'Glaze',caption:'Dip each piece by hand.'}
    ]
  }
}
export function mount(root,p,api){
  const stops=meta.defaults.points.map((d,i)=>p.points?.[i]??d)
  const {paper,ink,accent}=p
  api.css(`
  .yard{position:absolute;inset:0;user-select:none;isolation:isolate}
  .rails{position:absolute;left:0;top:0;width:67%;height:100%;overflow:hidden}
  .choices{position:absolute;inset:0 2% 0 69%;display:flex;flex-direction:column;justify-content:space-around}
  .choices button{cursor:pointer;position:relative;padding:0;background:none;border:0;text-align:left;overflow:visible;line-height:1;letter-spacing:-.032em;font-size:min(9.4cqw,15cqh);touch-action:manipulation}
  .choices button[aria-pressed=true]{color:var(--accent)}
  .choices b{font:inherit;text-transform:uppercase;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;line-height:1.16}
  .choices button:hover b{text-decoration:underline;text-decoration-thickness:.056em;text-underline-offset:-.02em}
  .choices span{position:absolute;top:108%;left:0;right:2%;font:500 min(1.48cqw,2.7cqh)/1.08 'Archivo',Arial,sans-serif;letter-spacing:-.025em;display:none;overflow:hidden;overflow-wrap:anywhere;-webkit-line-clamp:2;-webkit-box-orient:vertical}
  .choices [aria-pressed=true] span{display:-webkit-box}
  .hit{cursor:pointer;touch-action:manipulation}
  @container(max-aspect-ratio:1.12){
    .rails{width:100%;height:73%}.choices{inset:74% 2% 13%;flex-direction:row-reverse;align-items:center}
    .choices button{text-align:center;width:31.5%;position:static;font-size:min(9cqw,10cqh)}
    .choices span{top:105%;left:7%;right:7%;font-size:min(4cqw,3.8cqh)}
  }
  `)
  const yard=api.el('div',{class:'yard'},root)
  const svg=api.svg('svg',{class:'rails',preserveAspectRatio:'none','aria-hidden':true},yard)
  const map=api.svg('g',{},svg)
  const choices=api.el('div',{class:'choices',role:'group','aria-label':'Workshop sidings'},yard)
  const path=(parent,d,stroke,width,fill='none',other={})=>api.svg('path',{d,fill,stroke,'stroke-width':width,...other},parent)
  const branch=i=>100+200*i
  const group=(parent,transform)=>api.svg('g',{transform},parent)
  // Sample the centreline into a cumulative distance table so the couplers stay together through each curve.
  const routes=stops.map((s,i)=>{
    const y=branch(i),samples=[]
    let length=0
    function add(x,y){
      const a=samples[samples.length-1]
      if(a)length+=Math.hypot(a.x-x,a.y-y)
      samples.push({x,y,d:length})
    }
    add(-340,300);add(165,300)
    for(let n=1;n<=64;n++){
      const t=n/64,k=1-t
      add(165*k**3+3*336*k*k*t+3*348*k*t*t+519*t**3,300+(y-300)*t*t*(3-2*t))
    }
    add(734,y)
    const d='M'+samples.map(a=>a.x.toFixed(2)+' '+a.y.toFixed(2)).join('L')
    const pivot=group(map)
    const sleepers=path(pivot,d,ink,40,'none',{'stroke-dasharray':'7 9'})
    const steel=path(pivot,d,ink,24)
    path(pivot,d,paper,14)
    path(pivot,d,ink,1)
    const buffer=path(pivot,'M715 '+(y-28)+'v56M704 '+(y-28)+'v56',ink,5)
    const b=api.el('button',{type:'button','aria-label':String(s.name||'Track '+(i+1))},choices)
    api.el('b',{},b,s.name);api.el('span',{},b,s.caption)
    api.on(b,'click',()=>send(i))
    function sample(distance){
      const r=Math.max(0,Math.min(length,distance))
      let j=1
      while(j<samples.length-1&&samples[j].d<r)j++
      const a=samples[j-1],z=samples[j],f=(r-a.d)/(z.d-a.d||1)
      return [a.x+(z.x-a.x)*f,a.y+(z.y-a.y)*f]
    }
    return {pivot,sleepers,steel,buffer,d,b,sample,length}
  })
  const dial=group(map,'translate(137 171)')
  path(dial,'M0 10V109',ink,4)
  path(dial,'M-45 0A45 45 0 0 1 45 0',ink,3)
  path(dial,'M-55 -17L-41 -12M0 -58V-44M55 -17L41 -12',ink,5)
  const lever=group(dial)
  path(lever,'M0 0V-63',accent,9)
  api.svg('circle',{cy:-68,r:13,fill:accent},lever)
  api.svg('circle',{r:12,fill:accent},dial)
  const rolling=group(map)
  const cars=Array.from({length:5},(_,i)=>{
    const g=group(rolling)
    path(g,'M-43 0H43',accent,6)
    path(g,'M-27 -25V25M27 -25V25',paper,13)
    path(g,'M-30 -30H26L35 -20V20L26 30H-30L-35 22V-22Z',paper,accent,4)
    if(i===0){
      path(g,'M-28 -22H6L10 -15V15L6 22H-28Z',accent,2,accent)
      path(g,'M-20 -17V17M-12 -17V17M-4 -17V17M4 -16V16',paper,3)
      path(g,'M17 -22L27 -17V17L17 22Z',accent,3)
      path(g,'M32 -10V-18M32 10V18',accent,4)
    }else{
      for(const x of [-14,14]){
        api.svg('circle',{cx:x,r:12,fill:accent},g)
        api.svg('circle',{cx:x,r:7,fill:paper},g)
        api.svg('circle',{cx:x,r:3,fill:accent},g)
      }
      path(g,'M-25 -21H25M-25 21H25',accent,3)
    }
    return g
  })
  const hit=group(map)
  routes.forEach(({d},i)=>{
    const click=path(hit,d,'transparent',82,'none',{class:'hit'})
    api.on(click,'click',()=>send(i))
  })
  const signal=api.svg('circle',{cx:137,cy:151,r:85,fill:'transparent',class:'hit'},hit)
  api.on(signal,'click',()=>send((requested+1)%3))
  const limit=x=>Math.max(0,Math.min(2,Math.round(Number(x)||0)))
  let requested=limit(p.initial),track=requested,run=1,throwAngle=requested,drawn=-1,narrow=false
  function pose(i,t,switchValue){
    track=i;run=t;throwAngle=switchValue
    if(drawn!==i){
      // Inactive tracks always overprint in the same order, even after a reverse scrub.
      routes.forEach(({pivot,b,sleepers,steel,buffer},j)=>{
        const active=i===j
        if(!active)map.insertBefore(pivot,dial)
        pivot.setAttribute('opacity',active?1:.49)
        for(const part of [sleepers,steel,buffer])part.setAttribute('stroke',active?accent:ink)
        b.setAttribute('aria-pressed',String(active))
      })
      map.insertBefore(routes[i].pivot,dial)
      drawn=i
    }
    lever.setAttribute('transform','rotate('+(switchValue-1)*63+')')
    const {sample,length}=routes[i]
    const distance=411+(length-490)*t
    cars.forEach((g,j)=>{
      const center=distance-j*82
      const [x,y]=sample(center),[ux,uy]=sample(center-22),[vx,vy]=sample(center+22)
      g.setAttribute('transform','translate('+x+' '+y+') rotate('+(Math.atan2(vy-uy,vx-ux)*180/Math.PI)+')')
    })
  }
  const ease=t=>.5-.5*Math.cos(Math.PI*Math.max(0,Math.min(1,t)))
  function transit(from,to,f,amount=1,angle=from){
    if(f<.4)pose(from,amount*(1-ease(f/.4)),angle)
    else if(f<.54)pose(f<.47?from:to,0,angle+(to-angle)*ease((f-.4)/.14))
    else pose(to,ease((f-.54)/.46),to)
  }
  function report(i){
    if(requested===i)return
    requested=i;root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
  }
  function send(index){
    const from=track,to=limit(index),where=run,angle=throwAngle
    if(from===to&&where===1){api.stop();report(to);return}
    api.tween(Math.min(p.duration,1730),t=>transit(from,to,t,where,angle));report(to)
  }
  api.on(choices,'keydown',e=>{
    const step=narrow?-1:1
    const jump={ArrowLeft:requested-step,ArrowRight:requested+step,ArrowUp:requested-1,ArrowDown:requested+1,Home:0,End:2}
    if(!Object.hasOwn(jump,e.key))return
    e.preventDefault();const i=limit(jump[e.key]);send(i);routes[i].b.focus({preventScroll:true})
  })
  api.resize((w,h)=>{
    narrow=w/Math.max(1,h)<=1.12
    svg.setAttribute('viewBox',narrow?'0 0 600 760':'0 0 760 600')
    map.setAttribute('transform',narrow?'translate(600 0) rotate(90)':'translate(0 0)')
  })
  pose(track,1,track)
  function seek(t){
    const from=t<.5?0:1,f=Math.min(1,(2*t-from)*1.13)
    transit(from,from+1,f);report(track)
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
