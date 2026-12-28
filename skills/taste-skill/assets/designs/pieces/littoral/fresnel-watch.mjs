export const meta = {
  "id": "fresnel-watch",
  "title": "Fresnel watch",
  "kind": "component",
  "tags": [
    "coast",
    "photography",
    "lighthouse",
    "reveal"
  ],
  "use": "Explore a series of coastal photographs by moving a lighthouse beam across a night print.",
  "interaction": "Aim the light with the pointer or up and down arrows. Click the lantern or press Enter to change the photograph.",
  "ratio": 1.75,
  "defaults": {
    "paper": "#0b2241",
    "ink": "#040f1f",
    "accent": "#fff2bf",
    "images": [
      "@coast/1",
      "@coast/9",
      "@coast/3",
      "@coast/7"
    ],
    "aperture": 24,
    "duration": 3800
  }
}

export function mount(root,p,api){
  api.css(`
    .watch,.negative,.lit,img,.rays,.print{position:absolute;inset:0;width:100%;height:100%;display:block}
    .watch{touch-action:pan-x;cursor:crosshair;outline-offset:-6px;overflow:hidden}
    .watch:focus-visible{outline:2px solid var(--accent)}
    .negative{background:var(--paper)}
    img{object-fit:cover;pointer-events:none}
    .negative img{filter:grayscale(1) contrast(1.37) brightness(.76);mix-blend-mode:luminosity;opacity:.68}
    .negative:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,var(--paper),transparent 80%);opacity:.69}
    .lit{background:var(--accent)}
    .lit img{mix-blend-mode:multiply;filter:contrast(1.13) brightness(1.1) saturate(.88)}
    .rays,.print{pointer-events:none}
    button{position:absolute;transform:translate(-50%,-50%);background:transparent;
      border:0;padding:0;cursor:pointer;min-width:28px;min-height:28px;color:var(--accent)}
  `)
  const stage=api.el('div',{class:'watch',tabindex:'0',role:'slider','aria-label':'Aim the light down the coast','aria-orientation':'vertical','aria-valuemin':'0','aria-valuemax':'100'},root)
  const sky=api.el('div',{class:'negative'},stage)
  const lit=api.el('div',{class:'lit'},stage)
  const pair=[sky,lit].map(layer=>api.el('img',{alt:'',draggable:'false'},layer))
  const s=api.svg
  const beam=s('svg',{class:'rays','aria-hidden':'true'},stage)
  const gradient=s('linearGradient',{id:'watch-tint'},s('defs',{},beam))
  for(const [offset,opacity] of [[0,.94],[.43,.34],[1,.09]])s('stop',{offset,'stop-color':p.accent,'stop-opacity':opacity},gradient)
  const light=s('path',{fill:'url(#watch-tint)'},beam)
  const optic=s('path',{stroke:p.accent,'stroke-width':.9,opacity:.66,fill:'none'},beam)
  const ink=s('svg',{class:'print','aria-hidden':'true'},stage)
  const lantern=api.el('button',{type:'button','aria-label':'Next coastal photograph'},root)
  const set=Array.isArray(p.images)?p.images.filter(Boolean):[]
  const aperture=Math.min(56,Math.max(5,Number(p.aperture)||24))
  let w=1,h=1,x=0,y=0,aim=.56,index=0
  function select(n,emit=true){
    index=n%Math.max(1,set.length)
    for(const frame of pair){
      if(set.length)frame.src=set[index]
      else frame.hidden=true
    }
    if(emit)root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  select(0,false)
  lantern.hidden=set.length<2
  function aimAt(t){
    aim=Math.max(0,Math.min(1,t))
    const target=(.05+.95*aim)*h,dx=w-x
    const radius=Math.min(.36*h,Math.max(.09*h,dx*Math.tan(aperture*Math.PI/360)))
    const hi=target-radius,lo=target+radius
    lit.style.clipPath=`polygon(${x}px ${y}px,100% ${hi}px,100% ${lo}px)`
    light.setAttribute('d',`M${x} ${y}L${w} ${hi}V${lo}Z`)
    const bands=[.012,.045,.36,.83,.937,.99]
    optic.setAttribute('d',bands.map(f=>`M${x} ${y}L${w} ${hi+radius*2*f}`).join(''))
    stage.setAttribute('aria-valuenow',Math.round(100*(1-aim)))
  }
  function draw(width,height){
    w=Math.max(1,width);h=Math.max(1,height)
    const k=Math.min(h/560,w/431)
    x=w*.225;y=h*.263
    for(const dom of [ink,beam])dom.setAttribute('viewBox',`0 0 ${w} ${h}`)
    ink.replaceChildren()
    const tower=s('g',{transform:`translate(${x} ${y}) scale(${k})`,fill:p.ink},ink)
    const paint=(d,fill=p.ink,opacity=1)=>s('path',{d,fill,opacity},tower)
    const etch=(d,stroke=p.ink,width=1,opacity=1)=>s('path',{d,stroke,'stroke-width':width,opacity,fill:'none'},tower)
    // Tapered stone tower with a painted band and a narrow rim lit by the lantern.
    paint('M-25 34H25L48 260H-47Z')
    paint('M-15 35H24L46 256H-28Z',p.accent,.52)
    paint('M11 35H24L46 256H18Z',p.accent,.61)
    paint('M-34 105H33L37 153H-38Z',p.ink,.97)
    paint('M23 105H33L37 153H27Z','#b04638')
    for(let i=0;i<17;i++){
      const v=48+i*12
      etch(`M${-16-i*.6} ${v}h${39+i*1.7}`,p.ink,.64,.26)
    }
    for(const v of [60,116,173,226])paint(`M-3 ${v}a5 5 0 0 1 10 0v15H-3Z`)
    paint('M-41 19H41V26H31L24 40H-24L-31 26H-41Z')
    paint('M-23 -17H23V19H-23Z')
    paint('M-19 -14H19V15H-19Z',p.accent)
    for(const a of [-12,11])etch(`M${a} -15V16`,p.ink,2.1)
    for(let i=0;i<8;i++)etch(`M-10 ${i*3-9}h20`,p.ink,.5,.5)
    paint('M-32 -17L-24 -22Q-16 -42 0 -42Q16 -42 24 -22L32 -17Z')
    etch('M-37 18V4H37V18M-28 -18H28M0 -39V-65M-6 -54H6',p.ink,2.2)
    for(let i=-4;i<=4;i++)etch(`M${i*9} 4V20`,p.ink,1.4)
    paint('M-135 259V215L-126 207V191H-116V201L-92 181L-53 209V253Z')
    paint('M-92 194L-62 217V250H-92Z',p.accent,.43)
    paint('M-82 221h10v13h-10Z',p.accent)
    const west=-x/k-10,bottom=(h-y)/k+10
    paint(`M${west} 219L-149 217L-125 235L-43 229L8 235L64 227L78 239L86 261L115 267L108 280L154 291L167 337L199 346L209 369L247 373L278 ${bottom}H${west}Z`)
    for(const d of [
      'M56 238l13 6 13 32 -14 -16Z','M105 284l39 13 13 32 -16 -22Z','M35 257l11 22 17 10 -16 -3Z',
      'M-48 233l70 5 -34 4Z','M154 338l24 8 8 25 -17 -19Z','M176 369l32 7 11 19 -29 -16Z'
    ])paint(d,p.accent,.22)
    lantern.style.left=x+'px';lantern.style.top=y+'px'
    lantern.style.width=65*k+'px';lantern.style.height=70*k+'px'
    aimAt(aim)
  }
  function seek(t){aimAt(.54-.426*Math.sin(t*2*Math.PI))}
  function aimPointer(e){
    api.stop()
    const r=stage.getBoundingClientRect()
    const target=y+(e.clientY-r.top-y)*(w-x)/Math.max(w*.15,e.clientX-r.left-x)
    aimAt((target/h-.05)/.95)
  }
  api.on(stage,'pointermove',e=>{if(e.pointerType==='mouse'&&!api.reduced||stage.hasPointerCapture(e.pointerId))aimPointer(e)})
  api.on(stage,'pointerdown',e=>{if(e.isPrimary&&e.button===0){stage.setPointerCapture(e.pointerId);aimPointer(e)}})
  api.on(lantern,'click',()=>select(index+1))
  api.on(stage,'keydown',e=>{
    if(e.key==='Enter'||e.key===' '){e.preventDefault();if(set.length>1)select(index+1);return}
    const d={ArrowDown:aim+.04,ArrowUp:aim-.04,ArrowLeft:aim+.04,ArrowRight:aim-.04,Home:1,End:0}
    if(Object.hasOwn(d,e.key)){e.preventDefault();api.stop();aimAt(d[e.key])}
  })
  api.resize(draw)
  return {seek,play(){api.tween(p.duration,seek)}}
}
