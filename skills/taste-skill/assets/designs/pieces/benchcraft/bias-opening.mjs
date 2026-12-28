export const meta = {
  "id": "bias-opening",
  "title": "Bias opening",
  "kind": "component",
  "tags": [
    "fashion",
    "zipper",
    "fabric",
    "process"
  ],
  "use": "Unzip the woven fabric to reveal a tailor at her sewing machine.",
  "interaction": "Pull the brass tab down to open the seam. Tap the cloth or use the arrow keys to change the opening.",
  "ratio": 1.26,
  "defaults": {
    "paper": "#e5d6b3",
    "ink": "#481716",
    "accent": "#deb577",
    "font": "Bodoni Moda, Georgia, serif",
    "text": "B",
    "images": [
      "@assembly/3",
      "@material/0"
    ],
    "duration": 2600
  }
}

export function mount(root,p,api){
  api.css(`
    .seam,.cloth,.work,.seam svg{position:absolute;inset:0;width:100%;height:100%;user-select:none;display:block}
    .seam{cursor:ns-resize;touch-action:pan-y}
    .seam:focus-visible{outline:2px solid var(--paper);outline-offset:-4px}
    .work,.cloth{object-fit:cover;pointer-events:none}
    .work{object-position:62% 22%;width:86%;left:7%}
    .seam svg{overflow:visible}
    .pull{touch-action:none;filter:drop-shadow(2px 6px 5px #220d0777)}
    .initial{font:500 27px var(--font);text-anchor:middle;fill:var(--ink)}
    @container(max-aspect-ratio:1/1){.work{width:100%;left:0;object-position:61% 23%}}
  `)
  const base=api.el('div',{class:'seam',role:'slider',tabindex:0,'aria-label':'Open seam','aria-orientation':'vertical','aria-valuemin':0,'aria-valuemax':100},root)
  const photos=(p.images||[]).filter(Boolean)
  api.el('img',{class:'work',src:photos[0],alt:'',draggable:false},base)
  const rail=api.svg('svg',{'aria-hidden':true},base)
  const defs=api.svg('defs',{},rail)
  const metal=api.svg('linearGradient',{id:'bias-brass',x1:'0%',x2:'100%',y1:'0%',y2:'16%'},defs)
  for(const [offset,color] of [[0,'var(--ink)'],[.065,'var(--paper)'],[.15,'var(--accent)'],[.51,'#fff2c4'],[.68,'var(--accent)'],[.94,'#986838'],[1,'var(--paper)']]){
    api.svg('stop',{offset,'stop-color':color},metal)
  }
  const clips=[0,1].map(n=>api.svg('path',{},api.svg('clipPath',{id:`bias-cut-${n}`},defs)))
  const fabric=clips.map((_,n)=>{
    const pane=api.svg('g',{'clip-path':`url(#bias-cut-${n})`},rail)
    const photo=api.svg('image',{href:photos[1%photos.length],preserveAspectRatio:'xMidYMid slice'},pane)
    return photo
  })
  const tapes=[0,1].map(i=>{
    const ref=api.svg('path',{id:`bias-track-${i}`,fill:'none'},defs)
    function stitch(stroke,width,dash,offset=0,opacity=1){
      api.svg('use',{href:`#bias-track-${i}`,stroke,'stroke-width':width,'stroke-dasharray':dash,'stroke-dashoffset':offset,opacity},rail)
    }
    stitch('#1f0a08',57,null,0,.29)
    stitch('var(--ink)',49)
    stitch('var(--paper)',37,'4 7',0,.67)
    stitch('var(--ink)',33)
    stitch('#21130e',18)
    stitch('#9f6730',15,'7 4',i*5.5)
    stitch('var(--accent)',14,'4 7',i*5.5)
    stitch('var(--paper)',10,'2 9',i*5.5+1)
    return ref
  })
  const pull=api.svg('g',{class:'pull'},rail)
  // The slider bridges the two staggered rows. The loop stays open to the cloth beneath it.
  api.svg('path',{d:'M-40 -35 Q-40 -53 -21 -52 H21 Q40 -53 40 -35 Q40 -16 29 9 L24 33 Q23 40 14 40 H-14 Q-23 40 -24 33 L-29 9 Q-40 -16 -40 -35Z',fill:'url(#bias-brass)',stroke:'var(--ink)','stroke-width':2},pull)
  api.svg('rect',{x:-14,y:-36,width:28,height:62,rx:11,fill:'var(--ink)'},pull)
  const loop=api.svg('g',{},pull)
  api.svg('path',{fill:'url(#bias-brass)','fill-rule':'evenodd',stroke:'var(--ink)','stroke-width':1.3,d:'M-18 0 Q-25 0 -25 11 L-32 119 Q-32 130 -21 130 H21 Q32 130 32 119 L25 11 Q25 0 18 0 Z M-12 21 V81 Q-12 86 -8 86 H8 Q12 86 12 81 V21 Q12 15 8 15 H-8 Q-12 15 -12 21Z'},loop)
  api.svg('text',{class:'initial',y:118},loop,Array.from(String(p.text))[0]||'')
  api.svg('rect',{x:-9,y:-32,width:18,height:57,rx:9,fill:'url(#bias-brass)',stroke:'var(--ink)','stroke-width':1.8},pull)
  let W=1000,H=830,value=.8,active
  function zip(open){
    value=Math.min(1,Math.max(0,open))
    const cy=H*(.205+.635*value),cx=W*(.554+.032*value)
    const half=W*(.115+.343*value)
    const edges=[Math.max(W*.072,cx-half*1.14),Math.min(W*.928,cx+half*.87)]
    for(let i=0;i<2;i++){
      const sign=i===0?-1:1,edge=i?W:0
      const end=edges[i],meet=cx+sign*7.5
      const curve=`M${end} -36 C${end-sign*half*.08} ${cy*.25} ${cx+sign*half*.17} ${cy*.58} ${meet} ${cy} V${H+40}`
      tapes[i].setAttribute('d',curve)
      clips[i].setAttribute('d',`${curve} H${edge} V-36Z`)
      fabric[i].setAttribute('x',-W*.13+sign*value*W*.09)
    }
    pull.setAttribute('transform',`translate(${cx} ${cy})`)
    loop.setAttribute('transform',`rotate(${9+value*10})`)
    base.setAttribute('aria-valuenow',Math.round(100*value))
  }
  api.resize((w,h)=>{
    const ratio=w/Math.max(1,h)
    W=Math.max(880,ratio*903);H=W/Math.max(.15,ratio)
    rail.setAttribute('viewBox',`0 0 ${W} ${H}`)
    for(const node of fabric){
      node.setAttribute('width',W*1.26)
      node.setAttribute('height',H)
    }
    zip(value)
  })
  function travel(v){
    const from=value
    api.tween(670,t=>zip(from+(v-from)*(1-(1-t)**3)))
  }
  api.on(base,'pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return
    api.stop()
    active={id:e.pointerId,v:value,y:e.clientY}
    base.setPointerCapture(e.pointerId)
  })
  api.on(base,'pointermove',e=>{
    if(active?.id===e.pointerId)zip(active.v+(e.clientY-active.y)/Math.max(1,base.clientHeight*.635))
  })
  api.on(base,'pointerup',e=>{
    if(active?.id===e.pointerId&&Math.abs(e.clientY-active.y)<5)travel(value>.81?.26:1)
    active=null
  })
  api.on(base,'lostpointercapture',()=>{active=null})
  api.on(base,'keydown',e=>{
    const v={ArrowUp:value-.08,ArrowDown:value+.08,ArrowLeft:value-.08,ArrowRight:value+.08,Home:0,End:1}[e.key]
    if(typeof v==='number'){e.preventDefault();api.stop();zip(v)}
  })
  function seek(t){
    const k=t<.43?t/.43:(t-.43)/.57,u=k*k*(3-2*k)
    zip(t<.43?.8-.73*u:.07+.93*u)
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
