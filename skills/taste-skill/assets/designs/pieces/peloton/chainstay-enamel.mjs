export const meta = {
  "id": "chainstay-enamel",
  "title": "Enamel register",
  "kind": "component",
  "tags": [
    "paint",
    "finish",
    "bicycle",
    "configurator"
  ],
  "use": "Try paint finishes across a close view of the head tube, welds and fork crown.",
  "interaction": "Select a paint sample or move through the finishes with the arrow keys.",
  "ratio": 1.75,
  "defaults": {
    "paper": "#ecebea",
    "ink": "#202122",
    "accent": "#892d4f",
    "font": "Manrope, sans-serif",
    "colors": [
      "#3b51cc",
      "#b6c669",
      "#456460"
    ],
    "names": [
      "Morello",
      "Ultramarine",
      "Citron",
      "Spruce"
    ],
    "mark": "VALE",
    "decal": "#f1eee8",
    "duration": 3400
  }
}

export function mount(root,p,api){
  api.css(`
    .enamel{width:100%;height:100%;display:block}
    .paint{position:absolute;left:5.8%;top:52%;width:26%}
    .paint strong{display:block;font-size:min(3.1cqw,5.6cqh);font-weight:620;letter-spacing:-.05em;line-height:1.17;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .samples{display:flex;gap:min(.88cqw,1.8cqh);margin-top:3.3cqh;padding-left:.58cqw}
    button{display:block;width:min(4cqw,7.8cqh);height:min(4.6cqw,9cqh);border:0;background:transparent;padding:0;transform:skewX(-14deg);position:relative;cursor:pointer}
    button i{display:block;position:absolute;inset:0;background:linear-gradient(116deg,#ffffff22,#fff0 60%,#1111)}
    button:after{content:'';position:absolute;top:calc(100% + .65cqw);left:0;right:0;height:clamp(1.5px,.22cqw,4px);background:var(--ink);opacity:0}
    button:hover:after{opacity:.42}
    button[aria-pressed=true]:after{opacity:1}
    @container (aspect-ratio < 1.28){
      .enamel{height:77%}
      .paint{left:6%;top:77%;width:88%;height:23%;display:flex;align-items:center;justify-content:space-between}
      .samples{margin:0;gap:1.5cqw}
      .paint strong{font-size:5.25cqw;max-width:48%}
      button{width:8cqw;height:9.6cqw}
      button:after{top:calc(100% + 1.5cqw)}
    }
  `)
  const {svg:s}=api
  const colors=[p.accent,...(Array.isArray(p.colors)?p.colors.slice(0,4):meta.defaults.colors)]
  const names=colors.map((c,i)=>String(p.names?.[i]||c))
  const art=s('svg',{class:'enamel','aria-hidden':true,preserveAspectRatio:'xMidYMid slice'},root)
  const defs=s('defs',{},art)
  const shiny=[[0,'#1c1028',.72],[.028,'#fff',.37],[.08,'#fff',.07],[.19,'#fff',.52],[.235,'#fff',.14],[.37,'#fff',.06],[.55,'#000',.04],[.76,'#130d1d',.27],[.965,'#0d0719',.64],[1,'#fbedd9',.19]]
  const metal=[[0,'#15141c'],[.125,'#77777a'],[.17,'#e1e2de'],[.25,'#4e4e53'],[.45,'#131416'],[.67,'#090a0d'],[.84,'#4a4b50'],[.9,'#17171c'],[1,'#28292a']]
  function gradient(id,colors,across=false){
    const g=s('linearGradient',{id:'en-'+id,x1:0,x2:across?1:0,y1:0,y2:across?0:1},defs)
    for(const [offset,color,opacity=1] of colors)s('stop',{offset,'stop-color':color,'stop-opacity':opacity},g)
    return `url(#en-${id})`
  }
  const along=gradient('clear',shiny)
  const head=gradient('head',shiny,true)
  const anodized=gradient('anodized',metal,true)
  const joint=gradient('joint',[[0,'#170810',0],[.8,'#170810',.04],[1,'#100714',.75]],true)
  const lip=gradient('lip',[[0,'#fff',.6],[.26,'#fff',.03],[1,'#120c1b',.65]])
  const draw=(a,d,fill,props={})=>s('path',{d,fill,...props},a)
  const rect=(a,x,y,width,height,fill,rx=0)=>s('rect',{x,y,width,height,fill,rx},a)
  const frame=s('g',{id:'en-frame'},defs)
  const coat=(a,d,g)=>{
    draw(a,d,'currentColor')
    draw(a,d,g)
  }
  // The down tube, top tube and steerer each have their own axis of specular reflection.
  const down=s('g',{transform:'translate(823 333) rotate(-36)'},frame)
  const downPath='M-1210 -68 L-166 -93 Q-105 -94 -62 -124 L54 -55 L52 88 Q-82 104 -191 94 L-1210 76 Z'
  coat(down,downPath,along)
  draw(down,downPath,joint)
  draw(down,'M-863 -64 L-157 -72 Q-90 -72 -72 -88 Q-86 -68 -155 -68Z','#ffffff',{opacity:.35})
  const mark=String(p.mark||'').trim().slice(0,26)
  if(mark)s('text',{x:-339,y:33,'font-size':106,'font-weight':860,'letter-spacing':-5,'text-anchor':'middle',textLength:Math.min(390,mark.length*84),lengthAdjust:'spacingAndGlyphs',fill:p.decal},down,mark)
  const top=s('g',{transform:'translate(750 107) rotate(-4)'},frame)
  const roof='M-1520 -52 L-146 -69 Q-63 -70 4 -78 L50 69 L-125 71 L-1520 60Z'
  coat(top,roof,along)
  draw(top,roof,joint)
  draw(top,'M-1432 -37L-77 -48L-121 -43Z','#ffffff',{opacity:.56})
  for(let x=-642;x<-575;x+=20)draw(top,`M${x} -66l-58 129h8l58 -129Z`,p.decal,{opacity:.78})
  const axis=s('g',{transform:'translate(722 14) rotate(-17)'},frame)
  rect(axis,-76,-512,152,650,anodized)
  for(const [y,h] of [[-42,14],[-27,17],[-10,29],[442,21],[464,11]]){
    rect(axis,-94,y,188,h,anodized,4)
    rect(axis,-94,y,188,2,'#909193')
  }
  coat(axis,'M-101 484Q-101 474 -84 474H84Q100 475 101 485L106 528Q104 567 81 594L43 970H-80L-91 555Z',head)
  rect(axis,-93,477,187,52,gradient('cap',[[0,'#030313',.68],[1,'#0a0a13',0]]))
  const pipe='M-94 15Q-75 9 94 15Q105 18 105 27L105 439Q97 448 -98 443L-104 423Q-69 307 -87 219Q-114 182 -98 130Z'
  coat(axis,pipe,head)
  rect(axis,-96,15,195,9,lip,4)
  draw(axis,'M-67 38H-52Q-64 143 -57 404Q-77 152 -67 38Z','#fff',{opacity:.26})
  for(const [start,count] of [[39,17],[270,20]]){
    for(let i=0;i<count;i++){
      const u=i/(count-1),y=start+i*8.15
      const x=-100+24*Math.sin(Math.PI*u)
      draw(axis,`M${x-12} ${y}q11 -4 23 2q-7 12 -23 7Z`,'currentColor')
      draw(axis,`M${x-12} ${y}q11 -4 23 2q-7 12 -23 7Z`,lip,{opacity:.64})
    }
  }
  draw(axis,'M-35 157L-4 239L12 198L24 198L-4 269L-47 157Z M3 177L12 152H26L11 190Z',p.decal)
  const clip=s('clipPath',{id:'en-coat'},defs)
  const wipe=draw(clip,'','black')
  const solid=s('use',{href:'#en-frame'},art)
  const next=s('use',{href:'#en-frame','clip-path':'url(#en-coat)'},art)
  s('circle',{cx:989,cy:1344,r:795,fill:'none',stroke:'#151417','stroke-width':119},art)
  s('circle',{cx:989,cy:1344,r:848,fill:'none',stroke:'#414143','stroke-width':9,'stroke-dasharray':'17 4'},art)
  s('circle',{cx:989,cy:1344,r:817,fill:'none',stroke:'#29282b','stroke-width':23},art)
  api.resize((w,h)=>{
    const ratio=w/Math.max(1,h)
    if(ratio<1.28)art.setAttribute('viewBox','380 -16 650 690')
    else{
      const width=1080,height=width/ratio
      art.setAttribute('viewBox',`0 ${300-height/2} ${width} ${height}`)
    }
  })
  const paint=api.el('div',{class:'paint'},root)
  const caption=api.el('strong',{},paint)
  const list=api.el('div',{class:'samples',role:'group','aria-label':'Paint finish'},paint)
  let current=0
  const buttons=colors.map((c,i)=>{
    const b=api.el('button',{type:'button','aria-label':names[i]},list)
    api.el('i',{},b).style.backgroundColor=c
    api.on(b,'click',()=>pick(i))
    api.on(b,'keydown',e=>{
      const dir=({ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1})[e.key]
      if(!dir)return
      e.preventDefault()
      const index=(i+dir+colors.length)%colors.length
      buttons[index].focus()
      pick(index)
    })
    return b
  })
  function render(a,b,t){
    const x=-340+1710*t
    solid.setAttribute('color',colors[a])
    next.setAttribute('color',colors[b])
    wipe.setAttribute('d',`M-300 -900H${x+290}L${x-520} 1840H-300Z`)
    current=t<.48?a:b
    caption.textContent=names[current]
    buttons.forEach((v,i)=>v.setAttribute('aria-pressed',String(i===current)))
  }
  const ease=t=>.5-.5*Math.cos(t*Math.PI)
  function pick(index){
    const a=current
    api.tween(590,t=>render(a,index,ease(t)))
    if(a!==index)root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function seek(t){
    const F=t*(colors.length-1)
    const from=Math.floor(F)
    render(from,Math.min(colors.length-1,from+1),ease(Math.min(1,(F-from)*1.32)))
  }
  render(0,0,1)
  return {seek,play(){api.tween(p.duration,seek)}}
}
