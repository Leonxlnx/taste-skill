export const meta = {
  id:'crease-survey', title:'Crease survey',kind:'component',
  tags:['fieldwork','proportion','cartography','accordion'],
  use:'Shade a share of equal-area survey plots on a folded topographic sheet. The terrain is illustrative.',
  interaction:'Pull the edge of the survey across the sheet or use the arrows. Home and End reach the limits.',
  ratio:1.55,
  defaults:{paper:'#0d302e',ink:'#c1d9cb',accent:'#e3fa62',font:'Manrope, sans-serif',title:'Plots surveyed',count:33,total:52,duration:2100}
}

export function mount(root,p,api) {
  const N=Math.min(1000000,Math.max(1,Math.round(Number(p.total)||1)))
  const limit=x=>Math.max(0,Math.min(N,Math.round(x)))
  const target=limit(Number(p.count)||0)
  api.css(`
    .fold{position:absolute;inset:0;cursor:ew-resize;user-select:none;touch-action:pan-y;outline-offset:-5px}
    .fold svg.sheet{position:absolute;left:6%;width:88%;height:64%;top:29%;overflow:visible;filter:drop-shadow(.6cqmin 2.4cqmin 1.8cqmin #0015114d)}
    .figure{position:absolute;top:3%;left:5.2%;right:6%;height:25%;display:flex;justify-content:space-between;align-items:center;gap:3%;pointer-events:none}
    .share{font-size:min(15.6cqw,20cqh);font-weight:500;line-height:1;letter-spacing:-.088em;color:var(--accent)}
    .share small{font-size:.51em;letter-spacing:-.05em;vertical-align:top;display:inline-block;margin:.17em 0 0 .11em}
    .figcopy{text-align:right;max-width:51%;font-size:min(4cqw,4.7cqh);line-height:1.1;letter-spacing:-.05em;font-weight:600}
    .figcopy span{font-size:.68em;display:block;font-weight:500;letter-spacing:-.01em;line-height:1.3;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-top:.35em}
    @container(aspect-ratio < 1){.fold svg.sheet{height:60%;top:28%}.share{font-size:19cqw}.figcopy{font-size:4.7cqw}}
  `)
  const box=api.el('div',{class:'fold',role:'slider',tabindex:'0','aria-label':p.title+' · shaded area of the map','aria-valuemin':0,'aria-valuemax':N},root)
  const header=api.el('div',{class:'figure','aria-hidden':true},box)
  const pct=api.el('div',{class:'share'},header)
  const read=api.el('span',{},pct)
  api.el('small',{},pct,'%')
  const detail=api.el('div',{class:'figcopy'},header)
  const fraction=api.el('div',{},detail)
  api.el('span',{},detail,p.title)
  const s=api.svg
  const svg=s('svg',{class:'sheet','aria-hidden':true,viewBox:'0 0 960 454',preserveAspectRatio:'none'},box)
  const defs=s('defs',{},svg)
  const print=s('g',{id:'crease-survey-geography'},defs)
  s('rect',{width:960,height:384,fill:p.ink},print)
  const shaded=s('rect',{width:0,height:384,fill:p.accent},print)
  const relief=s('g',{fill:'none',stroke:p.paper,'stroke-linejoin':'round'},print)
  for(const [x,y,a,b,r] of [[58,65,191,126,19],[464,380,209,154,5],[749,75,204,112,-30],[952,384,146,101,12]]){
    const hill=s('g',{transform:`translate(${x} ${y}) rotate(${r})`},relief)
    for(let i=1;i<=16;i++) {
      const t=i/14
      let d=''
      for(let j=0;j<90;j++) {
        const z=2*Math.PI*j/90
        const k=t*(1+.095*Math.sin(4*z+t)+.052*Math.cos(7*z-t)+.058*Math.sin(3*z+.9))
        d+=(j?'L':'M')+(a*k*Math.cos(z)+t*5).toFixed(1)+' '+(b*k*Math.sin(z)-t*9).toFixed(1)
      }
      s('path',{d:d+'Z','stroke-width':i%4?1:1.7,opacity:i%4?.29:.52},hill)
    }
  }
  s('path',{d:'M-10 267C137 335 207 159 323 158S445 234 568 222 728 135 830 203 966 144 994 155L977 183C914 182 915 288 813 223S668 224 574 236 370 171 324 175C219 176 153 353 -10 292Z',fill:p.paper},print)
  s('path',{d:'M401 -4C331 28 376 128 312 170M651 213Q745 278 724 307T801 405M8 350C66 286 146 341 202 241',fill:'none',stroke:p.paper,'stroke-width':4},print)
  let grid=''
  for(let i=20;i<960;i+=40)for(let j=12;j<380;j+=40) grid+=`M${i-3} ${j}h6m-3 -3v6`
  s('path',{d:grid,stroke:p.paper,opacity:.48,'stroke-width':1.4},print)
  const rule=s('g',{},print)
  s('rect',{y:0,width:2,height:384,fill:p.paper},rule)
  s('path',{d:'M-12 0H12L0 18ZM-12 384H12L0 366Z',fill:p.paper},rule)
  const folds=Array.from({length:8},(_,i)=>{
    const g=s('g',{},svg)
    const page=s('svg',{width:120.12,height:384,overflow:'hidden',viewBox:`${i*120} 0 120 384`,preserveAspectRatio:'none'},g)
    s('use',{href:'#crease-survey-geography'},page)
    s('rect',{width:120,height:384,fill:p.paper,opacity:i%2?.2:.012},g)
    s('path',{d:'M0 .3V384',stroke:i%2?'#ffffff':p.paper,'stroke-opacity':.26,'stroke-width':1.3},g)
    return g
  })
  let current=target
  function draw(n,unfold=0){
    current=limit(n)
    const share=current/N
    const px=share*960
    shaded.setAttribute('width',px)
    rule.setAttribute('transform','translate('+px+' 0)')
    const edge=i=>35+(i%2?-1:1)*(27-20*unfold*Math.exp(-((i/8-share)**2)*17))
    folds.forEach((g,i)=>g.setAttribute('transform',`matrix(1 ${(edge(i+1)-edge(i))/120} 0 1 ${i*120} ${edge(i)})`))
    const percent=(100*share).toFixed(1).replace(/\.0$/,'')
    read.textContent=percent
    fraction.textContent=current+' / '+N
    box.setAttribute('aria-valuenow',current)
    box.setAttribute('aria-valuetext',`${current} of ${N} · ${percent}%`)
  }
  const notify=()=>root.dispatchEvent(new CustomEvent('select',{detail:{index:current},bubbles:true,composed:true}))
  const scrub=e=>{
    const rect=svg.getBoundingClientRect()
    draw((e.clientX-rect.left)*N/(rect.width||1),api.reduced?0:1)
  }
  api.on(box,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();box.setPointerCapture(e.pointerId);scrub(e)
  })
  api.on(box,'pointermove',e=>{if(box.hasPointerCapture(e.pointerId))scrub(e)})
  api.on(box,'lostpointercapture',()=>{
    const n=current
    api.tween(320,t=>draw(n,(1-t)**3))
    notify()
  })
  api.on(box,'keydown',e=>{
    const by=e.shiftKey?Math.max(1,Math.round(N/10)):1
    const v={Home:0,End:N,ArrowLeft:current-by,ArrowDown:current-by,ArrowRight:current+by,ArrowUp:current+by}[e.key]
    if(typeof v!=='number')return
    e.preventDefault();api.stop();draw(v);notify()
  })
  draw(target)
  function seek(t){draw(target*(.5-.5*Math.cos(t*Math.PI)),Math.sin(t*Math.PI))}
  return {seek,play:()=>api.tween(p.duration,seek)}
}
