export const meta = {
  id:'house-of-prints',title:'House of prints',kind:'component',ratio:1.55,
  tags:['architecture','floor plan','museum','staircase','directory'],
  use:'A sectional directory for a small gallery. Supply floors from street to roof with a destination on each 380 × 215 plan.',
  interaction:'Choose a floor from the index or tap an exposed slab to lift the floors above it. Use Up and Down to follow the stair.',
  defaults:{
    paper:'#dcdff3',ink:'#1a2147',accent:'#e3fa36',wall:'#fafcfe',font:'Archivo, Arial, sans-serif',
    duration:4600,initial:1,
    points:[
      {level:'G',name:'Editions',caption:'Print counter beside the courtyard',x:77,y:48},
      {level:'1',name:'Press room',caption:'Etching presses along the long wall',x:310,y:45},
      {level:'2',name:'Study',caption:'Works on paper in the reading room',x:233,y:162},
      {level:'3',name:'Terrace',caption:'Roof garden overlooking the canal',x:85,y:96}
    ]
  }
}
export function mount(root,p,api){
  const stops=(Array.isArray(p.points)&&p.points.length?p.points:meta.defaults.points).slice(0,6)
  const n=stops.length,{paper,ink,accent,wall}=p
  const clamp=v=>Math.min(n-1,Math.max(0,Number(v)||0))
  api.css(`
  .museum{position:absolute;inset:0;display:grid;grid-template-columns:63% 37%;align-items:center;user-select:none}
  .building{width:100%;height:100%;overflow:visible}
  .deck{cursor:pointer;touch-action:manipulation}
  .levels{position:relative;display:flex;flex-flow:column-reverse;align-items:flex-start;gap:min(1.7cqh,1.3cqw);padding:0 6cqw 0 1.8cqw;min-width:0}
  .levels button{cursor:pointer;display:flex;gap:.45em;align-items:baseline;background:none;border:0;text-align:left;letter-spacing:-.065em;font-size:min(3.55cqw,6.2cqh);font-weight:500;line-height:1.17;padding:0;max-width:100%}
  button .word{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  button .floor{flex:0 0 1.75em;font:500 .42em/1 'IBM Plex Mono',monospace;letter-spacing:-.02em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  button[aria-pressed=true] .word,button:hover .word{box-shadow:inset 0 -.36em var(--accent)}
  .where{position:absolute;top:calc(100% + 4cqh);left:calc(1.8cqw + 3.9cqw);right:6cqw;font-size:min(1.53cqw,3cqh);font-weight:450;line-height:1.26;letter-spacing:-.022em;display:-webkit-box;overflow:hidden;overflow-wrap:anywhere;-webkit-line-clamp:3;-webkit-box-orient:vertical}
  @container(max-aspect-ratio:1.04){
    .museum{display:block}.building{height:74%;display:block}
    .levels{flex-flow:row;align-items:baseline;justify-content:center;gap:3cqw;padding:1.5cqh 4cqw 0}
    .levels button{flex:0 1 auto;min-width:0;font-size:min(6cqw,5.3cqh);padding:.12em .2em;align-items:baseline}
    .levels .floor{font-size:.77em;flex-basis:auto}.levels button:not([aria-pressed=true]) .word{display:none}
    .levels button[aria-pressed=true] .floor{display:none}
    .where{top:calc(100% + 1.45cqh);left:6cqw;right:6cqw;text-align:center;text-wrap:balance;font-size:min(4cqw,3.8cqh);-webkit-line-clamp:2}
  }`)
  const house=api.el('div',{class:'museum'},root)
  const svg=api.svg('svg',{class:'building',viewBox:'0 0 731 747','aria-hidden':true},house)
  const levels=api.el('div',{class:'levels',role:'group','aria-label':'Gallery directory'},house)
  const caption=api.el('div',{class:'where','aria-live':'polite'},levels)
  const xy=(x,y,z=0)=>[x*.99+y*.82,-x*.417+y*.35-z]
  const poly=(parent,points,fill,stroke=ink,sw=1.6)=>api.svg('polygon',{points:points.map(v=>xy(...v).join(',')).join(' '),fill,stroke,'stroke-width':sw,'stroke-linejoin':'round'},parent)
  const line=(parent,points,stroke,width=1.7)=>api.svg('polyline',{points:points.map(v=>xy(...v).join(',')).join(' '),fill:'none',stroke,'stroke-width':width,'stroke-linejoin':'round'},parent)
  function block(parent,x,y,w,h,height,color){
    poly(parent,[[x,y],[x,y+h],[x,y+h,height],[x,y,height]],paper)
    poly(parent,[[x,y+h],[x+w,y+h],[x+w,y+h,height],[x,y+h,height]],color)
    poly(parent,[[x,y,height],[x+w,y,height],[x+w,y+h,height],[x,y+h,height]],wall)
  }
  const plan=[[0,0],[380,0],[380,215],[200,215],[200,166],[101,166],[101,215],[0,215]]
  const stack=stops.map((s,i)=>{
    const g=api.svg('g',{class:'deck'},svg)
    for(const k of [1,2,4,6,7]){
      const a=plan[k],b=plan[(k+1)%plan.length]
      poly(g,[a,b,[...b,-13],[...a,-13]],k===7?ink:paper)
    }
    const slab=poly(g,plan,wall,ink,2.1)
    const markings=api.svg('g',{},g)
    // The stair core stays in register across all floors.
    const planView=api.svg('g',{transform:'matrix(.99 -.417 .82 .35 0 0)'},markings)
    api.svg('rect',{x:19,y:124,width:62,height:71,fill:paper,stroke:ink,'stroke-width':2},planView)
    for(let k=0;k<8;k++)api.svg('path',{d:'M19 '+(132+k*8)+'h62',stroke:ink,'stroke-width':2},planView)
    api.svg('path',{d:'M49 185V132m-10 15l10 -15 10 15',fill:'none',stroke:ink,'stroke-width':3},planView)
    for(let x=14;x<370;x+=36)line(markings,[[x,0],[x,1,34]],ink,2.1)
    line(markings,[[0,0,34],[380,0,34]],ink,3)
    const upper=i===n-1
    if(!upper){
      block(markings,110,16,12,51,39,paper)
      block(markings,210,103,145,8,36,paper)
      block(markings,359,9,10,75,47,paper)
      block(markings,237,17,26,48,17,paper)
      block(markings,277,125,55,49,21,paper)
      if(i%2)block(markings,27,19,55,20,24,paper)
      else block(markings,23,70,44,21,19,paper)
    }else{
      for(const [x,y] of [[48,40],[168,36],[256,42],[330,37],[312,154]]){
        block(markings,x-16,y-16,32,32,12,paper)
        line(markings,[[x,y,13],[x,y,43]],ink,3)
        const [cx,cy]=xy(x,y,48)
        api.svg('ellipse',{cx,cy,rx:15,ry:20,fill:ink},markings)
      }
    }
    line(markings,[[380,0],[380,0,35],[380,215,35],[380,215]],ink,2)
    for(let y=21;y<215;y+=29)line(markings,[[380,y],[380,y,34]],ink,1.8)
    const x=Math.max(12,Math.min(365,+s?.x||190)),y=Math.max(14,Math.min(200,+s?.y||87))
    const path=line(markings,[[50,125],[50,93],[x>200&&y>111?185:x,93],...(x>200&&y>111?[[185,y]]:[]),[x,y]],ink,4)
    path.setAttribute('pathLength',1)
    const [cx,cy]=xy(x,y)
    const marker=api.svg('g',{transform:'translate('+cx+' '+cy+')'},markings)
    api.svg('ellipse',{cx:0,cy:0,rx:13,ry:6,fill:ink},marker)
    api.svg('path',{d:'M0 0V-63',stroke:ink,'stroke-width':3},marker)
    api.svg('path',{d:'M0 -63L31 -76V-54L0 -41Z',fill:accent,stroke:ink,'stroke-width':2},marker)
    const b=api.el('button',{type:'button','aria-label':String(s?.name??'Floor '+(i+1))},levels)
    api.el('span',{class:'floor'},b,s?.level??i)
    api.el('span',{class:'word'},b,s?.name??'')
    api.on(b,'click',()=>choose(i))
    api.on(g,'click',()=>choose(i))
    return {g,b,slab,marker,path}
  })
  let last=-1,position=clamp(Math.round(p.initial)),requested=position
  function pose(a){
    position=clamp(a)
    const index=Math.round(position),span=Math.max(1,n-1)
    stack.forEach(({g,b,slab,marker,path},i)=>{
      const d=i-position,amount=Math.max(0,1-Math.abs(d))
      const pull=Math.min(1,Math.max(0,d))
      const x=86-49*amount+33*pull
      const y=n===1?415:607-i*298/span-91*pull+24*Math.min(1,Math.max(0,-d))
      g.setAttribute('transform','translate('+x+' '+y+')')
      g.setAttribute('opacity',1-pull*.72)
      slab.setAttribute('fill',i===index?accent:wall)
      marker.setAttribute('opacity',amount)
      path.setAttribute('stroke-dasharray',amount+' 1')
      b.setAttribute('aria-pressed',String(i===index))
    })
    if(last!==index){last=index;caption.textContent=stops[index]?.caption??''}
  }
  function report(i){
    if(requested===i)return
    requested=i;root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
  }
  function choose(i){
    const from=position,end=clamp(i)
    api.tween(Math.min(p.duration,440+120*Math.abs(from-end)),t=>pose(from+(end-from)*(.5-.5*Math.cos(t*Math.PI))))
    report(end)
  }
  api.on(levels,'keydown',e=>{
    const jump={ArrowLeft:requested-1,ArrowRight:requested+1,ArrowUp:requested+1,ArrowDown:requested-1,Home:0,End:n-1}
    if(Object.hasOwn(jump,e.key)){
      e.preventDefault();const i=clamp(jump[e.key]);choose(i);stack[i].b.focus({preventScroll:true})
    }
  })
  pose(position)
  function seek(t){
    const time=t*(n-1),i=Math.floor(time),f=Math.min(1,(time-i)*1.34)
    pose(i+.5-.5*Math.cos(Math.PI*f));report(last)
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
