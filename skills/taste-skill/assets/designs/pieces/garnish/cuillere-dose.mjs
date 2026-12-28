export const meta={
  id:'cuillere-dose',title:'À la cuillère',kind:'component',ratio:1.55,
  tags:['ratio','dressing','silver','liquid'],
  use:'Build a four-spoon vinaigrette by changing the contents of individual spoons.',
  interaction:'Tap any spoon or focus it and press Space to exchange its ingredient. Read the updated amounts on either side.',
  defaults:{paper:'#34292e',ink:'#f7f5e7',accent:'#d2ce35',font:'Newsreader, Georgia, serif',oil:'Olive oil',acid:'Balsamic',unit:'tbsp',duration:2200}
}
export function mount(root,p,api){
  api.css(`
    .lay{position:absolute;inset:0;user-select:none;background:radial-gradient(ellipse at 28% 8%,#fff1,transparent 71%)}
    svg{width:100%;height:100%;display:block}
    .spoon{cursor:pointer;outline:none;touch-action:manipulation}
    .spoon:focus-visible .highlight{stroke:var(--ink);stroke-width:6;stroke-dasharray:12 9}
    .measure{position:absolute;bottom:8%;text-align:center;line-height:1;width:27%;white-space:nowrap;pointer-events:none}
    .measure strong{font:500 min(4.5cqw,7.2cqh)/1 var(--font);letter-spacing:-.043em;display:block;overflow:hidden;text-overflow:ellipsis}
    .measure small{font:400 min(2.4cqw,3.8cqh)/1.6 'DM Sans',Arial,sans-serif;letter-spacing:-.03em}
    .oil{left:3%}.acid{right:3%}.oil small{color:var(--accent)}
    @container (aspect-ratio < 11/10){.measure{bottom:min(8%,8cqw);width:31%}.oil{left:1.5%}.acid{right:1.5%}.measure strong{font-size:6.25cqw}.measure small{font-size:4cqw}}
  `)
  const lay=api.el('div',{class:'lay',role:'group','aria-label':'Dressing proportions'},root)
  const s=api.svg,svg=s('svg',{viewBox:'0 0 1200 800',preserveAspectRatio:'xMidYMax meet'},lay)
  const defs=s('defs',{},svg)
  function paint(id,stops,radial=false){
    const attrs=radial?{id,cx:'.32',cy:'.27',r:'.83'}:{id,x1:'0%',x2:'100%',y1:'0%',y2:'8%'}
    const gradient=s(radial?'radialGradient':'linearGradient',attrs,defs)
    for(const [offset,color,alpha] of stops)s('stop',{offset,'stop-color':color,'stop-opacity':alpha??1},gradient)
  }
  paint('silver',[[0,'#2d2925'],[.016,'#a9a89f'],[.036,'#fafbf8'],[.06,'#88827b'],[.12,'#51534e'],[.2,'#b3b3af'],[.275,'#f3f5ef'],[.53,'#898a83'],[.65,'#353837'],[.81,'#9b9d98'],[.92,'#fafafa'],[.96,'#3b3c38'],[1,'#edeee6']])
  paint('inside',[[0,'#272425'],[.18,'#dcdeda'],[.245,'#fffff6'],[.45,'#545149'],[.58,'#262724'],[.72,'#b8bbb0'],[.83,'#fcfff5'],[1,'#605e54']])
  paint('stem',[[0,'#191a1c'],[.06,'#a19f98'],[.125,'#efeee7'],[.21,'#bdbeb9'],[.5,'#70716e'],[.72,'#bfc4bc'],[.89,'#fffcf4'],[.95,'#454640'],[1,'#96968e']])
  paint('huile',[[0,'#fee975'],[.35,'var(--accent)'],[.65,'#b39d0c'],[.82,'#a89003'],[1,'#504a04']],true)
  paint('acide',[[0,'#6a2220'],[.15,'#390909'],[.52,'#1c0307'],[.8,'#110309'],[1,'#570d0a']],true)
  paint('glass',[[0,'#fff',.41],[.09,'#fff',.1],[.14,'#fff',.33],[.24,'#fff',.13],[.28,'#fff',0],[.8,'#1a1400',.09],[.94,'#fff',.23],[1,'#fdf8ee',.46]])
  const outer='M0 -155 C80 -155 118 -43 113 31 Q107 149 0 157 Q-107 149 -113 31 C-118 -43 -80 -155 0 -155 Z'
  const handle='M-26 135 Q-9 175 -14 248 L-24 892 Q0 913 24 892 L14 248 Q9 175 26 135 Z'
  const metal=s('g',{id:'metal'},defs)
  s('path',{d:handle,fill:'url(#stem)',stroke:'#232023','stroke-width':1},metal)
  s('path',{d:outer,fill:'url(#silver)',stroke:'#bfbab2','stroke-width':2.8},metal)
  s('path',{d:outer,fill:'url(#inside)',stroke:'#fffbf6','stroke-width':1.4,transform:'scale(.956 .958)'},metal)
  const left=api.el('div',{class:'measure oil'},lay),right=api.el('div',{class:'measure acid'},lay)
  api.el('strong',{},left,p.oil);api.el('strong',{},right,p.acid)
  const oils=api.el('small',{},left),acids=api.el('small',{},right)
  const initial=[0,0,0,1],final=[1,0,1,0]
  const arrangement=[[199,322,-26],[462,216,-8.4],[738,216,8.4],[1001,322,26]]
  const spoons=arrangement.map(([x,y,a],i)=>{
    const part=s('g',{class:'spoon',role:'button',tabindex:0,transform:'translate('+x+' '+y+') rotate('+a+')'},svg)
    const shade=s('g',{transform:'translate(13 17)',fill:'#080504',opacity:.43,style:'filter:blur(8px)'},part)
    for(const d of [outer,handle])s('path',{d},shade)
    s('use',{href:'#metal'},part)
    const pool=s('g',{},part)
    s('path',{d:outer,fill:'url(#huile)'},pool)
    const vinegar=s('path',{d:outer,fill:'url(#acide)'},pool)
    s('path',{d:outer,fill:'url(#glass)',stroke:'#1006006e','stroke-width':4},pool)
    s('path',{d:'M-99 -20 Q-83 -120 -25 -140 Q-81 -99 -99 -20 M41 134 Q91 104 96 62 Q95 113 41 134',fill:'#fffdeb',opacity:.91},pool)
    s('path',{d:'M-80 -72 Q-61 -117 -28 -126 L-35 -112 Q-65 -92 -80 -72',fill:'#fff',opacity:.65},pool)
    s('path',{class:'highlight',d:outer,fill:'transparent',transform:'scale(1.05)'},part)
    return {part,pool,vinegar,value:initial[i]}
  })
  // Keep the handle tips beyond the print edge and leave a channel for each stem.
  api.resize((w,h)=>{
    const portrait=w<1.1*h
    svg.setAttribute('viewBox',portrait?'0 0 1200 1050':'0 0 1200 800')
    spoons.forEach(({part},i)=>{
      const [x,y,a]=arrangement[i]
      const tilt=portrait?[-23.75,-7.5,7.5,23.75][i]:a
      part.setAttribute('transform','translate('+x+' '+y+') rotate('+tilt+')')
    })
  })
  function render(values){
    let count=0
    spoons.forEach((v,i)=>{
      const x=values[i],change=Math.sin(x*Math.PI),n=Math.round(x)
      count+=n;v.value=x
      v.pool.setAttribute('transform','translate('+(-6*change)+' '+(10*change)+') scale('+(.859-.161*change)+' '+(.847-.22*change)+')')
      v.vinegar.setAttribute('opacity',x*x*(3-2*x))
      const here=n?p.acid:p.oil,next=n?p.oil:p.acid
      v.part.setAttribute('aria-label','Spoon '+(i+1)+', '+here+'. Change to '+next)
    })
    oils.textContent=(4-count)+' '+p.unit;acids.textContent=count+' '+p.unit
  }
  function change(index){
    const start=spoons.map(v=>v.value)
    const goal=start.map((v,i)=>i===index?1-Math.round(v):Math.round(v))
    api.tween(p.duration*.29,t=>render(start.map((v,i)=>v+(goal[i]-v)*t*t*(3-2*t))))
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  for(const [index,{part}] of spoons.entries()){
    api.on(part,'click',()=>change(index))
    api.on(part,'keydown',e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();change(index)}})
  }
  function seek(t){render(initial.map((v,i)=>v+(final[i]-v)*Math.max(0,Math.min(1,(t-.15*i)/.55))))}
  seek(0)
  return {seek,play(){api.tween(p.duration,seek)}}
}
