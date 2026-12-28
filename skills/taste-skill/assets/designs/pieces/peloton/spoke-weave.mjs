export const meta = {
  "id": "spoke-weave",
  "title": "Spoke weave",
  "kind": "component",
  "tags": [
    "wheel",
    "lacing",
    "bicycle",
    "construction"
  ],
  "use": "Compare three lacing patterns on a 32-spoke front wheel. The contrasting spokes share one flange.",
  "interaction": "Select a lacing pattern with a click, tap or arrow key.",
  "ratio": 1.55,
  "defaults": {
    "paper": "#2336a0",
    "ink": "#f3f5ff",
    "accent": "#ffcf69",
    "font": "DM Sans, sans-serif",
    "labels": [
      "Radial",
      "Two-cross",
      "Three-cross"
    ],
    "pattern": 2,
    "duration": 2450
  }
}

export function mount(root,p,api){
  api.css(`
    .wheel{position:absolute;height:100%;width:68%;left:0;top:0;overflow:hidden}
    .lacing{position:absolute;left:71%;right:2%;top:50%;transform:translateY(-50%);display:flex;flex-direction:column;align-items:flex-start;gap:min(2.4cqw,3cqh)}
    button{display:flex;gap:.48em;min-height:26px;align-items:center;text-align:left;width:100%;border:0;padding:0;background:none;color:var(--ink);font-weight:460;font-size:min(3.55cqw,6.65cqh);letter-spacing:-.05em;line-height:1.07;cursor:pointer;opacity:.65}
    button[aria-pressed=true], button:hover{opacity:1}
    button[aria-pressed=true]{color:var(--accent)}
    button i{display:block;position:relative;flex:0 0 .45em;height:.45em;border-radius:50%;border:1.2px solid currentColor}
    button[aria-pressed=true] i{background:currentColor}
    button span{display:-webkit-box;overflow:hidden;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow-wrap:anywhere}
    @container (aspect-ratio < 1.12){
      .wheel{width:100%;height:78%}
      .lacing{top:89%;left:6%;right:6%;flex-direction:row;align-items:center;justify-content:space-between}
      button{width:auto;max-width:36%;font-size:min(4.5cqw,4.2cqh);min-height:24px}
    }
  `)
  const {svg:s}=api
  const art=s('svg',{class:'wheel','aria-hidden':true},root)
  const dial=s('g',{},art)
  const ring=(r,stroke,width,opacity=1,extra={})=>s('circle',{r,stroke,'stroke-width':width,fill:'none',opacity,...extra},dial)
  const line=(d,stroke,w=1,a=1)=>s('path',{d,stroke,'stroke-width':w,opacity:a,fill:'none','stroke-linecap':'round'},dial)
  const dot=(x,y,r,fill,stroke,width=1)=>s('circle',{cx:x,cy:y,r,fill,stroke,'stroke-width':width},dial)
  const {ink,accent}=p
  const pi=Math.PI
  const polar=(r,a)=>[r*Math.cos(a),r*Math.sin(a)]
  ring(375,ink,1.4)
  ring(364,ink,7,.64,{'stroke-dasharray':'1.1 3.2'})
  ring(354,ink,1.3)
  ring(344,ink,18,.17)
  ring(332,ink,2.4)
  ring(329,ink,1,.48)
  ring(318,ink,1,.42,{'stroke-dasharray':'1 6'})
  // On each flange, alternating spoke heads lead and trail by the selected crossing count.
  const spokes=[]
  for(const side of [1,0]){
    for(let i=side;i<32;i+=2){
      const theta=i*pi/16
      const dir=i%4<2?1:-1
      const active=i===0||i===2
      const color=active?accent:ink
      const end=polar(328,theta)
      dot(...polar(342,theta),5,'none',ink,1.1)
      line(`M${polar(336,theta)}L${polar(319,theta)}`,color,4,side?.55:1)
      const thread=line('',color,active?3.5:side?1.1:1.6,side?.35:1)
      const nipple=dot(0,0,active?3.9:2.7,color)
      spokes.push({thread,nipple,end,theta,dir,side})
    }
  }
  ring(68,ink,2)
  ring(54,ink,1.6)
  ring(50,ink,3)
  ring(40,ink,10,.21)
  ring(29,ink,1)
  ring(24,ink,3.8,.55,{'stroke-dasharray':'1 1.5'})
  ring(17,ink,4)
  dot(0,0,6,ink)
  for(let i=0;i<8;i++){
    const a=pi*i/4
    dot(...polar(39,a),4,p.paper,ink)
  }
  const opts=api.el('div',{class:'lacing',role:'group','aria-label':'Front wheel lacing'},root)
  let current=0,value=0,turn=0
  const steps=[0,2,3]
  const buttons=steps.map((_,i)=>{
    const label=String(p.labels?.[i]||meta.defaults.labels[i])
    const b=api.el('button',{type:'button'},opts)
    api.el('i',{'aria-hidden':true},b)
    api.el('span',{},b,label)
    api.on(b,'click',()=>pick(i))
    api.on(b,'keydown',e=>{
      const dir=({ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1})[e.key]
      if(!dir)return
      e.preventDefault()
      const index=(3+i+dir)%3
      buttons[index].focus()
      pick(index)
    })
    return b
  })
  function render(cross,angle,index){
    value=cross;turn=angle;current=index
    dial.setAttribute('transform',`rotate(${angle})`)
    for(const {thread,nipple,end,theta,dir,side} of spokes){
      const [x,y]=polar(side?54:61,theta+dir*cross*pi/8)
      thread.setAttribute('d',`M${x} ${y}L${end}`)
      nipple.setAttribute('cx',x)
      nipple.setAttribute('cy',y)
    }
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)))
  }
  const ease=t=>.5-.5*Math.cos(t*pi)
  function pick(index){
    const from=value,spin=turn
    const to=steps[index]
    const change=index!==current
    api.tween(750,t=>render(from+(to-from)*ease(t),spin+32*ease(t),index))
    if(change)root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  api.resize((w,h)=>{
    const wide=w/Math.max(1,h)>=1.12
    const width=wide?675:808
    const height=width*(wide?1/.68:.78)*h/Math.max(1,w)
    art.setAttribute('viewBox',`${wide?-277:-404} ${wide?-height/2:Math.min(-height/2,376-height)} ${width} ${height}`)
  })
  const start=Math.min(2,Math.max(0,Math.round(Number(p.pattern)||0)))
  function seek(t){
    const f=t<.55?ease(t/.55)*2:2+ease((t-.55)/.45)
    render(f,-29+112*ease(t),f<1?0:f<2.5?1:2)
  }
  render(steps[start],-28,start)
  return {seek,play(){api.tween(p.duration,seek)}}
}
