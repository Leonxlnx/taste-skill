export const meta={
  id:'pulse-picture-cut',title:'Pulse · Five-shot cut',kind:'layout',brand:'Pulse',role:'feature',parts:['accent-take'],
  ratio:1.6,tags:['motion','sequencing','beat editor','fashion','variable lettering'],
  use:'Cut five stills to a fixed running time. Each letter of Pulse gets the same share of the word as its shot gets of the film.',
  interaction:'Click a letter to cue its shot. Drag a picture vertically, sideways on a phone, or use the plus and minus keys to give the shot more or fewer beats. Tap a shot to run from there. Play cut starts from the first.',
  defaults:{brandName:'Pulse',paper:'#db2928',ink:'#ffe3c3',accent:'#28111c',font:'Archivo, Arial, sans-serif',
    images:['@fashion/0','@fashion/9','@fashion/8','@fashion/4','@fashion/5'],beats:[2,2,4,2,2],duration:5000}
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .pulse{position:absolute;inset:0;display:grid;grid-template-rows:27fr 60fr 13fr;padding:3.3cqh 2.95cqw 1cqh;
      background:var(--paper);color:var(--ink);font-weight:620;letter-spacing:-.04em}
    button{display:flex;align-items:center;justify-content:center;cursor:pointer;border:none;background:none;padding:0;
      letter-spacing:inherit;line-height:1;font-weight:inherit}
    .name{display:flex;min-width:0;min-height:0;gap:.55cqmin}
    .glyph{position:relative;min-width:0;min-height:0;flex-basis:0;flex-shrink:1;align-self:stretch}
    .glyph svg{position:absolute;inset:0;width:100%;height:100%;display:block}
    .glyph[aria-pressed=true],.glyph:hover{color:var(--accent)}
    .glyph:focus-visible{outline-offset:2px;outline-color:var(--ink)}
    .rush{position:relative;min-width:0;min-height:0;width:100%;height:100%}
    .commands{position:relative;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;min-height:0;
      font-size:min(3cqw,4.8cqh);font-variant-numeric:tabular-nums;letter-spacing:-.053em}
    .run{justify-self:start;gap:.46em;min-height:1.4em}
    .run svg{width:.82em;height:.84em}
    .count{display:flex;align-items:center;color:var(--ink);gap:.22em}
    .count button{width:1.56em;height:1.56em;min-width:32px;min-height:32px}
    .count svg{width:.78em;height:.78em}
    .count button:disabled{opacity:.42;cursor:default}
    .commands button:hover:not(:disabled),.run:active{color:var(--accent)}
    .meter{min-width:3.4em;text-align:center;white-space:nowrap;line-height:1}
    .rate{justify-self:end;display:flex;flex-direction:row;align-items:baseline;gap:.19em;line-height:1}
    .rate small{font-size:.59em;letter-spacing:-.04em}
    @container(max-aspect-ratio:1/1){
      .pulse{padding:3cqh 3.8cqw 1.4cqh;grid-template-columns:24fr 76fr;grid-template-rows:87fr 13fr}
      .name{flex-direction:column;gap:1cqw}
      .commands{grid-column:1/-1;font-size:min(6.7cqw,5.25cqh);align-self:stretch}
      .run{min-width:1.68em;min-height:1.68em;justify-content:flex-start}
      .run svg{width:1.2em;height:1.2em}
      .run span{display:none}
      .count{gap:0}
      .count button{width:1.57em;height:1.72em}
      .rate{flex-direction:column;align-items:flex-end;gap:0}
    }
    @container(min-aspect-ratio:4/5) and (max-aspect-ratio:1/1){
      .rush{width:94%;justify-self:center}
    }
  `)
  const {el,svg,on}=api
  const custom=brandName!==meta.brand
  const scene=el('section',{class:'pulse','aria-label':brandName+' five-shot editor'},root)
  const name=el('div',{class:'name',role:'group','aria-label':brandName+(custom?'. Cue a shot by its segment.':'. Cue a shot by its letter.')},scene)
  const paths=[
    'M0 1H62Q100 1 100 35Q100 69 62 69H40V99H0ZM40 26V46H49Q60 46 60 36Q60 26 49 26Z',
    'M0 1H39V64Q39 74 50 74T61 64V1H100V65Q100 100 50 100T0 65Z',
    'M0 1H41V69H100V99H0Z',
    'M99 31H61Q60 22 49 22Q39 22 39 28C39 40 100 31 100 67Q100 100 50 100Q0 100 0 65H40Q41 77 51 77Q62 77 62 70C62 57 1 67 1 32Q1 0 50 0Q99 0 99 31Z',
    'M0 1H100V26H39V37H93V61H39V74H100V99H0Z'
  ]
  const base=paths.map((_,i)=>Math.min(6,Math.max(1,Math.round(Number(p.beats?.[i])||2))))
  const shots=paths.map((_,i)=>p.images?.[i%p.images.length]).filter(Boolean)
  const duration=Math.max(1,+p.duration||5000)
  let beats=base.slice(),selected=2
  const segments=[]
  const word=paths.map((d,i)=>{
    const b=el('button',{class:'glyph',type:'button'},name)
    const letter=svg('svg',{viewBox:'0 0 100 100',preserveAspectRatio:'none','aria-hidden':true},b)
    if(!custom)svg('path',{fill:'currentColor','fill-rule':'evenodd',d},letter)
    else{
      letter.setAttribute('overflow','hidden')
      const type=svg('text',{fill:'currentColor','font-size':100,'font-weight':900,
        'font-stretch':brandName.length<6?'125%':'100%','letter-spacing':'-.045em'},letter,brandName.toUpperCase())
      const line=svg('rect',{fill:'currentColor'},letter)
      segments.push({letter,type,line})
    }
    on(b,'click',()=>cue(i))
    on(b,'keydown',e=>{
      const dir={ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1}[e.key]
      if(!dir)return
      e.preventDefault()
      const next=(i+dir+5)%5
      word[next].focus({preventScroll:true});cue(next)
    })
    return b
  })
  const film=el('div',{class:'rush'},scene)
  const track=api.part('accent-take',film,{paper:p.paper,ink:p.ink,accent:p.accent,images:shots,beats:beats.slice(),duration})
  const bar=el('div',{class:'commands'},scene)
  const run=el('button',{class:'run',type:'button','aria-label':'Play cut from the beginning'},bar)
  const arrow=svg('svg',{viewBox:'0 0 32 32','aria-hidden':true},run)
  svg('path',{d:'M3 0L31 16 3 32Z',fill:'currentColor'},arrow)
  el('span',{},run,'Play cut')
  const count=el('div',{class:'count',role:'group','aria-label':'Selected shot length'},bar)
  function changeButton(dir){
    const b=el('button',{type:'button','aria-label':dir>0?'Add a beat':'Remove a beat'},count)
    const mark=svg('svg',{viewBox:'0 0 24 24','aria-hidden':true},b)
    svg('path',{d:dir>0?'M1 12H23M12 1V23':'M1 12H23',stroke:'currentColor','stroke-width':3},mark)
    on(b,'click',()=>edit(dir))
    return b
  }
  const minus=changeButton(-1)
  const meter=el('span',{class:'meter'},count)
  const plus=changeButton(1)
  const rate=el('div',{class:'rate'},bar)
  const speed=el('span',{},rate)
  el('small',{},rate,'BPM')
  const sum=()=>beats.reduce((a,b)=>a+b,0)
  const label=b=>b+(b===1?' beat':' beats')
  // A custom name can have any number of letters. Five adjacent viewports
  // divide the same word at the shot boundaries, including on a vertical strip.
  function fitSegments(w=root.clientWidth,h=root.clientHeight){
    const tall=w<=h
    const length=tall?name.clientHeight:name.clientWidth
    const depth=tall?name.clientWidth:name.clientHeight
    const box=segments[0].type.getBBox()
    if(!length||!depth||!box.width||!box.height)return
    const sy=Math.min(.91*depth/box.height,2*length/box.width)
    const sx=Math.min(.992*length/box.width,1.42*sy)
    const x=(length-box.width*sx)/2-box.x*sx
    const y=(.92*depth-box.height*sy)/2-box.y*sy
    const turn=tall?'translate('+depth+' 0) rotate(90) ':''
    const total=sum()
    let start=0
    segments.forEach(({letter,type,line},i)=>{
      const span=length*beats[i]/total
      letter.setAttribute('viewBox',(tall?[0,start,depth,span]:[start,0,span,depth]).join(' '))
      type.setAttribute('transform',turn+'translate('+x+' '+y+') scale('+sx+' '+sy+')')
      line.setAttribute('transform',turn+'translate(0 '+depth*.964+')')
      line.setAttribute('width',length)
      line.setAttribute('height',depth*.033)
      start+=span
    })
  }
  function reflect(){
    const total=sum()
    word.forEach((b,i)=>{
      b.style.flexGrow=beats[i]
      b.setAttribute('aria-pressed',String(i===selected))
      b.setAttribute('aria-label',(custom?brandName:meta.brand.toUpperCase()[i])+', cue shot '+(i+1)+', '+label(beats[i]))
    })
    if(custom)fitSegments()
    meter.textContent=label(beats[selected])
    minus.disabled=beats[selected]===1
    plus.disabled=beats[selected]===6
    speed.textContent=Math.round(60000*total/duration)
    rate.title=label(total)+' in '+Number((duration/1000).toFixed(2))+' seconds'
    rate.setAttribute('aria-label',rate.title+', '+speed.textContent+' beats per minute')
  }
  function cue(index){
    api.stop()
    selected=index
    const start=beats.slice(0,index).reduce((a,b)=>a+b,0)
    track.seek((start+.001)/sum())
    reflect()
  }
  function edit(change){
    const n=Math.max(1,Math.min(6,beats[selected]+change))
    if(n===beats[selected])return
    beats[selected]=n
    track.update({beats:beats.slice()})
    cue(selected)
    root.dispatchEvent(new CustomEvent('timingchange',{detail:{beats:beats.slice()},bubbles:true,composed:true}))
  }
  on(film,'select',e=>{
    if(Number.isInteger(e.detail?.index)){selected=e.detail.index;reflect()}
  })
  on(film,'timingchange',e=>{
    if(e.detail?.beats?.length!==5)return
    beats=e.detail.beats.slice();reflect()
  })
  for(const type of ['pointerdown','keydown'])on(film,type,api.stop,true)
  on(scene,'keydown',e=>{
    const d={'+':1,'=':1,'-':-1}[e.key]
    if(!d)return
    e.preventDefault()
    if(e.target===film)word[selected].focus({preventScroll:true})
    edit(d)
  })
  function seek(t){track.seek(t)}
  function play(){api.tween(duration,seek)}
  on(run,'click',play)
  reflect()
  if(custom){
    api.resize(fitSegments)
    root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fitSegments()})
  }
  return {seek,play}
}
