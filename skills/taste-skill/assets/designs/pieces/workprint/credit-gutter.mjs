export const meta={
  id:'credit-gutter',title:'Credit gutter',kind:'component',
  tags:['typesetting','film credits','spacing','alignment'],
  use:'Set the space between roles and names independently from the leading of a film credit block.',
  interaction:'Pull the guides sideways for the gutter or vertically for leading. The arrow keys make fine changes. Toggle the guides for a clean proof. Escape resets the spacing.',
  ratio:1.55,defaults:{paper:'#39172c',ink:'#ffeed7',accent:'#f2a9ae',font:'Instrument Serif, Georgia, serif',
    roles:['Written by','Photography','Picture edit','Original score'],
    names:['Rina Moretti','Jonas Vidal','Anja Beck','Nico Valero'],gap:1.08,leading:1.22,duration:2900}
}

export function mount(root,p,api){
  api.css(`
    .stage{position:absolute;inset:2% 4% 14%;display:grid;place-items:center}
    .credit{position:relative;font-size:100px;line-height:1;letter-spacing:-.03em}
    .line{position:absolute;left:0;display:flex;align-items:baseline;gap:var(--gap);white-space:nowrap}
    .role{font:500 .214em/1.1 'Archivo',Arial,sans-serif;letter-spacing:.065em;text-transform:uppercase;
      text-align:right;white-space:nowrap;transform:translateY(-.46em)}
    .who{width:max-content}
    .tool{position:absolute;top:-.12em;bottom:-.12em;cursor:move;touch-action:none;color:var(--accent);z-index:2;
      background:linear-gradient(to right,transparent 30%,color-mix(in srgb,var(--accent) 4%,transparent) 50%,transparent 70%)}
    .tool:before,.tool:after{content:'';position:absolute;inset:0 auto 0 0;width:1px;
      background:currentColor;opacity:.5}
    .tool:after{left:auto;right:0}
    .tool svg{display:block;width:min(.72em,95%);height:1.15em;position:absolute;inset:50% auto auto 50%;
      transform:translate(-50%,-50%);overflow:visible}
    .tool:focus-visible{outline-offset:3px}
    .clean .tool{visibility:hidden}
    .compose{position:absolute;inset:86% 0 2%;display:flex;justify-content:center;align-items:center;
      gap:3.2em;font:500 min(1.7cqw,3.2cqh)/1.2 'DM Sans',Arial,sans-serif;font-variant-numeric:tabular-nums}
    .values{display:flex;gap:2.5em;color:var(--accent)}
    .values b{margin-left:.5em;color:var(--ink);font-weight:500}
    button{display:inline-flex;align-items:center;gap:.6em;color:inherit;cursor:pointer;background:none;
      padding:.5em .15em;border:none;white-space:nowrap}
    button:hover{color:var(--accent)}
    button svg{width:1.25em;height:1.25em}
    .clean .values{display:none}
    .clean button{opacity:.74}
    @container (aspect-ratio < 11/10){
      .compose{font-size:min(3.4cqw,3.6cqh);gap:1.4em}
      .values{gap:1.3em}
    }
  `)
  const stage=api.el('div',{class:'stage'},root)
  const credit=api.el('div',{class:'credit'},stage)
  const names=Array.isArray(p.names)&&p.names.length?p.names.slice(0,8):meta.defaults.names
  const lines=names.map((name,i)=>{
    const row=api.el('div',{class:'line'},credit)
    const role=api.el('span',{class:'role'},row,p.roles?.[i]||'')
    const who=api.el('span',{class:'who'},row,name)
    return {row,role,who}
  })
  const tool=api.el('div',{class:'tool',role:'group',tabindex:0,
    'aria-label':'Credit spacing. Left and right change the gutter. Up and down change the line height.'},credit)
  const arrows=api.svg('svg',{viewBox:'0 0 52 82','aria-hidden':true},tool)
  api.svg('path',{d:'M26 3V79M19 11 26 3 33 11M19 71 26 79 33 71M2 41H50M10 33 2 41 10 49M42 33 50 41 42 49',
    fill:'none',stroke:'currentColor','stroke-width':1.5},arrows)
  const bottom=api.el('div',{class:'compose'},root)
  const values=api.el('div',{class:'values'},bottom)
  const gapLabel=api.el('b',{},api.el('span',{},values,'Gap'))
  const lineLabel=api.el('b',{},api.el('span',{},values,'Leading'))
  const guides=api.el('button',{type:'button','aria-pressed':true},bottom)
  const eye=api.svg('svg',{viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':1.5,'aria-hidden':true},guides)
  api.svg('path',{d:'M1 12Q12 -4 23 12Q12 28 1 12Z'},eye)
  api.svg('circle',{cx:12,cy:12,r:3.1},eye)
  api.el('span',{},guides,'Guides')
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
  const initial=[clamp(+p.gap||1,.48,1.98),clamp(+p.leading||1.25,1,1.52)]
  let spacing=initial,unit=1,roleWidth=0,nameWidth=0,grab=null
  function draw(gap,leading){
    spacing=[clamp(gap,.48,1.98),clamp(leading,1,1.52)]
    const [g,l]=spacing
    credit.style.width=roleWidth+nameWidth+g+'em'
    credit.style.height=1+(lines.length-1)*l+'em'
    credit.style.setProperty('--gap',g+'em')
    lines.forEach(({role,row},i)=>{
      role.style.width=roleWidth*unit+'px'
      row.style.top=i*l+'em'
    })
    tool.style.left=roleWidth+'em'
    tool.style.width=g+'em'
    gapLabel.textContent=g.toFixed(2)+' em'
    lineLabel.textContent=l.toFixed(2)+' em'
  }
  function fit(){
    if(api.signal.aborted)return
    credit.style.fontSize='100px'
    for(const {role} of lines)role.style.width='max-content'
    roleWidth=Math.max(...lines.map(({role})=>role.offsetWidth))*.01
    nameWidth=Math.max(...lines.map(({who})=>who.offsetWidth))*.01
    unit=Math.max(1,Math.min(stage.clientWidth/(roleWidth+nameWidth+2.06),stage.clientHeight/(1.42+(lines.length-1)*1.52)))
    credit.style.fontSize=unit+'px'
    draw(...spacing)
  }
  function send(){
    root.dispatchEvent(new CustomEvent('select',{detail:{index:0,gap:spacing[0],leading:spacing[1]},bubbles:true,composed:true}))
  }
  api.resize(fit)
  root.ownerDocument.fonts?.ready.then(fit)
  api.on(tool,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();tool.setPointerCapture(e.pointerId)
    grab={x:e.clientX,y:e.clientY,id:e.pointerId,spacing}
  })
  api.on(tool,'pointermove',e=>{
    if(grab?.id!==e.pointerId)return
    draw(grab.spacing[0]+(e.clientX-grab.x)/unit,grab.spacing[1]+(e.clientY-grab.y)/(unit*2.7))
  })
  api.on(tool,'pointerup',e=>{if(grab?.id===e.pointerId){grab=null;send()}})
  api.on(tool,'pointercancel',e=>{if(grab?.id===e.pointerId){draw(...grab.spacing);grab=null}})
  api.on(tool,'keydown',e=>{
    const d={ArrowLeft:[-.04,0],ArrowRight:[.04,0],ArrowUp:[0,-.02],ArrowDown:[0,.02]}[e.key]
    if(!d&&e.key!=='Escape')return
    api.stop();e.preventDefault()
    draw(...(d?spacing.map((v,i)=>v+d[i]):initial));send()
  })
  api.on(guides,'click',()=>{
    const clean=root.classList.toggle('clean')
    guides.setAttribute('aria-pressed',String(!clean))
  })
  function seek(t){
    const points=[initial,[1.95,1.42],[.55,1.04],[.81,1.46]]
    const i=Math.min(2,Math.floor(t*3)),u=.5-.5*Math.cos(Math.PI*(t*3-i))
    draw(...points[i].map((v,j)=>v+(points[i+1][j]-v)*u))
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
