export const meta={
  id:'spool-time',title:'Spool time',kind:'component',ratio:1.55,
  tags:['duration','sound','recording','reel'],
  use:'Explore the running order of a sample field recording. Wound tape area is proportional to duration, and each reel turns more slowly as its radius grows. This graphic has no audio.',
  interaction:'Pull the tape sideways, press a chapter on the tape, or use arrow keys to skip between tracks. Shift and an arrow moves one second.',
  defaults:{paper:'#d2d3cb',ink:'#282828',accent:'#e5ff55',tape:'#824333',font:'Space Grotesk, Arial, sans-serif',duration:8500,
    initial:2,tracks:[{title:'Train shed',seconds:95},{title:'Passing rain',seconds:126},{title:'Night ferry',seconds:184},{title:'Harbour bells',seconds:72}]}
}
export function mount(root,p,api){
  let total=0
  const tracks=(p.tracks?.length?p.tracks:meta.defaults.tracks).map(item=>{
    const start=total
    total+=Math.max(1,Math.round(Number(item.seconds)||1))
    return {start,end:total,title:String(item.title||'')}
  })
  const clock=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')
  api.css(`
    .machine{position:absolute;inset:0;cursor:ew-resize;user-select:none;touch-action:pan-y;outline-offset:-5px}
    .machine svg{position:absolute;width:96%;height:72%;inset:2% 2% auto;pointer-events:none}
    .transport{position:absolute;bottom:5%;left:5%;right:5%;height:19%;display:flex;justify-content:space-between;align-items:center;gap:4%}
    .piece{font-size:min(6.6cqw,10cqh);line-height:1.12;letter-spacing:-.07em;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .timer{font:500 min(2.85cqw,4.6cqh)/1 'IBM Plex Mono',monospace;letter-spacing:-.07em;white-space:nowrap}
    .leader{position:absolute;bottom:3.35%;left:5%;right:5%;height:1.9%;display:flex;gap:0;align-items:stretch}
    .leader span{background:var(--ink);border-right:2px solid var(--paper)}
    .leader span:last-of-type{border-right:none}
    .leader i{position:absolute;top:-36%;bottom:-36%;width:max(3px,.54cqw);transform:translateX(-50%);background:var(--accent);box-shadow:0 0 0 1px var(--ink)}
    @container(aspect-ratio < 1){.machine svg{height:56%;top:5%}.transport{flex-direction:column;justify-content:center;bottom:13%;height:25%;gap:2cqh}.piece{font-size:10cqw;max-width:100%}.timer{font-size:4.7cqw}.leader{bottom:8%}}
  `)
  const machine=api.el('div',{class:'machine',role:'slider',tabindex:'0','aria-label':'Recording position','aria-valuemin':0,'aria-valuemax':total},root)
  const s=api.svg,svg=s('svg',{viewBox:'0 0 960 454','aria-hidden':true},machine)
  const defs=s('defs',{},svg)
  const metal=s('linearGradient',{id:'spool-time-metal',x1:0,x2:1,y1:0,y2:1},defs)
  for(const [offset,color] of [[0,'#999d98'],[.27,'#f8f8f1'],[.5,'#babdb7'],[.72,'#e7e8e1'],[1,'#858983']])s('stop',{offset,'stop-color':color},metal)
  const coating='url(#spool-time-metal)'
  const ribbon=s('path',{stroke:p.tape,'stroke-width':5,fill:'none'},svg)
  const centers=[242,718]
  const core=55,full=180,area=full**2-core**2
  const spools=centers.map(x=>{
    const reel=s('g',{transform:`translate(${x} 208)`},svg)
    s('circle',{cy:5,r:201,fill:p.ink,opacity:.23},reel)
    s('circle',{r:199,fill:coating,stroke:p.ink,'stroke-width':3},reel)
    s('circle',{r:185,fill:p.paper,stroke:p.ink,'stroke-width':2.5},reel)
    const winding=s('circle',{r:core,fill:p.tape,stroke:p.ink,'stroke-width':2},reel)
    const wraps=Array.from({length:10},()=>s('circle',{stroke:p.ink,'stroke-width':1,opacity:.34,fill:'none'},reel))
    const turn=s('g',{},reel)
    for(let i=0;i<3;i++){
      const blade=s('g',{transform:'rotate('+120*i+')'},turn)
      s('path',{d:'M-59 -38C-20 -71 -30 -134 -76 -173A189 189 0 0 1 77 -173C33 -134 24 -71 59 -38Z',fill:coating,stroke:p.ink,'stroke-width':2.2},blade)
      s('circle',{cx:0,cy:-158,r:7,fill:p.ink},blade)
      s('path',{d:'M-29 -148L-15 -96M29 -148L15 -96',fill:'none',opacity:.28,stroke:p.ink,'stroke-width':1.4},blade)
    }
    s('circle',{r:68,fill:p.ink},turn)
    s('circle',{r:60,fill:coating},turn)
    s('circle',{r:44,fill:p.accent,stroke:p.ink,'stroke-width':3},turn)
    s('path',{d:'M0 -38V-16M-33 19L-14 8M33 19L14 8',stroke:p.ink,'stroke-width':8},turn)
    s('circle',{r:21,fill:p.ink},turn)
    s('circle',{r:10,fill:coating},reel)
    return {winding,wraps,turn}
  })
  for(const x of [381,579]){
    s('circle',{cx:x,cy:419,r:21,fill:p.ink},svg)
    s('circle',{cx:x,cy:419,r:16,fill:coating},svg)
    s('circle',{cx:x,cy:419,r:6,fill:p.ink},svg)
  }
  s('path',{d:'M442 440V413L456 394H504L518 413V440Z',fill:p.ink},svg)
  s('rect',{x:458,y:403,width:44,height:26,rx:4,fill:coating},svg)
  s('path',{d:'M477 416H483V444H477Z',fill:p.accent},svg)
  const strip=api.el('div',{class:'transport','aria-hidden':true},machine)
  const title=api.el('div',{class:'piece'},strip)
  const timer=api.el('div',{class:'timer'},strip)
  const leader=api.el('div',{class:'leader','aria-hidden':true},machine)
  const segments=tracks.map(({start,end})=>{
    const part=api.el('span',{},leader)
    part.style.width=(end-start)/total*100+'%'
    return part
  })
  const needle=api.el('i',{},leader)
  let time=0,index=0
  function render(t){
    time=Math.max(0,Math.min(total,t))
    const fraction=time/total
    index=tracks.findIndex(({end})=>time<end)
    if(index<0)index=tracks.length-1
    const radius=[Math.sqrt(core**2+area*(1-fraction)),Math.sqrt(core**2+area*fraction)]
    spools.forEach(({winding,wraps,turn},i)=>{
      const r=radius[i]
      winding.setAttribute('r',r)
      wraps.forEach((g,k)=>g.setAttribute('r',core+(r-core)*(k+1)/11))
      const angle=-1060*(i?r-core:full-r)/(full-core)
      turn.setAttribute('transform','rotate('+angle+')')
    })
    // External tangents meet the underside of each idler and the moving tape pack.
    const tangent=(i,r)=>{
      const x=centers[i],u=i?579:381,dx=u-x,dy=211,L=Math.hypot(dx,dy)
      const q=(r-21)/L,slope=Math.sqrt(1-q*q)*(i?-1:1)
      const nx=(q*dx-slope*dy)/L,ny=(q*dy+slope*dx)/L
      return [[x+nx*r,208+ny*r],[u+nx*21,419+ny*21]]
    }
    const [a,b]=tangent(0,radius[0]),[d,c]=tangent(1,radius[1])
    ribbon.setAttribute('d',`M${a}L${b}A21 21 0 0 0 381 440H579A21 21 0 0 0 ${c}L${d}`)
    needle.style.left=fraction*100+'%'
    segments.forEach((g,j)=>g.style.background=j===index?p.tape:p.ink)
    title.textContent=tracks[index].title
    timer.textContent=clock(Math.floor(time))+' / '+clock(total)
    machine.setAttribute('aria-valuenow',Math.floor(time))
    machine.setAttribute('aria-valuetext',`${tracks[index].title}, ${clock(Math.floor(time))} of ${clock(total)}`)
  }
  function notify(){root.dispatchEvent(new CustomEvent('select',{detail:{index,second:Math.floor(time)},bubbles:true,composed:true}))}
  const locate=e=>{const r=leader.getBoundingClientRect();render(total*(e.clientX-r.left)/(r.width||1))}
  api.on(machine,'pointerdown',e=>{if(e.isPrimary&&e.button===0){api.stop();machine.setPointerCapture(e.pointerId);locate(e)}})
  api.on(machine,'pointermove',e=>{if(machine.hasPointerCapture(e.pointerId))locate(e)})
  api.on(machine,'lostpointercapture',notify)
  api.on(machine,'keydown',e=>{
    const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:1,ArrowDown:-1}[e.key]
    let t
    if(step)t=e.shiftKey?Math.floor(time)+step:tracks[Math.max(0,index+step)]?.start??total
    else if(e.key==='Home')t=0
    else if(e.key==='End')t=total
    else return
    e.preventDefault();api.stop();render(t);notify()
  })
  const first=tracks[Math.max(0,Math.min(tracks.length-1,Math.floor(+p.initial||0)))]
  render(first.start+(first.end-first.start)*.28)
  const seek=t=>render(t*total)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
