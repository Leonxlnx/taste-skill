export const meta={
  id:'exposure-scan',title:'Exposure scan',kind:'component',
  tags:['slit scan','editing','motion','composite'],
  use:'Build a still from successive columns of a 24 fps camera pan over one photograph.',
  interaction:'Scrub the filmstrip to change the last sampled frame. Tap the image or the split-frame control to compare with frame zero. Arrow keys move one frame.',
  ratio:1.55,defaults:{paper:'#101010',ink:'#f8f8f7',accent:'#bbf38b',font:'DM Sans, sans-serif',images:['@motion/0'],frames:17,travel:.15,duration:2900}
}
export function mount(root,p,api) {
  api.css(`
    .exposure{position:absolute;inset:0;display:grid;grid-template-rows:minmax(0,1fr) min(23cqh,15.2cqw);font-size:min(3cqw,5.25cqh);user-select:none;background:var(--paper)}
    canvas{display:block;width:100%;height:100%;min-width:0;min-height:0}
    button{display:block;border:0;background:none;color:inherit;padding:0;cursor:pointer;font:inherit;min-width:0;min-height:0}
    button:focus-visible{outline:2px solid var(--accent);outline-offset:-3px}
    .source{height:100%;width:100%;cursor:zoom-out}
    .source[aria-pressed=true]{cursor:zoom-in}
    .shelf{display:grid;grid-template-columns:9% minmax(0,1fr) 15%;padding:0 3%;gap:3.7%;align-items:center}
    .compare{display:grid;place-items:center;aspect-ratio:1;max-height:90%;justify-self:center;width:100%;border-radius:.32em}
    .compare svg{width:63%;height:63%;max-height:9.5cqh}
    .compare[aria-pressed=true]{color:var(--accent)}
    .film{height:56%;position:relative;cursor:ew-resize;touch-action:pan-y;--pos:0%}
    .film canvas{border-radius:.21em}
    .film:focus-visible{outline:2px solid var(--accent);outline-offset:.45em}
    .film::before{content:'';position:absolute;inset:0;clip-path:inset(0 0 0 var(--pos));background:color-mix(in srgb,var(--paper) 67%,transparent)}
    .film::after{content:'';position:absolute;top:-18%;height:136%;left:var(--pos);width:max(1px,.155em);transform:translateX(-50%);background:var(--accent);box-shadow:0 0 0 1px #0001}
    .handle{position:absolute;top:-19%;left:var(--pos);width:.74em;height:.56em;transform:translateX(-50%);background:var(--accent);clip-path:polygon(0 0,100% 0,100% 56%,50% 100%,0 56%)}
    .film input{position:absolute;display:block;opacity:0;inset:-33% -.75em;width:calc(100% + 1.5em);height:166%;cursor:inherit;margin:0;font:inherit;touch-action:pan-y;z-index:1;appearance:none}
    .film input::-webkit-slider-thumb{appearance:none;width:1.5em;height:1.5em}
    .film input::-moz-range-thumb{width:1.5em;height:1.5em;border:0}
    .film:has(input:focus-visible){outline:2px solid var(--accent);outline-offset:.48em}
    output{display:flex;flex-direction:column;align-items:end;line-height:1.23;font-variant-numeric:tabular-nums;letter-spacing:-.03em}
    output b{font-size:1.15em;font-weight:600}
    output span{font-size:.83em;opacity:.63}
    @media(hover:hover) and (pointer:fine){.compare:hover{background:color-mix(in srgb,var(--ink) 10%,transparent)}}
    @media(prefers-reduced-motion:no-preference){.compare:active{transform:scale(.965)}}
    @container (aspect-ratio < 1/1){.exposure{grid-template-rows:minmax(0,1fr) 20cqw;font-size:3.3cqw}.film{height:60%}}
  `)
  const wrap=api.el('div',{class:'exposure'},root)
  const source=api.el('button',{class:'source',type:'button','aria-label':'Show only the first frame',title:'Compare with frame zero'},wrap)
  const picture=api.el('canvas',{'aria-hidden':'true'},source)
  const shelf=api.el('div',{class:'shelf'},wrap)
  const compare=api.el('button',{class:'compare',type:'button','aria-label':'Show only the first frame',title:'Compare with frame zero'},shelf)
  const svg=api.svg('svg',{viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.6','stroke-linejoin':'round','stroke-linecap':'round','aria-hidden':'true'},compare)
  api.svg('path',{d:'M8.5 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4.5M15.5 4H20a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4.5M12 1.5v21M16 8v8m3-8v8'},svg)
  const rail=api.el('div',{class:'film'},shelf)
  const strip=api.el('canvas',{'aria-hidden':'true'},rail)
  api.el('div',{class:'handle'},rail)
  const last=36
  const slider=api.el('input',{type:'range',min:0,max:last,step:1,'aria-label':'Last sampled frame'},rail)
  const output=api.el('output',{'aria-hidden':'true'},shelf)
  const count=api.el('b',{},output)
  const sec=api.el('span',{},output)
  const ctx=picture.getContext('2d',{alpha:false})
  const frames=strip.getContext('2d',{alpha:false})
  const cap=n=>Math.max(0,Math.min(last,Math.round(Number(n)||0)))
  const start=cap(p.frames)
  const travel=Math.max(0,Math.min(.3,Number.isFinite(+p.travel)?+p.travel:.15))
  let end=start, previous=start||17, initialized=false
  // The fallback doubles as a calibration plate when no picture is supplied.
  const plate=api.el('canvas',{width:840,height:600})
  const chart=plate.getContext('2d')
  chart.fillStyle=p.paper
  chart.fillRect(0,0,840,600)
  for(let i=0;i<24;i++){
    chart.beginPath()
    chart.arc(413,286,12+i*25,0,Math.PI*2)
    chart.lineWidth=12
    chart.strokeStyle=i%4?p.ink:p.accent
    chart.stroke()
  }
  let image=plate
  function camera(frame,w,h) {
    const iw=image.naturalWidth||image.width,ih=image.naturalHeight||image.height
    const scale=Math.max(w/iw,h/ih)*(1+2*travel)
    const width=w/scale,height=h/scale
    const time=frame/last
    const x=(iw-width)/2+width*travel*(.88*Math.sin(time*5.34-.72)+.09)
    const y=(ih-height)/2+height*travel*(.83*Math.cos(time*7.54+.13))
    return {x,y,width,height}
  }
  function expose(){
    if(!initialized)return
    const w=picture.width,h=picture.height
    // Each frame contributes exactly one vertical strip. Use the same camera
    // crop as the film below, rounding shared edges once to avoid hairlines.
    for(let i=0;i<=end;i++){
      const left=Math.round(w*i/(end+1)),right=Math.round(w*(i+1)/(end+1))
      const c=camera(i,w,h)
      if(left<right)ctx.drawImage(image,c.x+c.width*left/w,c.y,c.width*(right-left)/w,c.height,left,0,right-left,h)
    }
  }
  function reframe() {
    const dpr=Math.min(globalThis.devicePixelRatio||1,2)
    for(const canvas of [picture,strip]){
      canvas.width=Math.max(1,Math.min(2200,Math.round(canvas.clientWidth*dpr)))
      canvas.height=Math.max(1,Math.min(2200,Math.round(canvas.clientHeight*dpr)))
    }
    initialized=true
    const n=Math.max(5,Math.min(15,Math.round(strip.width/strip.height*.86)))
    const w=strip.width,h=strip.height, gap=Math.max(1,Math.round(dpr))
    frames.fillStyle=p.paper
    frames.fillRect(0,0,w,h)
    for(let i=0;i<n;i++){
      const left=Math.round(i*w/n),right=Math.round((i+1)*w/n)-(i===n-1?0:gap)
      const width=right-left
      if(width<=0)continue
      const c=camera(Math.round(last*i/(n-1)),picture.width,picture.height)
      const scale=Math.max(width/c.width,h/c.height),sw=width/scale,sh=h/scale
      frames.drawImage(image,c.x+(c.width-sw)/2,c.y+(c.height-sh)/2,sw,sh,left,0,width,h)
    }
    expose()
  }
  function render(value,force=false){
    const next=cap(value)
    if(end===next&&!force)return
    end=next
    if(end)previous=end
    slider.value=String(end)
    slider.setAttribute('aria-valuetext',end+' frames, '+(end/24).toFixed(2)+' seconds')
    rail.style.setProperty('--pos',(end/last*100)+'%')
    count.textContent=String(end).padStart(2,'0')+' fr'
    sec.textContent=(end/24).toFixed(2)+' s'
    for(const node of [source,compare])node.setAttribute('aria-pressed',String(!end))
    expose()
    root.dispatchEvent(new CustomEvent('exposurescanchange',{bubbles:true,composed:true,detail:{frames:end,seconds:end/24}}))
  }
  function toggle(){api.stop();render(end?0:previous)}
  for(const node of [source,compare])api.on(node,'click',toggle)
  api.on(slider,'pointerdown',()=>api.stop())
  api.on(slider,'input',()=>{api.stop();render(slider.value)})
  api.on(wrap,'keydown',e=>{if(e.key==='Escape'){api.stop();render(start)}})
  render(start,true)
  api.resize(reframe)
  if(p.images?.[0]){
    const photo=api.el('img',{alt:'',decoding:'async'})
    api.on(photo,'load',()=>{image=photo;reframe()})
    photo.src=p.images[0]
  }
  function seek(t) {
    const values=[start,0,last,start], q=Math.min(3,Math.max(0,t*3)),i=Math.min(2,Math.floor(q))
    render(values[i]+(values[i+1]-values[i])*(1-Math.cos((q-i)*Math.PI))*.5)
    if(!end)previous=start||17
  }
  return {seek(t){api.stop();seek(t)},play(){api.tween(p.duration,seek)}}
}
