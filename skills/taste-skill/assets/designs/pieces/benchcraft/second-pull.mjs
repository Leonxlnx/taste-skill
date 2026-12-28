export const meta = {
  "id": "second-pull",
  "title": "Second pull",
  "kind": "component",
  "tags": [
    "silkscreen",
    "registration",
    "printmaking",
    "duotone"
  ],
  "use": "Show the overlap between two spot colours on a photographic screen print.",
  "interaction": "Move the pink plate into register with a drag or the arrows. Tap or press Enter to separate and align the inks.",
  "ratio": 1.52,
  "defaults": {
    "paper": "#fff4a8",
    "ink": "#1838c1",
    "accent": "#ff2669",
    "font": "Anton, Impact, sans-serif",
    "text": "PULL",
    "images": [
      "@assembly/8"
    ],
    "duration": 2820
  }
}

export function mount(root,p,api){
  api.css(`
    .bed{position:absolute;inset:0;cursor:grab;background:var(--paper);isolation:isolate;touch-action:pan-y;user-select:none;display:block;padding:0;width:100%;height:100%;border:0}
    .bed:active{cursor:grabbing}
    .bed:focus-visible{outline:3px solid var(--ink);outline-offset:-5px}
    .halftone{position:absolute;top:0;left:0;width:63%;height:100%;isolation:isolate;background:var(--paper);clip-path:polygon(0 0,92% 0,100% 100%,0 100%)}
    .halftone img{height:100%;width:100%;object-fit:cover;object-position:18% 52%;display:block;filter:grayscale(1) contrast(1.33);mix-blend-mode:multiply}
    .halftone:after{content:'';position:absolute;inset:0;mix-blend-mode:screen;background:radial-gradient(circle,#fff6 18%,transparent 23%) 0 0 / max(.32cqw,2px) max(.32cqw,2px),var(--ink)}
    .plates{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
    .rubylith{mix-blend-mode:multiply}
    .word{font:400 209px var(--font);letter-spacing:-.012em}
    @container(max-aspect-ratio:1/1){
      .halftone{width:100%;height:64%;clip-path:polygon(0 0,100% 0,100% 90%,0 100%)}
      .halftone img{object-position:37% 54%}
    }
  `)
  const bed=api.el('button',{class:'bed',type:'button','aria-label':'Align screen printing plates. Use arrow keys to shift the top plate.'},root)
  const imagePlane=api.el('div',{class:'halftone'},bed)
  api.el('img',{src:p.images?.[0],alt:'',draggable:false},imagePlane)
  const art=api.svg('svg',{class:'plates','aria-hidden':true},bed)
  const defs=api.svg('defs',{},art)
  const mask=api.svg('mask',{id:'pull-stencil',maskUnits:'userSpaceOnUse',x:-520,y:-520,width:1040,height:1040},defs)
  // The repeated oval lobes are one stencil, including the knockout lettering.
  for(let n=0;n<12;n++){
    api.svg('ellipse',{cx:0,cy:-258,rx:104,ry:196,transform:`rotate(${15+30*n})`,fill:'white'},mask)
  }
  api.svg('circle',{r:235,fill:'white'},mask)
  api.svg('text',{class:'word','text-anchor':'middle',x:0,y:87,fill:'black',textLength:528,lengthAdjust:'spacingAndGlyphs'},mask,String(p.text).toUpperCase())
  const holder=api.svg('g',{},art)
  const stencil=tone=>api.svg('rect',{x:-500,y:-500,width:1000,height:1000,fill:tone,mask:'url(#pull-stencil)'},holder)
  stencil('var(--ink)')
  const plate=stencil('var(--accent)')
  plate.setAttribute('class','rubylith')
  let x=82,y=-58,unit=1,drag,mode
  function shift(a,b){
    x=Math.max(-348,Math.min(348,a))
    y=Math.max(-284,Math.min(284,b))
    plate.setAttribute('transform',`translate(${x} ${y}) rotate(${(x-y)*.023})`)
    const aligned=Math.hypot(x,y)<5
    if(mode!==aligned){
      mode=aligned
      bed.setAttribute('aria-pressed',mode)
    }
  }
  api.resize((w,h)=>{
    const compact=w<=h
    unit=Math.max(.01,Math.min(w*(compact?.995:.665),h*(compact?.68:1))/1020)
    art.setAttribute('viewBox',`0 0 ${Math.max(1,w)} ${Math.max(1,h)}`)
    holder.setAttribute('transform',`translate(${w*(compact?.47:.658)} ${h*(compact?.68:.523)}) scale(${unit})`)
  })
  const ease=t=>1-Math.pow(1-t,4)
  function register(a,b){
    const fromX=x,fromY=y
    api.tween(510,t=>shift(fromX+(a-fromX)*ease(t),fromY+(b-fromY)*ease(t)))
  }
  let moved=false
  api.on(bed,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop()
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:x,b:y}
    moved=false
    bed.setPointerCapture(e.pointerId)
  })
  api.on(bed,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    if(Math.hypot(dx,dy)>3)moved=true
    if(moved)shift(drag.a+dx/unit,drag.b+dy/unit)
  })
  api.on(bed,'pointerup',e=>{
    if(drag?.id===e.pointerId&&moved&&Math.hypot(x,y)<40)register(0,0)
    drag=null
  })
  api.on(bed,'lostpointercapture',()=>{drag=null})
  api.on(bed,'click',e=>{
    if(!moved||e.detail===0)mode?register(82,-58):register(0,0)
    moved=false
  })
  api.on(bed,'keydown',e=>{
    const d=e.shiftKey?42:9
    const dir={ArrowLeft:[-d,0],ArrowRight:[d,0],ArrowDown:[0,d],ArrowUp:[0,-d]}[e.key]
    if(!dir)return
    e.preventDefault()
    api.stop()
    shift(x+dir[0],y+dir[1])
  })
  function seek(t){
    const f=t<.55?t/.55:(t-.55)/.45,k=f*f*(3-2*f)
    const a=t<.55?82-319*k:-237*(1-k)
    const b=t<.55?-58+212*k:154*(1-k)
    shift(a,b)
  }
  shift(x,y)
  return {seek,play(){api.tween(p.duration,seek)}}
}
