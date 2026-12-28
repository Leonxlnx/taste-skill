export const meta = {
  "id": "neap-ruler",
  "title": "Neap ruler",
  "kind": "component",
  "tags": [
    "waterline",
    "height",
    "print",
    "input"
  ],
  "use": "Set a water level in metres against a graphic harbour staff for a model or exhibit.",
  "interaction": "Drag the waterline vertically, tap a division or use the arrow keys to change the reading by a tenth of a metre.",
  "ratio": 1.55,
  "defaults": {
    "paper": "#eef1df",
    "ink": "#073c68",
    "accent": "#fa5136",
    "font": "\"Barlow Condensed\", Impact, sans-serif",
    "level": 2.2,
    "duration": 3200
  }
}

export function mount(root,p,api){
  api.css(`
    svg{width:100%;height:100%;display:block;cursor:ns-resize;touch-action:pan-x;user-select:none}
    svg:focus-visible{outline-offset:-6px}
    .digits{font-weight:800;letter-spacing:-.043em;font-variant-numeric:tabular-nums}
    .mark{font-family:"IBM Plex Mono",monospace;font-weight:600}
  `)
  const s=api.svg,svg=s('svg',{role:'slider',tabindex:'0','aria-label':'Water level in metres','aria-orientation':'vertical','aria-valuemin':'0','aria-valuemax':'4'},root)
  const defs=s('defs',{},svg),clip=s('clipPath',{id:'neap-sea'},defs),wave=s('path',{},clip)
  const land=s('g',{fill:p.ink},svg)
  const air=s('g',{},land)
  const sea=s('g',{'clip-path':'url(#neap-sea)'},svg)
  s('rect',{width:'100%',height:'100%',fill:p.ink},sea)
  const engraved=s('g',{stroke:p.paper,fill:'none','stroke-linecap':'round'},sea)
  const ridges=Array.from({length:42},(_,i)=>s('path',{'stroke-width':i%4===0?2:1,opacity:Math.max(.24,.88-i*.026)},engraved))
  const dry=s('text',{class:'digits',fill:p.ink,'text-anchor':'middle'},land)
  const wet=s('text',{class:'digits',fill:p.paper,'text-anchor':'middle'},sea)
  const face=s('g',{},svg)
  const surface=s('path',{stroke:p.ink,'stroke-width':2,fill:'none'},svg)
  const pointer=s('path',{fill:p.accent},svg)
  const clamp=x=>Math.min(4,Math.max(0,x))
  const initial=clamp(Number(p.level)||0)
  let width=960,value=initial,phase=0
  function layout(w,h){
    width=640*Math.max(.2,w/Math.max(1,h))
    svg.setAttribute('viewBox',`0 0 ${width} 640`)
    const x=width*.136,r=Math.min(36,width*.049)
    face.replaceChildren();air.replaceChildren()
    s('rect',{x:x-r,width:2*r,height:640,fill:p.accent},face)
    for(let i=0;i<=40;i++){
      const y=580-i*13
      const size=i%10===0?.97:i%5===0?.70:.4
      s('path',{d:`M${x+r+1} ${y}h${-r*size-1}`,fill:'none',stroke:p.paper,'stroke-width':i%5===0?6:2},face)
      if(i%10===0)s('text',{x:x-r*.47,y:y+r*.31,'font-size':r*.94,class:'mark','text-anchor':'middle',fill:p.paper},face,i/10)
    }
    const f=Math.min(365,width*.347)
    for(const text of [dry,wet]){
      text.setAttribute('font-size',f)
      text.setAttribute('x',width*.574)
      text.setAttribute('y',320+f*.328)
      text.setAttribute('textLength',Math.min(width*.647,f*1.73))
      text.setAttribute('lengthAdjust','spacingAndGlyphs')
    }
    for(const [a,b,size,angle] of [[.72,91,1.3,-13],[.82,62,.91,12],[.875,107,.66,17],[.63,70,.52,-9]]){
      const k=size*Math.min(1,width/820)
      s('path',{d:'M-40 -8C-29 -14 -16 -12 -3 -3Q0 -7 4 -3Q19 -15 41 -10Q15 -11 4 2L8 4L-1 4L-5 2Q-22 -10 -40 -8Z',transform:`translate(${width*a} ${b}) rotate(${angle}) scale(${k})`},air)
    }
    paint(value,phase)
  }
  function paint(level,t){
    value=clamp(level);phase=t
    const base=580-value*130
    const x=width*.136,r=Math.min(36,width*.049)
    const str=value.toFixed(1),theta=2*Math.PI*t
    for(const text of [dry,wet]){
      text.replaceChildren(str)
      s('tspan',{'font-size':'52%',dx:'.10em'},text,'m')
    }
    svg.setAttribute('aria-valuenow',str)
    svg.setAttribute('aria-valuetext',str+' metres')
    for(let layer=0;layer<=ridges.length;layer++){
      const offset=layer*8+layer*layer*.16
      if(layer&&base+offset>674){ridges[layer-1].setAttribute('d','');continue}
      const alpha=.72+.32*Math.sin(layer*.56)
      const n=Math.max(40,Math.min(160,Math.ceil(width/8)))
      let path=''
      for(let j=0;j<=n;j++){
        const u=j/n*width
        const local=(u-x)*.019
        const amplitude=Math.min(1,Math.abs(u-x)/64)
        const y=base+offset+amplitude*alpha*(
          9*Math.sin(local+theta+.28*layer)+4*Math.cos(2.67*local-2*theta-.12*layer)
          +2*Math.sin(5.1*local+theta-.44*layer)+.91*Math.sin(11*local+layer*.23))
        const lift=layer>0&&Math.sin(j*.28+layer*6.66)*Math.sin(j*.59-layer*.41)>.50
        path+=(j===0||lift?'M':'L')+u.toFixed(1)+' '+y.toFixed(1)
      }
      if(layer===0){
        wave.setAttribute('d',path+`L${width} 650H0Z`)
        surface.setAttribute('d',path)
      }else ridges[layer-1].setAttribute('d',path)
    }
    pointer.setAttribute('d',`M${x-r-2} ${base}l${-r*.97} ${r*.61}v${-1.22*r}Z`)
  }
  function change(v){
    api.stop();paint(Math.round(clamp(v)*10)/10,phase)
    root.dispatchEvent(new CustomEvent('input',{detail:{value},bubbles:true,composed:true}))
  }
  function locate(e){
    const bounds=svg.getBoundingClientRect()
    change((580-(e.clientY-bounds.top)/bounds.height*640)/130)
  }
  api.on(svg,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    svg.setPointerCapture(e.pointerId);locate(e)
  })
  api.on(svg,'pointermove',e=>{if(svg.hasPointerCapture(e.pointerId))locate(e)})
  api.on(svg,'keydown',e=>{
    const pick={ArrowUp:value+.1,ArrowRight:value+.1,ArrowLeft:value-.1,ArrowDown:value-.1,Home:0,End:4,PageUp:value+.5,PageDown:value-.5}
    if(Object.hasOwn(pick,e.key)){e.preventDefault();change(pick[e.key])}
  })
  function seek(t){
    const delta=Math.sin(t*Math.PI*2)
    paint(initial+delta*(delta<0?initial:4-initial)*.73,t)
  }
  api.resize(layout)
  return {seek,play(){api.tween(p.duration,seek)}}
}
