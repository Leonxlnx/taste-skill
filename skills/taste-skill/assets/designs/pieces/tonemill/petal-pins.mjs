export const meta={
  id:'petal-pins',title:'Petal pins',kind:'component',ratio:1.55,
  tags:['eyedropper','identity','botanical','sampling'],
  use:'Lift three local colours from a photograph and try them in a flower mark. Each pin samples a small patch of the visible crop.',
  interaction:'Drag any ring, tap the photograph to move the active ring, or focus one and use arrows. Shift moves by a single sample. Select a petal to find its ring.',
  defaults:{paper:'#fff4e9',ink:'#371421',accent:'#bf154c',font:'Bodoni Moda, Georgia, serif',images:['@garden/0'],text:'Néroli',duration:3200}
}
export function mount(root,p,api){
  api.css(`
    .print{position:absolute;inset:0;display:grid;grid-template-columns:55% 45%}
    .source{position:relative;cursor:crosshair;touch-action:pan-y;overflow:hidden;background:var(--ink);user-select:none}
    .source img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none}
    .pin{position:absolute;transform:translate(-50%,-50%);width:clamp(28px,8cqmin,60px);aspect-ratio:1;cursor:move;touch-action:none;display:grid;place-items:center;outline:none;border-radius:50%}
    .pin::after{content:'';width:50%;aspect-ratio:1;border:2px solid white;box-shadow:0 0 0 1px #0007,inset 0 0 0 1px #0005;border-radius:50%}
    .pin[data-active]::after{width:75%;border:clamp(3px,.94cqmin,9px) solid var(--spot);box-shadow:0 0 0 2px white,inset 0 0 0 1px white,0 1px 5px #0009}
    .pin:focus-visible{outline:2px dotted white;outline-offset:1px}
    .identity{position:relative;display:grid;align-content:center;justify-items:center;min-width:0;gap:3.3cqmin;padding:3%}
    .mark{display:block;width:min(78%,50cqh);aspect-ratio:1.35;overflow:visible}
    .mark path{cursor:pointer}
    .mark path:hover{stroke:var(--ink);stroke-width:1;stroke-dasharray:1.7 2.4}
    .name{max-width:95%;font-weight:500;line-height:1.11;letter-spacing:-.08em;padding:0 .09em .12em 0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .colour{display:flex;align-items:center;gap:.68em;font:500 min(2.35cqh,2cqw) 'IBM Plex Mono',monospace;letter-spacing:.03em;user-select:all}
    .colour::before{content:'';width:.89em;aspect-ratio:1;background:var(--sample);border-radius:50%}
    @container (max-aspect-ratio:1.04){
      .print{grid-template-columns:100%;grid-template-rows:55% 45%}
      .identity{gap:1.7cqmin}.mark{width:min(50%,25cqh)}
      .colour{font-size:min(3cqw,2.1cqh)}
    }
  `)
  const grid=api.el('div',{class:'print'},root)
  const source=api.el('div',{class:'source'},grid)
  const photo=api.el('img',{alt:'Colour source',draggable:false},source)
  const block=api.el('div',{class:'identity'},grid)
  const svg=api.svg('svg',{class:'mark',viewBox:'0 0 216 160','aria-hidden':true},block)
  const paths=[
    'M102 156C31 158 -6 126 2 66Q66 61 102 156Z M93 145Q66 99 23 84Q66 105 93 145Z',
    'M108 152C75 96 63 48 108 2C153 48 141 96 108 152Z M108 136Q114 76 108 27Q102 76 108 136Z',
    'M114 156C185 158 222 126 214 66Q150 61 114 156Z M123 145Q150 99 193 84Q150 105 123 145Z'
  ]
  const petals=paths.map(d=>api.svg('path',{d,'fill-rule':'evenodd'},svg))
  const name=api.el('div',{class:'name'},block,p.text)
  const output=api.el('span',{class:'colour'},block)
  const lab=api.el('canvas'),ctx=lab.getContext('2d',{willReadFrequently:true})
  const pins=petals.map((petal,i)=>{
    const node=api.el('div',{class:'pin',role:'slider',tabindex:0,'aria-label':['Left petal','Middle petal','Right petal'][i]+'. Arrow keys move the sampler.','aria-valuemin':5,'aria-valuemax':95},source)
    api.on(node,'focus',()=>choose(i))
    api.on(petal,'click',()=>{api.stop();choose(i);node.focus({preventScroll:true});notify()})
    return node
  })
  let points=[[.26,.4],[.59,.66],[.67,.24]],original=points,active=1,grab,ready=false,snapshot=null,phase=0
  let colours=[p.ink,p.accent,'#fa9db9']
  const bound=x=>Math.max(.052,Math.min(.948,x))
  const format=a=>'#'+a.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('').toUpperCase()
  function pick(x,y){
    const c=[0,0,0],x0=Math.round(x*(lab.width-1)),y0=Math.round(y*(lab.height-1))
    for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){
      const n=((y0+b)*lab.width+x0+a)*4
      for(let j=0;j<3;j++)c[j]+=snapshot[n+j]/9
    }
    return c
  }
  // Start with separated dark, saturated and light areas. Prefer points away from the crop edges.
  function anchors(){
    const sample=[]
    for(let i=2;i<26;i++)for(let j=2;j<26;j++){
      const x=i/27,y=j/27,rgb=pick(x,y)
      const tone=(rgb[0]*.27+rgb[1]*.6+rgb[2]*.13)/255
      const vivid=(Math.max(...rgb)-Math.min(...rgb))/255
      const centre=.23*Math.hypot(x-.5,y-.5)
      sample.push({x,y,score:[1-tone-centre,vivid-centre,tone-centre]})
    }
    const result=[]
    for(const k of [1,2,0]){
      const score=a=>a.score[k]+result.reduce((v,[x,y])=>v-.5*Math.max(0,1-Math.hypot(a.x-x,a.y-y)/.38),0)
      const best=sample.reduce((a,b)=>score(a)>score(b)?a:b)
      result[k]=[best.x,best.y]
    }
    return result
  }
  function choose(i){
    active=i
    pins.forEach((pin,k)=>{
      pin.toggleAttribute('data-active',i===k)
      pin.style.zIndex=i===k?'2':'1'
    })
    output.textContent=colours[i]
    output.style.setProperty('--sample',colours[i])
  }
  function draw(){
    for(let i=0;i<3;i++){
      const [x,y]=points[i],pin=pins[i]
      if(snapshot)colours[i]=format(pick(x,y))
      pin.style.left=x*100+'%';pin.style.top=y*100+'%'
      pin.style.setProperty('--spot',colours[i])
      pin.style.display=snapshot?'grid':'none'
      pin.setAttribute('aria-valuenow',Math.round(x*100))
      pin.setAttribute('aria-valuetext',colours[i]+', '+Math.round(x*100)+' percent across, '+Math.round(y*100)+' percent down')
      petals[i].setAttribute('fill',colours[i])
    }
    choose(active)
  }
  function sample(){
    if(!ready||!source.clientWidth||!source.clientHeight)return
    const ratio=source.clientWidth/source.clientHeight
    lab.width=Math.max(42,Math.round(296*Math.min(ratio,1)))
    lab.height=Math.max(42,Math.round(296*Math.min(1/ratio,1)))
    const w=photo.naturalWidth,h=photo.naturalHeight
    const sw=Math.min(w,h*ratio),sh=Math.min(h,w/ratio)
    ctx.fillStyle=p.paper;ctx.fillRect(0,0,lab.width,lab.height)
    ctx.drawImage(photo,(w-sw)/2,(h-sh)/2,sw,sh,0,0,lab.width,lab.height)
    try{
      snapshot=ctx.getImageData(0,0,lab.width,lab.height).data
      original=anchors()
      if(phase!=null)seek(phase)
      else draw()
    }catch{snapshot=null;draw()}
  }
  api.resize((w,h)=>{
    const room=w/h>1.04?w*.374:w*.85
    name.style.fontSize=Math.min(room/Math.max(3,Array.from(String(p.text)).length*.59),h*(w/h>1.04?.15:.083))+'px'
    sample()
  })
  function notify(){
    root.dispatchEvent(new CustomEvent('select',{detail:{index:active,colors:colours.slice(),point:[...points[active]]},bubbles:true,composed:true}))
  }
  function move(x,y){
    phase=null
    points[active]=[bound(x),bound(y)]
    draw()
  }
  api.on(source,'pointerdown',e=>{
    if(!snapshot||grab||e.button)return
    api.stop()
    const hit=pins.indexOf(e.target)
    if(hit>=0)choose(hit)
    const b=source.getBoundingClientRect()
    grab={id:e.pointerId,box:b,from:[...points[active]],dx:hit<0?0:points[active][0]-(e.clientX-b.left)/b.width,dy:hit<0?0:points[active][1]-(e.clientY-b.top)/b.height}
    source.setPointerCapture(e.pointerId)
    if(hit<0)drag(e)
  })
  function drag(e){
    if(grab?.id!==e.pointerId)return
    const {box:b,dx,dy}=grab
    move((e.clientX-b.left)/b.width+dx,(e.clientY-b.top)/b.height+dy)
  }
  api.on(source,'pointermove',drag)
  for(const type of ['pointerup','pointercancel','lostpointercapture'])api.on(source,type,e=>{
    if(grab?.id!==e.pointerId)return
    if(type==='pointerup')notify()
    else move(...grab.from)
    grab=null
  })
  pins.forEach((pin,i)=>api.on(pin,'keydown',e=>{
    const [x,y]=points[i],dx=e.shiftKey?1/lab.width:.035,dy=e.shiftKey?1/lab.height:.035
    const pos={ArrowLeft:[x-dx,y],ArrowRight:[x+dx,y],ArrowUp:[x,y-dy],ArrowDown:[x,y+dy],Home:[.052,y],End:[.948,y],Escape:original[i]}[e.key]
    if(!pos)return
    e.preventDefault();api.stop();choose(i);move(...pos);notify()
  }))
  function seek(t){
    phase=t
    points=original.map(([x,y],i)=>{
      const f=Math.max(0,Math.min(1,t*1.65-i*.32))
      const q=.5-.5*Math.cos(Math.PI*f)
      return [bound(x+(.5-x)*q*.75+.14*Math.sin(Math.PI*f)),bound(y+(i===2?.75-y:.24-y)*q*.76)]
    })
    active=[1,0,2][Math.min(2,Math.floor(t*3))]
    draw()
  }
  draw()
  api.on(photo,'load',()=>{ready=true;sample()})
  if(p.images?.[0])photo.src=p.images[0]
  return {seek,play(){api.tween(p.duration,seek)}}
}
