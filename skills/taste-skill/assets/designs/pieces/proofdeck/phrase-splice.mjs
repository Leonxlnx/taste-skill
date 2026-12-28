// Positive / negative peaks every 20 ms, normalized for display. Measured from
// a local 16 kHz reading by Zira. The clip omits the final second of silence.
const take = [
  {word:'Keep',peaks:[0,0,0,0,0,0,0,0,0,0,0,0,0,0,26,28,37,33,26,27,27,24,23,21,59,31,78,55,80,63,81,57,86,59,66,51,34,20,10,8,4,3,3,3,1,1,4,5]},
  {word:'the',peaks:[4,4,9,8,18,18,82,80,85,98,87,87,73,74,65,64,58,52,30,24]},
  {word:'um',peaks:[12,9,17,10,51,29,92,46,97,55,96,55,83,46,77,45,73,40,71,43,58,40,33,28]},
  {word:'first',peaks:[18,13,12,10,11,10,11,11,15,14,16,14,76,42,92,61,96,64,94,70,100,80,88,78,90,69,83,52,73,41,68,62,60,64,52,49,35,40,35,34,10,12,4,4,4,3,2,1]},
  {word:'take.',peaks:[1,1,12,13,57,62,61,61,39,42,44,23,75,38,97,59,89,54,94,65,99,66,89,52,85,39,83,33,64,32,58,33,53,35,34,17,20,18,5,5,2,2,1,1,19,19,16,16,14,14,13,10,8,8,5,6,1,1,0,0]}
]
export const meta = {
  id:'phrase-splice', title:'Phrase splice', kind:'component',
  tags:['transcript','waveform','edit'],
  use:'Cut an aligned segment from a transcript and its waveform, keeping time in sync.',
  interaction:'Pick a word or its waveform, then choose Cut. Arrow keys move the selection. Delete cuts and Ctrl+Z restores.',
  ratio:1.77, defaults:{paper:'#191b1d',ink:'#f1f3eb',accent:'#d5f971',font:'DM Sans, sans-serif',clips:take,selected:2,duration:1900}
}

export function mount(root,p,api) {
  api.css(`
    .splice {position:absolute;inset:9% 6.5%;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:25% 51% 24%;user-select:none;--unit:min(1cqw,1.9cqh);--dim:color-mix(in srgb,var(--ink) 57%,transparent)}
    button{display:inline-flex;align-items:center;justify-content:center;cursor:pointer;background:none;padding:0;border:0;font:inherit;color:inherit}
    button:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
    .phrase{min-width:0;align-self:center;display:flex;align-items:center;font-size:calc(8.15 * var(--unit));line-height:1.2;font-weight:550;letter-spacing:-.047em}
    .word{flex:none;display:block;white-space:nowrap;letter-spacing:inherit;text-align:left;border-radius:.13em;overflow:hidden}
    .word span{display:inline-block;padding:.015em .132em .035em}
    .word[aria-pressed=true]{color:var(--paper);background:var(--accent)}
    .wave{position:relative;align-self:center;height:87%}
    .wave svg{display:block;width:100%;height:100%;overflow:visible}
    .wave g{cursor:pointer}
    .axis{position:absolute;bottom:-1%;transform:translateX(-50%);font:500 clamp(calc(2.42 * var(--unit)),10.5px,min(3.3cqw,5.08cqh))/1 'IBM Plex Mono',monospace;color:color-mix(in srgb,var(--ink) 66%,transparent)}
    .bar{display:flex;gap:calc(2.4 * var(--unit));align-items:center;align-self:end;font-size:clamp(calc(3.38 * var(--unit)),14px,min(4.35cqw,7.36cqh));font-weight:550;letter-spacing:-.02em}
    .bar button{height:clamp(2.55em,39px,min(12cqw,19.5cqh));gap:.55em;border-radius:.55em;min-width:2.4em}
    .bar button:disabled{opacity:.33;cursor:default}
    .bar .cut{padding:0 1.05em;background:var(--ink);color:var(--paper);font-variant-numeric:tabular-nums}
    .bar svg{width:1.15em;height:1.15em}
    .bar output{margin-left:auto;font:500 1.04em/1 'IBM Plex Mono',monospace;letter-spacing:-.03em}
    .bar output span{color:var(--dim)}
    @media(hover:hover) and (pointer:fine){
      .word[aria-pressed=false]:hover,.bar button:not(.cut):hover:enabled{background:color-mix(in srgb,var(--ink) 9%,transparent)}
      .bar .cut:enabled:hover{background:var(--accent)}
      .wave g:hover path{stroke:var(--accent)}
    }
    @media(prefers-reduced-motion:no-preference){.bar button:active:enabled{transform:scale(.97)}}
    @container (aspect-ratio < 1/1){
      .splice{inset:15% 6%;--unit:1cqw}
      .bar{font-size:4.35cqw}.axis{font-size:3.3cqw}
    }
    @container (aspect-ratio > 5/2){.splice{left:16%;right:16%}}
  `)
  const clips = (Array.isArray(p.clips) && p.clips.length && p.clips.every(c=>c?.word && Array.isArray(c.peaks) && c.peaks.length>=2) ? p.clips : take)
    .map(c=>({word:String(c.word),peaks:c.peaks,n:Math.floor(c.peaks.length/2)}))
  const initial=Math.max(0,Math.min(clips.length-1,Math.round(Number(p.selected)||0)))
  const total=clips.reduce((n,c)=>n+c.n,0)
  const stage=api.el('div',{class:'splice',role:'group','aria-label':'Transcript edit'},root)
  const line=api.el('div',{class:'phrase'},stage)
  const wave=api.el('div',{class:'wave','aria-hidden':'true'},stage)
  const graph=api.svg('svg',{viewBox:'0 0 '+total+' 100',preserveAspectRatio:'none'},wave)
  const set=(el,attr,value)=>el.setAttribute(attr,String(value))
  const tickStep=Math.max(5,Math.round(total/20))
  let ticks=''
  for(let i=0;i<=total;i+=tickStep) {
    const major=i%(5*tickStep)===0
    ticks+='M'+i+' 79v'+(major?7:3)
    if(major) {
      const label=api.el('span',{class:'axis'},wave,(i/50).toFixed(1)+'s')
      label.style.left=(i/total*100)+'%'
    }
  }
  api.svg('path',{d:ticks,stroke:'currentColor','stroke-width':'.24',opacity:'.36'},graph)
  api.svg('path',{d:'M0 37H'+total,stroke:'currentColor','stroke-width':'.42',opacity:'.2'},graph)
  const band=api.svg('rect',{y:0,height:74,fill:'var(--accent)',opacity:'.13'},graph)
  const boundaries=api.svg('path',{fill:'none',stroke:'var(--accent)','stroke-width':'.34'},graph)
  const end=api.svg('path',{d:'M0 3V73m-1.1 -70h1.1v3',stroke:'currentColor','stroke-width':'.36',fill:'none',opacity:'.53'},graph)
  const bar=api.el('div',{class:'bar'},stage)
  const cut=api.el('button',{class:'cut',type:'button'},bar)
  function icon(parent,d) {
    const svg=api.svg('svg',{viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.85','stroke-linejoin':'round','stroke-linecap':'round','aria-hidden':'true'},parent)
    api.svg('path',{d},svg)
  }
  icon(cut,'M8 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM8 17a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM7.6 8.5 21 19M7.6 15.5 21 5')
  const cutText=api.el('span',{},cut)
  const undo=api.el('button',{type:'button','aria-label':'Undo cut',title:'Undo cut'},bar)
  icon(undo,'M9 5 3 11l6 6M4 11h10q7 0 7 7v1')
  const clock=api.el('output',{'aria-label':'Clip duration'},bar)
  api.el('span',{},clock,'00:')
  const seconds=api.el('b',{},clock)
  const nodes=clips.map((c,i)=>{
    const word=api.el('button',{class:'word',type:'button','aria-label':'Select '+c.word},line)
    const span=api.el('span',{},word,c.word)
    const group=api.svg('g',{},graph)
    api.svg('rect',{width:c.n,height:75,fill:'transparent'},group)
    let d=''
    for(let j=0;j<c.n;j++){
      const extent=k=>Math.min(34,Math.max(.63,(Number(c.peaks[k])||0)*.335))
      d+='M'+(j+.5)+' '+(37-extent(j*2))+'V'+(37+extent(j*2+1))
    }
    const path=api.svg('path',{d,fill:'none','stroke-width':'.6','stroke-linecap':'round'},group)
    api.on(word,'click',()=>pick(i))
    api.on(group,'click',()=>pick(i))
    return {word,span,group,path}
  })
  let chosen=initial, history=[], sizes=clips.map(()=>1), previous=''
  function render() {
    let x=0
    const active=clips[chosen]
    const remaining=clips.length-history.length
    for(let i=0;i<clips.length;i++){
      const {word,group,path}=nodes[i]
      const k=sizes[i], selected=i===chosen
      word.style.width=nodes[i].width*k+'px'
      word.style.opacity=String(Math.min(1,k*1.6))
      word.disabled=k<.01
      set(word,'aria-pressed',selected)
      set(group,'transform','translate('+x+' 0) scale('+k+' 1)')
      set(group,'opacity',Math.min(1,k*1.6))
      set(path,'stroke',selected?'var(--accent)':'currentColor')
      const w=clips[i].n*k
      if(selected) {
        set(band,'x',x)
        set(band,'width',w)
        set(boundaries,'d','M'+x+' 74V0h1.4M'+(x+w)+' 0V74h-1.4')
      }
      x+=w
    }
    set(end,'transform','translate('+x+' 0)')
    seconds.textContent=(x/50).toFixed(2).padStart(5,'0')
    cutText.textContent='Cut '+(active.n/50).toFixed(2)+'s'
    cut.disabled=remaining<=1
    undo.disabled=!history.length
    const removed=history.map(i=>clips[i].word)
    const key=x.toFixed(5)+' / '+removed.join(' ')
    if(previous!==key){
      previous=key
      root.dispatchEvent(new CustomEvent('phrasesplicechange',{bubbles:true,composed:true,detail:{duration:x/50,removed}}))
    }
  }
  function fit() {
    line.style.fontSize=''
    const measure=()=>nodes.map(n=>parseFloat(getComputedStyle(n.span).width)||n.span.offsetWidth)
    let widths=measure()
    const amount=widths.reduce((a,b)=>a+b,0)
    const width=line.clientWidth
    if(width>0 && amount>width) {
      line.style.fontSize=parseFloat(getComputedStyle(line).fontSize)*width/amount*.994+'px'
      widths=measure()
    }
    nodes.forEach((node,i)=>node.width=widths[i])
    render()
  }
  api.resize(fit)
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fit()})
  function settle() {
    api.stop()
    sizes=clips.map((_,i)=>history.includes(i)?0:1)
  }
  function pick(i,focus=false) {
    if(history.includes(i))return
    settle()
    chosen=i
    render()
    if(focus)nodes[i].word.focus({preventScroll:true})
  }
  function edit(reverse,keyboard) {
    settle()
    if(reverse?!history.length:history.length>=clips.length-1)return
    const old=reverse?history.pop():chosen
    if(!reverse)history.push(old)
    const next=clips.findIndex((_,i)=>i>old&&!history.includes(i))
    const after=reverse?old:next>=0?next:clips.map((_,i)=>i).reverse().find(i=>!history.includes(i))
    const target=root.getRootNode().activeElement
    const refocus=target===nodes[old].word || (target===cut && history.length===clips.length-1) || (target===undo && !history.length)
    chosen=after
    function step(t){
      const f=1-(1-t)**3
      sizes[old]=reverse?f:1-f
      render()
    }
    if(keyboard||api.reduced)step(1)
    else api.tween(235,step)
    if(refocus)(reverse?cut:undo).focus({preventScroll:true})
  }
  api.on(cut,'click',e=>edit(false,!e.detail))
  api.on(undo,'click',e=>edit(true,!e.detail))
  api.on(stage,'keydown',e=>{
    if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){e.preventDefault();edit(true,true);return}
    if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();edit(false,true);return}
    if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return
    e.preventDefault()
    const dir=e.key==='ArrowRight'?1:-1
    let i=chosen
    do{i=(i+dir+clips.length)%clips.length}while(history.includes(i))
    pick(i,true)
  })
  function renderSeek(t) {
    const a=clips.length<2?0:Math.min(1,Math.max(0,(t-.36)/.3))
    const f=a*a*(3-2*a)
    sizes=clips.map((_,i)=>i===initial?1-f:1)
    chosen=f>=.5?(initial+1)%clips.length:initial
    history=f>=.5?[initial]:[]
    render()
  }
  return {seek(t){api.stop();renderSeek(t)},play(){api.tween(p.duration,renderSeek)}}
}
