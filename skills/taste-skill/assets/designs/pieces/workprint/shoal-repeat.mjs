export const meta={
  id:'shoal-repeat',title:'Shoal repeat',kind:'component',
  tags:['surface design','textile','repeat tile','illustration'],
  use:'Arrange a two-ink fish print in straight, third-drop or half-drop repeats. Every successive column drops by the selected fraction of a tile.',
  interaction:'Pull the fabric vertically to change the drop. Choose an exact repeat under the print or use the arrow keys to step between them.',
  ratio:1.55,defaults:{paper:'#133f60',ink:'#f3f1e2',accent:'#fa795a',font:'Manrope, Arial, sans-serif',duration:2900}
}

export function mount(root,p,api){
  api.css(`
    .cloth{position:absolute;inset:0 0 15%;cursor:ns-resize;touch-action:pan-x;overflow:hidden}
    .cloth:focus-visible{outline-offset:-4px}
    .cloth>svg{display:block;width:100%;height:100%;pointer-events:none}
    .repeat{position:absolute;inset:85% 0 0;display:flex;align-items:stretch;justify-content:center;gap:6.5cqw;
      background:var(--ink);color:var(--paper)}
    button{display:flex;align-items:center;justify-content:center;gap:.72em;position:relative;font-size:min(2cqw,3.8cqh);
      font-weight:650;letter-spacing:-.03em;padding:0 .4em;border:0;background:none;cursor:pointer;white-space:nowrap}
    button svg{height:1.3em;width:1.5em}
    button:after{content:'';position:absolute;top:0;inset-inline:0;height:max(2px,.66cqh);background:var(--accent);opacity:0}
    button[aria-pressed=true]:after,button:hover:after{opacity:1}
    button:focus-visible{outline-offset:-3px}
    @container (aspect-ratio < 11/10){
      .repeat{gap:7cqw}
      button{font-size:min(3.35cqw,3.55cqh);flex-direction:column;gap:.4em}
    }
  `)
  const ground=api.el('div',{class:'cloth',role:'slider',tabindex:0,'aria-label':'Drop between columns',
    'aria-valuemin':0,'aria-valuemax':2},root)
  const svg=api.svg('svg',{'aria-hidden':true},ground)
  const defs=api.svg('defs',{},svg)
  const tile=api.svg('g',{id:'wp-shoal-tile'},defs)
  const path=(parent,d,fill,extra)=>api.svg('path',{d,fill,...extra},parent)
  const sea='var(--paper)',silver='var(--ink)',red='var(--accent)'
  // A cut mackerel and a much smaller counter-swimming anchovy share one printing block.
  const big=api.svg('g',{transform:'translate(120 86) rotate(-23)'},tile)
  path(big,'M-63 -15Q-45 -42 -20 -42L-23 -35 -14 -39 -16 -29 -3 -32 -6 -20ZM14 18Q29 36 49 37L43 24ZM-68 9L-49 32 -44 19Z',red)
  path(big,'M-72 0Q-96 -5 -110 -25Q-108 -5 -96 3Q-105 14 -108 30Q-89 13 -70 9Q-14 40 48 25Q79 19 105 3L97 0 106 -4Q77 -22 45 -25Q-10 -36 -72 0Z',silver)
  path(big,'M-73 4Q-4 -21 38 -17Q24 -7 33 0Q-7 -8 -73 4Z',sea)
  path(big,'M-66 7Q-8 12 50 6Q29 17 10 17L16 13Q-31 16 -66 7ZM57 -18Q38 -6 56 19Q28 1 57 -18Z',sea)
  path(big,'M40 1Q29 16 -5 25Q12 18 12 8Z',red)
  for(let i=0;i<8;i++){
    const x=-52+i*12,y=-6-17*Math.sin((i+1)*.201)
    path(big,'M'+x+' '+y+'q-6 7 3 11l-2 2q-12 -4 -6 -11Z',sea)
  }
  api.svg('circle',{cx:73,cy:-6,r:6,fill:sea},big)
  api.svg('circle',{cx:74.5,cy:-7,r:2.1,fill:silver},big)
  path(big,'M92 0L72 4 95 3Z',sea)
  const small=api.svg('g',{transform:'translate(156 151) rotate(-24)'},tile)
  path(small,'M-74 -1Q-34 -34 51 -3L70 -15 66 0 71 14 51 3Q-15 25 -74 -1Z',red)
  path(small,'M-51 -8Q-45 -1 -53 7Q-39 1 -51 -8ZM-31 -5Q10 -6 48 1Q10 -3 -31 -2Z',sea)
  api.svg('circle',{cx:-60,cy:-2,r:2.6,fill:sea},small)
  path(small,'M-42 5Q-33 10 -7 6L20 4Q-11 13 -42 8Z',silver)
  const group=api.el('div',{class:'repeat',role:'group','aria-label':'Repeat structure'},root)
  const names=['Straight','Third drop','Half drop'],fractions=[0,1/3,1/2]
  let index=2,drop=.5,columns=[],period=1,hold=null
  const buttons=names.map((name,i)=>{
    const b=api.el('button',{type:'button'},group)
    const icon=api.svg('svg',{viewBox:'0 0 24 22','aria-hidden':true},b)
    for(let x=0;x<3;x++)for(let y=-1;y<3;y++){
      const dy=1+y*8+8*((x*fractions[i])%1)
      if(dy>-5&&dy<21)api.svg('rect',{x:2+7*x,y:dy,width:4.7,height:5.2,fill:'currentColor'},icon)
    }
    api.el('span',{},b,name)
    api.on(b,'click',()=>select(i))
    return b
  })
  function render(d,i){
    drop=d;index=i
    columns.forEach(({col,x})=>col.setAttribute('transform','translate('+x*240+' '+((x*d)%1)*210+')'))
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)))
    ground.setAttribute('aria-valuenow',i)
    ground.setAttribute('aria-valuetext',names[i])
  }
  api.resize(()=>{
    const w=ground.clientWidth||1,h=ground.clientHeight||1
    const unit=Math.min(w/680,h/450,Math.max(w/1220,h/870))
    const W=w/unit,H=h/unit
    period=210*unit
    svg.setAttribute('viewBox',[-W/2-120,-H/2-105,W,H].join(' '))
    for(const {col} of columns)col.remove()
    columns=[]
    const nx=Math.min(24,Math.ceil(W/480)+1),ny=Math.min(24,Math.ceil(H/420)+2)
    for(let x=-nx;x<=nx;x++){
      const col=api.svg('g',{},svg)
      for(let y=-ny;y<=ny;y++)api.svg('use',{href:'#wp-shoal-tile',y:y*210},col)
      columns.push({col,x})
    }
    render(drop,index)
  })
  function select(i){
    const from=drop,to=fractions[i]
    api.tween(540,t=>render(from+(to-from)*(.5-.5*Math.cos(t*Math.PI)),i))
    const repeatColumns=[1,3,2][i]
    root.dispatchEvent(new CustomEvent('select',{detail:{index:i,drop:to,repeatColumns,
      tileWidth:240*repeatColumns,tileHeight:210},bubbles:true,composed:true}))
  }
  const nearest=d=>d<1/6?0:d<5/12?1:2
  api.on(ground,'pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return
    api.stop()
    ground.setPointerCapture(e.pointerId)
    hold={start:e.clientY,id:e.pointerId,drop,index}
  })
  api.on(ground,'pointermove',e=>{
    if(hold?.id!==e.pointerId)return
    const d=Math.min(.5,Math.max(0,hold.drop+(e.clientY-hold.start)/period))
    render(d,nearest(d))
  })
  api.on(ground,'pointerup',e=>{if(hold?.id===e.pointerId){select(nearest(drop));hold=null}})
  api.on(ground,'pointercancel',e=>{if(hold?.id===e.pointerId){render(hold.drop,hold.index);hold=null}})
  api.on(ground,'keydown',e=>{
    const i={ArrowDown:index+1,ArrowRight:index+1,ArrowUp:index-1,ArrowLeft:index-1,Home:0,End:2,Escape:2}[e.key]
    if(i!=null){e.preventDefault();select(Math.max(0,Math.min(2,i)))}
  })
  function seek(t){
    const d=t<.58 ? .25+.25*Math.cos(t/.58*Math.PI):(1-Math.cos((t-.58)/.42*Math.PI))/6
    render(d,nearest(d))
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
