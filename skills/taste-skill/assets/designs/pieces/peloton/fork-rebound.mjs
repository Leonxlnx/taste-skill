export const meta = {
  "id": "fork-rebound",
  "title": "Fork rebound",
  "kind": "component",
  "tags": [
    "suspension",
    "cutaway",
    "bicycle",
    "spring"
  ],
  "use": "Show the spring and lower leg moving through the available suspension travel.",
  "interaction": "Press and hold the fork or hold Space on the control. Release to watch the recoil.",
  "ratio": 1.55,
  "defaults": {
    "paper": "#dde638",
    "ink": "#191a14",
    "accent": "#f14d4d",
    "font": "Archivo, sans-serif",
    "action": "Compress",
    "travel": 130,
    "sag": 26,
    "duration": 1850
  }
}

export function mount(root,p,api){
  const max=Math.min(300,Math.max(30,Number(p.travel)||130))
  const rest=Math.min(.85,Math.max(0,(+p.sag||0)/max))
  api.css(`
    .push{display:block;width:100%;height:100%;position:relative;appearance:none;background:none;border:none;padding:0;cursor:pointer;user-select:none;touch-action:pan-y;color:var(--ink);text-align:left}
    .push:focus-visible{outline-offset:-5px}
    .drawing{position:absolute;height:100%;width:100%;left:0;top:0;display:block}
    .travel{position:absolute;left:5%;top:48%;transform:translateY(-50%);width:35%;font-weight:770;line-height:.89}
    .travel b{display:block;font:inherit;font-size:min(17cqw,26cqh);letter-spacing:-.088em;margin-left:-.04em;font-variant-numeric:tabular-nums}
    .travel sup{display:block;font-size:min(3.6cqw,6cqh);letter-spacing:-.05em;line-height:1.2}
    .gesture{margin-top:5cqh;display:flex;align-items:center;gap:1.25cqw;font-size:clamp(10px,min(2.2cqw,3.8cqh),28px);font-weight:630;line-height:1.06;letter-spacing:-.04em}
    .gesture i{overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-style:normal}
    .gesture svg{flex-shrink:0;width:1.55em;height:1.55em;display:block;border:1.2px solid currentColor;border-radius:50%}
    .push:is(:active,:hover) .gesture svg{background:var(--ink);color:var(--paper)}
    @container (aspect-ratio < 1){.travel{top:25%;left:7%;width:49%}.travel b{font-size:21cqw}.travel sup{font-size:5cqw}.gesture{margin-top:2.4cqh;font-size:3.6cqw}}
  `)
  const {svg:s}=api
  const push=api.el('button',{class:'push',type:'button','aria-label':`${p.action} · ${max} mm suspension travel`},root)
  const art=s('svg',{class:'drawing','aria-hidden':true,preserveAspectRatio:'xMidYMid slice'},push)
  const d=s('defs',{},art)
  const grad=(id,colors,vert=0)=>{
    let g=s('linearGradient',{id:'rb-'+id,x1:0,y1:0,x2:1-vert,y2:vert},d)
    colors.forEach(([offset,color,opacity=1])=>s('stop',{offset,'stop-color':color,'stop-opacity':opacity},g))
    return `url(#rb-${id})`
  }
  const metal=grad('metal',[[0,'#2c3032'],[.06,'#797d79'],[.19,'#dadbd2'],[.28,'#fff'],[.31,'#ebece6'],[.46,'#7c8079'],[.58,'#232528'],[.63,'#0c0d0e'],[.79,'#272b2c'],[.94,'#989c98'],[1,'#51534f']])
  const black=grad('alloy',[[0,'#171715'],[.12,'#454640'],[.21,'#30332e'],[.48,'#141513'],[.84,'#080906'],[1,'#232620']])
  const gloss=grad('spring',[[0,'#271728',.68],[.08,'#fff',.15],[.19,'#fff',.73],[.32,'#fff',0],[.68,'#260813',0],[.91,'#2a0817',.56],[1,'#ffffff',.12]])
  const inner=grad('bore',[[0,'#262721'],[.34,'#0e0e0a'],[.8,'#161711'],[1,'#454840']])
  const shade=grad('shade',[[0,'#030507',.93],[.5,'#030507',.24],[1,'#030507',0]],1)
  const r=(a,x,y,width,height,fill,rx=0,more={})=>s('rect',{x,y,width,height,fill,rx,...more},a)
  const path=(a,d,stroke,w=1,extra={})=>s('path',{d,stroke,'stroke-width':w,fill:'none',...extra},a)
  const body=s('g',{transform:'translate(693 294) rotate(17) translate(0 -294)'},art)
  const back=s('g',{},body)
  r(back,222,-300,156,1200,metal)
  const backLower=s('g',{},back)
  r(backLower,198,0,203,760,black,22)
  r(backLower,202,-14,195,32,black,6)
  r(backLower,202,-9,195,3,'#696a60')
  path(backLower,'M230 240C209 133 69 154 30 314',black,52)
  r(back,197,-66,206,117,black,12)
  r(back,229,50,148,88,shade)
  path(body,'M-100 -30L390 -30L395 32Q392 65 352 54Q165 20 109 68L-100 68Z','none',0,{fill:black})
  r(body,-101,-116,202,192,black,18)
  r(body,-103,57,206,23,black,9)
  r(body,-98,74,196,3,'#666960')
  r(body,-86,80,172,510,metal)
  r(body,-86,80,172,90,shade)
  r(body,-65,86,130,482,'#969d96',19)
  r(body,-62,89,124,482,inner,17)
  const far=s('g',{},body)
  r(body,-16,88,32,487,metal)
  r(body,-53,93,106,38,black,5)
  r(body,-55,119,110,15,metal,4)
  const near=s('g',{},body)
  const n=10
  const coils=Array.from({length:n},()=>{
    const b=path(far,'',p.accent,13,{opacity:.43,'stroke-linecap':'round'})
    const c=path(near,'',p.accent,14,{'stroke-linecap':'round'})
    const highlight=path(near,'',gloss,13,{'stroke-linecap':'round'})
    return {b,c,highlight}
  })
  const lower=s('g',{},body)
  r(lower,-53,-20,106,35,metal,3)
  r(lower,-107,-5,214,44,black,5)
  r(lower,-107,-4,214,3,'#828578')
  r(lower,-107,5,214,8,'#12130f')
  r(lower,-112,20,224,850,black,17)
  r(lower,-112,26,224,3,'#777a6f',2)
  r(lower,-112,31,224,31,shade)
  for(let i=0;i<5;i++){
    path(lower,`M-109 ${85+i*19}H-67L-23 ${76+i*19}H109`,p.paper,4,{opacity:1-i*.15})
  }
  const ruler=s('g',{transform:'translate(-153 0)'},body)
  for(let i=0;i<=26;i++)path(ruler,`M0 ${497-6*i}h${i%13===0?-38:i%2?-9:-19}`,p.ink,i%13===0?3:1.6)
  const cursor=path(ruler,'M9 0L32 -10V10Z',null,0,{fill:p.ink})
  const readout=api.el('span',{class:'travel','aria-hidden':'true'},push)
  const number=api.el('b',{},readout)
  api.el('sup',{},readout,'mm')
  const gesto=api.el('span',{class:'gesture'},readout)
  path(s('svg',{viewBox:'0 0 32 32'},gesto),'M16 7v17M9 17l7 7 7-7','currentColor',1.8)
  api.el('i',{},gesto,p.action)
  api.resize((w,h)=>{
    const ratio=w/Math.max(1,h)
    const width=Math.max(387,Math.min(1490,654*ratio))
    const height=width/Math.max(.35,ratio)
    const x=693-width*(ratio<1?.75:.68)
    art.setAttribute('viewBox',`${x} ${315-height/2} ${width} ${height}`)
  })
  let level=rest,active=null
  function pose(a){
    level=Math.min(1,Math.max(0,a))
    const y=497-level*156
    const pitch=(y-155)/n
    coils.forEach(({b,c,highlight},i)=>{
      const start=134+i*pitch,middle=start+pitch/2
      b.setAttribute('d',`M-48 ${start}C-48 ${start+4} 48 ${middle-4} 48 ${middle}`)
      const d=`M48 ${middle}C48 ${middle+4} -48 ${start+pitch-4} -48 ${start+pitch}`
      c.setAttribute('d',d);highlight.setAttribute('d',d)
    })
    lower.setAttribute('transform',`translate(0 ${y})`)
    cursor.setAttribute('transform',`translate(0 ${y})`)
    backLower.setAttribute('transform',`translate(0 ${y-26})`)
    number.textContent=String(Math.round(max*level))
  }
  function spring(t){return Math.exp(-5.6*t)*Math.cos(10*t)*(1-t)}
  function engage(key){
    if(active!==null)return
    active=key
    const start=level
    api.tween(560,t=>pose(start+(1-start)*(1-Math.cos(t*Math.PI))/2))
  }
  function release(key){
    if(key!==active)return
    active=null
    const from=level
    api.tween(930,t=>pose(rest+(from-rest)*spring(t)))
  }
  api.on(push,'pointerdown',e=>{if(e.button===0&&active===null){push.setPointerCapture(e.pointerId);engage(e.pointerId)}})
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(push,name,e=>release(e.pointerId))
  api.on(push,'keydown',e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat)engage('key')}})
  api.on(push,'keyup',e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();release('key')}})
  api.on(push,'blur',()=>release('key'))
  api.on(push,'click',e=>{if(e.detail===0&&active===null)play()})
  function seek(t){pose(rest+(1-rest)*(t<.42?(1-Math.cos(t/.42*Math.PI))/2:spring((t-.42)/.58)))}
  function play(){api.tween(p.duration,seek)}
  pose(rest)
  return {seek,play}
}
