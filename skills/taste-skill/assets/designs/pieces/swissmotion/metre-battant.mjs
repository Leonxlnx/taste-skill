export const meta={
  id:'metre-battant',title:'Mètre battant',kind:'component',ratio:1.9,
  tags:['tempo','tap','music','monogram'],
  use:'Measure the tempo of a rehearsal by tapping on a moving M.',
  interaction:'Tap at least twice in time with the music, or press Space on successive beats. Arrow keys adjust the tempo by one.',
  defaults:{paper:'#f8f6ec',ink:'#1a1b22',accent:'#f2391f',font:'Archivo, Arial, sans-serif',tempo:120,unit:'bpm',duration:1540}
}
export function mount(root,p,api) {
  api.css(`
    .pulse{position:absolute;inset:0;width:100%;height:100%;display:flex;align-items:center;justify-content:space-between;border:0;padding:0 3.2%;cursor:pointer;text-align:left;background:none;touch-action:manipulation;user-select:none}
    .pulse:focus-visible{outline-offset:-5px}
    .pulse svg{display:block;width:52%;height:96%;overflow:visible}
    .reading{display:flex;flex-direction:column;justify-content:center;align-items:flex-start;width:47%;line-height:.83;font-weight:800;letter-spacing:-.086em;font-size:min(26.5cqw,48cqh);font-variant-numeric:tabular-nums}
    .reading span{display:block;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:0 .09em .08em 0}
    .reading .unit{color:var(--accent);font-size:.77em;letter-spacing:-.075em;padding:0 .09em .23em 0;line-height:1}
    @container (aspect-ratio < 11/10){
      .pulse{flex-direction:column;justify-content:center;gap:2%;padding:0 4cqw}
      .pulse svg{width:100%;height:63%;overflow:hidden}
      .reading{width:100%;flex-direction:row;align-items:baseline;gap:.027em;font-size:min(33.4cqw,28cqh)}
      .reading .unit{font-size:.63em}
    }
  `)
  const surface=api.el('button',{type:'button',class:'pulse',title:'Tap tempo'},root)
  const meter=api.svg('svg',{viewBox:'0 0 510 500','aria-hidden':'true'},surface)
  api.svg('path',{fill:'var(--ink)',d:'M2 464L85 131H182L255 282L328 131H425L508 464H399L356 305L282 464H228L154 305L111 464Z'},meter)
  const shaft=api.svg('g',{},meter)
  api.svg('path',{d:'M237 391L242 86H268L273 391Z',fill:'var(--accent)'},shaft)
  api.svg('circle',{fill:'var(--accent)',cx:255,cy:84,r:54},shaft)
  api.svg('circle',{fill:'var(--accent)',cx:255,cy:391,r:26},shaft)
  api.svg('circle',{fill:'var(--paper)',cx:255,cy:391,r:10},shaft)
  const text=api.el('span',{class:'reading'},surface)
  const number=api.el('span',{},text)
  api.el('span',{class:'unit'},text,p.unit)
  const clean=x=>Math.min(240,Math.max(30,Math.round(Number(x)||120)))
  const initial=clean(p.tempo)
  let value=0,previous=null,intervals=[],side=-1,position=-1
  function report(n,save=false){
    value=clean(n)
    number.textContent=value
    surface.setAttribute('aria-label','Tap tempo, '+value+' '+p.unit)
    if(save)root.dispatchEvent(new CustomEvent('select',{detail:{index:value-30,bpm:value},bubbles:true,composed:true}))
  }
  function swing(x) {
    position=x
    shaft.setAttribute('transform',`rotate(${x*29} 255 391)`)
  }
  function beat(){
    const a=position
    side*=-1
    api.tween(60000/value,t=>{
      const hit=t<.83?.5-.5*Math.cos(t*Math.PI/.83):1+.02*Math.sin((t-.83)*Math.PI/.17)
      swing(a+(side-a)*hit)
    })
  }
  function tap(e){
    const stamp=e.timeStamp
    const dt=stamp-previous
    if(previous==null||dt>2000)intervals=[]
    else if(dt>=245){
      intervals.push(dt)
      if(intervals.length>6)intervals.shift()
      const ordered=intervals.slice().sort((a,b)=>a-b)
      const sample=ordered.length>3?ordered.slice(1,-1):ordered
      report(60000*sample.length/sample.reduce((a,b)=>a+b,0),true)
    }else return
    previous=stamp
    beat()
  }
  api.on(surface,'click',tap)
  api.on(surface,'keydown',e=>{
    if((e.key===' '||e.key==='Enter')&&e.repeat)e.preventDefault()
    const delta={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1}[e.key]
    if(delta==null)return
    e.preventDefault()
    previous=null
    intervals=[]
    report(value+delta,true)
    beat()
  })
  function seek(t){
    if(value!==initial)report(initial)
    swing(-Math.cos(t*Math.PI*initial*p.duration/60000))
    side=position<0?-1:1
  }
  seek(0)
  return {seek,play(){previous=null;intervals=[];api.tween(p.duration,seek)}}
}
