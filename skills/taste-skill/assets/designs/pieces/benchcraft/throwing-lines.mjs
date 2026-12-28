export const meta = {
  "id": "throwing-lines",
  "title": "Throwing lines",
  "kind": "component",
  "tags": [
    "ceramics",
    "wheel",
    "wireframe",
    "typography"
  ],
  "use": "Pair a potter at the wheel with a family of vessels drawn from their throwing profiles.",
  "interaction": "Pull sideways to open the rim or tap to try another profile. The arrow keys adjust the clay.",
  "ratio": 1.55,
  "defaults": {
    "paper": "#162da3",
    "ink": "#f5ecd8",
    "accent": "#ff8559",
    "font": "Archivo, Arial, sans-serif",
    "text": "Terra Forma",
    "images": [
      "@assembly/0"
    ],
    "duration": 3100
  }
}

export function mount(root,p,api){
  api.css(`
    .turn{position:absolute;inset:0;cursor:ew-resize;touch-action:pan-y;user-select:none;overflow:hidden}
    .turn:focus-visible{outline:2px solid var(--ink);outline-offset:-4px}
    .turn svg{display:block;width:100%;height:100%;pointer-events:none}
    .mark{font:800 88px var(--font);letter-spacing:-.05em;fill:var(--ink)}
    .slip{stroke:var(--paper);stroke-width:1.9;fill:none}
  `)
  const plane=api.el('div',{class:'turn',role:'slider',tabindex:0,'aria-label':'Vessel profile','aria-valuemin':0,'aria-valuemax':100},root)
  const svg=api.svg('svg',{'aria-hidden':true},plane)
  const defs=api.svg('defs',{},svg)
  const clip=api.svg('clipPath',{id:'throwing-disc'},defs)
  api.svg('circle',{r:340},clip)
  api.svg('path',{id:'throwing-mark',d:'M -365 0 A 365 365 0 0 1 365 0'},defs)
  const disc=api.svg('g',{},svg)
  api.svg('image',{href:p.images?.[0],x:-340,y:-340,width:680,height:680,preserveAspectRatio:'xMidYMid slice','clip-path':'url(#throwing-disc)'},disc)
  const type=api.svg('text',{class:'mark'},disc)
  api.svg('textPath',{href:'#throwing-mark',startOffset:'50%','text-anchor':'middle',textLength:915,lengthAdjust:'spacingAndGlyphs'},type,String(p.text).toUpperCase())
  const profile=api.svg('g',{},svg)
  const body=api.svg('path',{fill:'var(--accent)'},profile)
  const rings=api.svg('path',{class:'slip'},profile)
  const rim=api.svg('ellipse',{fill:'var(--paper)',stroke:'var(--accent)','stroke-width':6},profile)
  const lip=api.svg('ellipse',{fill:'none',stroke:'var(--ink)','stroke-width':2.5},profile)
  const clamp=x=>Math.min(1,Math.max(0,x))
  const ease=t=>t*t*(3-2*t)
  let value=.38
  // Sample the radius from base to mouth. Change the throwing height with the opening.
  const shapes=[
    [121,158,170,174,157,120,67,62,62,73],
    [134,180,215,237,236,215,185,158,152,162],
    [88,144,191,233,269,294,311,319,324,326]
  ]
  function shape(v){
    value=clamp(v)
    const k=value*2, i=k<1?0:1, u=ease(k-i)
    const lerp=(a,b)=>a+(b-a)*u
    const radius=shapes[i].map((r,j)=>lerp(r,shapes[i+1][j]))
    const height=lerp([630,460][i],[460,269][i])
    const top=-height*.57, bottom=top+height
    const front=[], back=[], latitudes=[]
    for(let n=0;n<=36;n++){
      const t=n/36, j=Math.min(8,Math.floor(t*9)), f=t*9-j
      const a=radius[Math.max(0,j-1)], b=radius[j], c=radius[j+1], d=radius[Math.min(9,j+2)]
      const r=b+.5*f*((c-a)+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)))
      const y=bottom-t*height
      front.push(`${r} ${y}`)
      back.unshift(`${-r} ${y}`)
      if(n>0&&n<36)latitudes.push(`M${-r} ${y} a${r} ${r*.204} 0 0 0 ${r*2} 0`)
    }
    const foot=radius[0]
    body.setAttribute('d',`M${front.join(' L')} L${back.join(' L')} A${foot} ${foot*.2} 0 0 0 ${foot} ${bottom}Z`)
    rings.setAttribute('d',latitudes.join(' '))
    for(const node of [rim,lip]){
      const r=radius[9]-(node===rim?3:12)
      node.setAttribute('rx',r)
      node.setAttribute('ry',r*.204)
      node.setAttribute('cy',top)
    }
    type.setAttribute('transform',`rotate(${-27+value*53})`)
    plane.setAttribute('aria-valuenow',Math.round(value*100))
    plane.setAttribute('aria-valuetext',value<.24?'Narrow neck':value<.67?'Rounded jar':'Open bowl')
  }
  api.resize((width,height)=>{
    const ratio=width/Math.max(1,height)
    const tall=ratio<1.07
    const w=tall?880:Math.min(1930,Math.max(1230,ratio*976)),h=w/Math.max(.15,ratio)
    const scale=Math.min(1,h/(tall?1370:935)),x=w*(tall?.469:.36)
    svg.setAttribute('viewBox',`0 0 ${w} ${h}`)
    disc.setAttribute('transform',`translate(${x} ${h*(tall?.338:.552)}) scale(${scale*1.1})`)
    profile.setAttribute('transform',`translate(${w*(tall?.61:.758)} ${h*(tall?.757:.574)}) scale(${scale*(tall?.96:1.08)})`)
  })
  let drag
  function moveTo(goal){
    const from=value
    api.tween(560,t=>shape(from+(goal-from)*ease(t)))
  }
  api.on(plane,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop()
    drag={id:e.pointerId,x:e.clientX,from:value}
    plane.setPointerCapture(e.pointerId)
  })
  api.on(plane,'pointermove',e=>{
    if(drag?.id===e.pointerId)shape(drag.from+(e.clientX-drag.x)/Math.max(1,plane.clientWidth*.68))
  })
  api.on(plane,'pointerup',e=>{
    if(drag?.id!==e.pointerId)return
    if(Math.abs(e.clientX-drag.x)<4)moveTo(value<.25?.5:value<.7?1:0)
    drag=null
  })
  api.on(plane,'lostpointercapture',()=>{drag=null})
  api.on(plane,'keydown',e=>{
    const goal=({ArrowLeft:value-.08,ArrowDown:value-.08,ArrowRight:value+.08,ArrowUp:value+.08,Home:0,End:1})[e.key]
    if(typeof goal==='number'){e.preventDefault();api.stop();shape(goal)}
  })
  function seek(t){
    shape(t<.32?.38-.38*ease(t/.32):t<.77?ease((t-.32)/.45):1-.62*ease((t-.77)/.23))
  }
  shape(value)
  return {seek,play(){api.tween(p.duration,seek)}}
}
