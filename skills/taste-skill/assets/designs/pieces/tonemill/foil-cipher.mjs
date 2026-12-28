export const meta={
  id:'foil-cipher',title:'Foil cipher',kind:'component',ratio:1.26,
  tags:['identity','guilloché','foil','material finish'],
  use:'Compare a fine-line monogram in flat ink and reflective foil. Sweep the light across the engraving to inspect its hairlines.',
  interaction:'Move a pointer or slide across the seal to change the light. Tap or use Enter to compare flat and metallic finishes. Arrows reposition the light.',
  defaults:{paper:'#092a24',ink:'#fff6ce',accent:'#c9a264',font:'Bodoni Moda, Times New Roman, serif',text:'R',lobes:11,duration:3100}
}
export function mount(root,p,api){
  api.css(`
    .seal{position:absolute;inset:0;cursor:crosshair;touch-action:pan-y;user-select:none;outline-offset:-6px;color:var(--ink);
      background:repeating-linear-gradient(3deg,#00000008 0 1px,transparent 1px 3px),
      repeating-linear-gradient(91deg,#ffffff06 0 1px,transparent 1px 3px),
      radial-gradient(ellipse at 38% 36%,#ffffff0d,transparent 50%,#0004)}
    .seal svg{width:100%;height:100%;position:absolute;inset:0;display:block;pointer-events:none}
    .seal text{font-family:var(--font);font-weight:500;letter-spacing:-.08em}
  `)
  const stage=api.el('div',{class:'seal',role:'slider',tabindex:0,'aria-label':'Light across '+p.text+'. Enter switches between foil and flat ink.','aria-valuemin':0,'aria-valuemax':100},root)
  const plate=api.svg('svg',{'aria-hidden':true},stage)
  const defs=api.svg('defs',{},plate)
  const foil=api.svg('linearGradient',{id:'foil-cipher-shine',gradientUnits:'userSpaceOnUse',x1:-600,x2:600,y1:0,y2:0,spreadMethod:'reflect'},defs)
  for(const [offset,c] of [[0,p.accent],[.093,'#180b0b'],[.237,p.accent],[.299,p.ink],[.35,p.accent],[.441,'#472511'],[.528,p.accent],[.582,p.ink],[.611,'#fffef3'],[.622,p.ink],[.667,p.accent],[.778,'#492914'],[.87,p.accent],[.945,p.ink],[1,p.accent]]){
    api.svg('stop',{offset,'stop-color':c},foil)
  }
  const master=api.svg('g',{id:'foil-cipher-die'},defs)
  const outline=api.svg('g',{fill:'none','stroke-width':1.16,'stroke-linecap':'round','stroke-linejoin':'round'},master)
  const lobes=Math.max(5,Math.min(20,Math.round(Number(p.lobes)||11)))
  const pi=Math.PI,tau=2*pi
  // Offset loops meet at the ends of the long axis. Their return curves enclose a clear counter.
  for(let n=0;n<21;n++){
    const f=n/20,samples=lobes*38
    let d=''
    for(let i=0;i<samples;i++){
      const a=i/samples*tau
      const phase=a*lobes+f*tau
      const r=157+35*Math.cos(phase)+13*Math.cos(a*lobes)-7*Math.cos(a*lobes*2)-9*Math.sin(f*pi)
      const u=a+.119*Math.sin(phase)
      d+=(i?'L':'M')+(r*Math.cos(u)).toFixed(2)+' '+(r*Math.sin(u)).toFixed(2)
    }
    api.svg('path',{d:d+'Z','stroke-width':n===0||n===20?1.9:1.02},outline)
  }
  for(const r of [88,93,96])api.svg('circle',{r,'stroke-width':r===93?1.9:.8},outline)
  for(let i=0;i<lobes;i++){
    const ray=api.svg('g',{transform:'rotate('+(360*i/lobes)+')'},master)
    api.svg('path',{d:'M216 0Q226 -1 231 -5Q235 -1 248 0Q235 1 231 5Q226 1 216 0Z'},ray)
    api.svg('circle',{cx:211,cy:0,r:1.55},ray)
  }
  const word=String(p.text||'R')
  const size=Math.min(145,203/Math.max(1,Array.from(word).length))
  api.svg('text',{x:-size*.036,y:size*.35,'text-anchor':'middle','font-size':size,stroke:'none'},master,word)
  const impression=(colour,x,y,opacity)=>api.svg('use',{href:'#foil-cipher-die',fill:colour,stroke:colour,x,y,opacity},plate)
  const low=impression('#000',0,1.15,.62)
  const high=impression(p.ink,0,-.55,.18)
  impression(p.accent,0,0,1)
  const gleam=impression('url(#foil-cipher-shine)',0,0,1)
  api.resize((w,h)=>{
    const ratio=w/Math.max(1,h)
    const sx=Math.max(.78,Math.min(1.38,Math.sqrt(ratio)))
    const width=548*Math.max(1,ratio/sx),height=548*Math.max(1,sx/Math.max(.01,ratio))
    plate.setAttribute('viewBox',[-width/2,-height/2,width,height].join(' '))
    plate.setAttribute('preserveAspectRatio','none')
  })
  let light=.42,angle=.32,metal=1,grab
  const clamp=x=>Math.max(0,Math.min(1,x))
  function position(x,y=angle,m=metal){
    light=clamp(x);angle=clamp(y);metal=clamp(m)
    const theta=52*angle-47
    foil.setAttribute('gradientTransform','rotate('+theta+') translate('+((light-.5)*675-120)+' 0) scale(.71 1)')
    gleam.setAttribute('opacity',metal*.93)
    low.setAttribute('opacity',metal*.66)
    high.setAttribute('opacity',metal*.29)
    const c=Math.round(light*100)
    stage.setAttribute('aria-valuenow',c)
    stage.setAttribute('aria-valuetext',metal<.5?'Flat ink':'Foil, light '+c+' percent across and '+Math.round(angle*100)+' percent down')
  }
  function notify(){
    root.dispatchEvent(new CustomEvent('select',{detail:{index:Math.round(metal),light,angle},bubbles:true,composed:true}))
  }
  function finish(){
    const a=metal,b=a>.5?0:1
    api.tween(360,t=>{position(light,angle,a+(b-a)*t*t*(3-2*t));if(t===1)notify()})
  }
  function relight(e){
    const box=stage.getBoundingClientRect()
    position((e.clientX-box.left)/box.width,(e.clientY-box.top)/box.height,1)
  }
  api.on(stage,'pointerdown',e=>{
    if(e.button||grab)return
    api.stop();grab={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false,start:[light,angle,metal]}
    stage.setPointerCapture(e.pointerId)
  })
  api.on(stage,'pointermove',e=>{
    if(!grab){
      if(e.pointerType==='mouse'&&metal===1&&!api.reduced){api.stop();relight(e)}
      return
    }
    if(grab.id!==e.pointerId)return
    if(Math.hypot(e.clientX-grab.x,e.clientY-grab.y)>4)grab.moved=true
    if(grab.moved)relight(e)
  })
  for(const kind of ['pointerup','pointercancel','lostpointercapture'])api.on(stage,kind,e=>{
    if(grab?.id!==e.pointerId)return
    const {start,moved}=grab
    grab=null
    if(kind!=='pointerup')position(...start)
    else if(moved)notify()
    else finish()
  })
  api.on(stage,'keydown',e=>{
    if([' ','Enter'].includes(e.key)){e.preventDefault();finish();return}
    const step=e.shiftKey?.01:.05
    const values={ArrowLeft:[light-step,angle],ArrowRight:[light+step,angle],ArrowUp:[light,angle-step],ArrowDown:[light,angle+step],Home:[0,angle],End:[1,angle]}[e.key]
    if(!values)return
    e.preventDefault();api.stop();position(...values,1);notify()
  })
  function seek(t){position(.42-.27*Math.sin(t*tau)+.35*t,.32+.43*t,1)}
  position(light)
  return {seek,play(){api.tween(p.duration,seek)}}
}
