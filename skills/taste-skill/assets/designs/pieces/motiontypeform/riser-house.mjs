export const meta={
  id:'riser-house',title:'Riser house',kind:'component',ratio:1.43,
  tags:['architecture','perspective','venue','levels','directory'],
  use:'Select a floor of a cultural building from an isometric section that opens at that level.',
  interaction:'Tap either face of a level or use Up and Down to move through the building.',
  defaults:{paper:'#e5d9ff',ink:'#261331',accent:'#ff603c',font:'"Barlow Condensed",Impact,sans-serif',
    floors:['Reading room','Rotunda','Gallery','Entrance'],levels:['03','02','01','G'],
    images:['@rooms/2','@rooms/3','@rooms/6','@rooms/1'],duration:3850}
}
export function mount(root,p,api){
  const names=(p.floors?.length?p.floors:meta.defaults.floors).slice(0,7),n=names.length
  const scene=api.svg('svg',{class:'building',preserveAspectRatio:'none',role:'group','aria-label':'Select a floor'},root)
  api.css(`
    .building{width:100%;height:100%;display:block;touch-action:pan-y;user-select:none;isolation:isolate}
    .floor{cursor:pointer;outline:none}
    .name{font-weight:800;letter-spacing:-.037em}
    .level{font-family:"Space Grotesk",Arial,sans-serif;font-weight:600;letter-spacing:-.08em}
    .floor:hover .edge,.floor:focus-visible .edge{stroke:var(--ink);stroke-width:6;fill:none;pointer-events:none}
    .floor:focus-visible .edge{stroke-dasharray:12 6}
    .facade{filter:grayscale(1) contrast(1.09)}
    .floor:hover .facade,.floor:focus-visible .facade{filter:none}
  `)
  let height=720,slope=143,fold=468
  const start=Math.min(1,n-1)
  let current=start,weights=names.map((_,i)=>+(i===start))
  const levels=names.map((label,i)=>{
    const code=String(p.levels?.[i]??n-1-i)
    const row=api.svg('g',{class:'floor',role:'button',tabindex:0,'aria-label':code+' '+label},scene)
    const left=api.svg('g',{},row)
    const rect=api.svg('rect',{x:0,y:0},left)
    const num=api.svg('text',{class:'level','text-anchor':'middle',lengthAdjust:'spacingAndGlyphs'},left,code)
    const text=api.svg('text',{class:'name','text-anchor':'start',lengthAdjust:'spacingAndGlyphs'},left,String(label).toUpperCase())
    const right=api.svg('g',{},row)
    const framed=api.svg('svg',{overflow:'hidden'},right)
    api.svg('rect',{fill:'var(--ink)',width:'100%',height:'100%'},framed)
    const img=api.svg('image',{class:'facade',href:p.images?.[i%p.images.length],preserveAspectRatio:'xMidYMid slice'},framed)
    const shade=api.svg('rect',{fill:'var(--ink)',width:'100%',height:'100%'},framed)
    const edge=api.svg('path',{class:'edge',fill:'none'},row)
    api.on(row,'click',()=>select(i))
    api.on(row,'keydown',e=>{
      const to=({ArrowUp:i-1,ArrowDown:i+1,Home:0,End:n-1,Enter:i,' ':i})[e.key]
      if(to==null)return
      e.preventDefault();select(to);levels[current].row.focus({preventScroll:true})
    })
    return {row,left,rect,num,text,right,framed,img,shade,edge}
  })
  const attr=(el,values)=>{for(const key in values)el.setAttribute(key,values[key])}
  function draw(next){
    weights=next
    const vertical=height-slope-32, normal=vertical*.57/n, extra=vertical*.43
    let y=16+slope
    const a=fold-20,b=980-fold
    for(let i=0;i<n;i++){
      const {row,left,rect,num,text,right,framed,img,shade,edge}=levels[i]
      const w=weights[i],h=normal+extra*w,base=y-slope
      const color=`color-mix(in srgb,var(--ink) ${(1-w)*100}%,var(--accent))`
      attr(left,{transform:`matrix(1 ${-slope/a} 0 1 20 ${y})`})
      attr(right,{transform:`matrix(1 ${slope/b} 0 1 ${fold} ${base})`})
      attr(rect,{width:a+.75,height:h+.45,fill:color})
      const typeSize=Math.min(h*.89,normal*1.03+extra*w*.58)
      const fg=w>.56?'var(--ink)':'var(--paper)'
      attr(text,{x:a*.215,y:h*.5+typeSize*.34,textLength:a*.743,'font-size':typeSize,fill:fg})
      const size=Math.min(h*.54,85)
      attr(num,{x:a*.102,y:h*.5+size*.35,'font-size':size,textLength:p.levels?.[i]?.length===1?a*.084:a*.14,fill:fg})
      attr(framed,{width:b,height:h+.45})
      const zoom=1+.2*(1-w), ih=(normal+extra)*zoom,iw=b*zoom
      attr(img,{x:(b-iw)/2,y:(h-ih)/2,width:iw,height:ih})
      attr(shade,{opacity:.44*(1-w)})
      attr(edge,{d:`M20 ${y}L${fold} ${base}L980 ${y}v${h}L${fold} ${base+h}L20 ${y+h}Z`})
      row.setAttribute('aria-pressed',String(i===current))
      y+=h
    }
  }
  function select(index){
    index=Math.max(0,Math.min(n-1,index))
    const previous=weights
    current=index
    api.tween(p.duration*.19,t=>{
      const amount=t*t*(3-2*t)
      draw(previous.map((v,i)=>v+(+(i===index)-v)*amount))
    })
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  api.resize((w,h)=>{
    height=Math.max(490,Math.min(1260,1000*h/Math.max(1,w)))
    slope=height*.19
    fold=height>850?535:460
    scene.setAttribute('viewBox','0 0 1000 '+height)
    draw(weights)
  })
  function seek(t){
    const s=t*(n-1),k=Math.floor(s),v=Math.min(1,(s-k)*1.47)
    const a=(start+k)%n,b=(a+1)%n,blend=v*v*(3-2*v)
    current=blend<.5?a:b
    draw(names.map((_,i)=>(i===a?1-blend:0)+(i===b?blend:0)))
  }
  return {seek,play:()=>api.tween(p.duration,seek)}
}
