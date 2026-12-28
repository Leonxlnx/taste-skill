export const meta={
  id:'ribbon-canon',title:'Ribbon canon',kind:'component',
  tags:['counterpoint','graphic score','engraving'],
  use:'Place the entrance of a second voice against an eight-note repeating melody.',
  interaction:'Pull the ivory part along the score or use the arrows to change the delay in half beats.',
  ratio:1.75,
  defaults:{paper:'#ed4936',ink:'#211b28',accent:'#fff7db',font:'Bodoni Moda, Georgia, serif',
    melody:[3,9,7,1,6,5,11,0],delay:2.5,duration:4500}
}
export function mount(root,p,api){
  api.css(`
    .canon{position:absolute;inset:0;isolation:isolate;overflow:hidden}
    .lines{position:absolute;inset:0;cursor:grab;touch-action:pan-y;user-select:none;outline-offset:-5px}
    .lines:active{cursor:grabbing}
    .lines svg{position:absolute;width:100%;height:100%;overflow:visible}
    .notation{position:absolute;left:4cqw;bottom:2.2cqh;display:flex;align-items:center;gap:.22em;
      font-family:var(--font);font-weight:550;font-size:min(10.2cqw,15cqh);line-height:1;letter-spacing:-.08em}
    .notation .rest{text-align:center;min-width:1em;font-variant-numeric:lining-nums;font-feature-settings:"lnum"}
    .notation sup{font-size:.52em;letter-spacing:-.05em;vertical-align:.65em;padding-left:.13em}
    .notation svg{width:.68em;height:.9em}
    .notation button{width:.66em;height:1.12em;background:none;padding:0;border:0;cursor:pointer;line-height:1;display:grid;place-items:center}
    .notation button svg{width:.47em;height:.58em}
    .notation button:hover{color:var(--accent)}
    .notation button:disabled{opacity:.33;cursor:default}
    @container(max-aspect-ratio: 4/5){
      .lines{touch-action:pan-x}
      .lines svg{height:100cqw;width:100cqh;left:50%;top:50%;transform:translate(-50%,-50%) rotate(90deg)}
      .notation{font-size:min(12cqw,9cqh);left:auto;right:4cqw;bottom:2.5cqh}
    }
  `)
  const score=api.el('div',{class:'canon'},root)
  const stage=api.el('div',{class:'lines',role:'slider',tabindex:'0','aria-label':'Delay between voices in beats',
    'aria-valuemin':'0','aria-valuemax':'7.5'},score)
  const page=api.svg('svg',{viewBox:'0 0 1280 760',preserveAspectRatio:'none','aria-hidden':'true'},stage)
  const notes=meta.defaults.melody.map((n,i)=>Number.isFinite(p.melody?.[i])?p.melody[i]:n)
  const low=Math.min(...notes),span=Math.max(1,Math.max(...notes)-low)
  const step=164
  const loop=i=>(i%8+8)%8
  const at=i=>370-(notes[loop(i)]-low)/span*337
  // Each cross section tilts independently of the sweep of the phrase.
  // A fan of engraved curves pinches, inverts, then fans out at each turn.
  const bias=[-.75,.31,.89,-.36,-.94,.83,.16,-.76]
  const swell=[44,36,64,28,47,51,30,62]
  function node(i,q){
    const j=loop(i),a=bias[j],w=swell[j]
    return [step*i+q*w*a*1.6,at(i)+q*w*(1-Math.abs(a)*.35)]
  }
  const pt=(x,y)=>Math.round(x*10)/10+' '+(Math.round(y*10)/10)
  function curve(i,q,reverse=false){
    const [x,y]=node(i,q),[x1,y1]=node(i+1,q),j=loop(i)
    const dir=at(i)>at(i+1)?1:-1
    const stretch=[1.12,.62,.94,1.02,.54,.91,1.14,.65][j]
    const fan=[-42,73,-32,41,94,-61,-46,87][j]
    const a=pt(x+step*stretch+q*fan,y+dir*(18+q*71))
    const b=pt(x1-step*stretch-q*fan*.82,y1-dir*(12+q*87))
    return 'C'+(reverse?b+' '+a+' '+pt(x,y):a+' '+b+' '+pt(x1,y1))
  }
  const strokes=[]
  for(let i=-1;i<17;i++){
    let lines='',body='M'+pt(...node(i,-.26))+curve(i,-.26)+'L'+pt(...node(i+1,.04))+curve(i,.04,true)+'Z'
    for(let s=0;s<19;s++){
      const q=2*s/18-1
      lines+='M'+pt(...node(i,q))+curve(i,q)
    }
    strokes.push({lines,body})
  }
  function voice(color,offset){
    const group=api.svg('g',{fill:color,stroke:color,transform:'translate(0 '+offset+')'},page)
    api.svg('path',{d:strokes.map(s=>s.body).join(''),stroke:'none','fill-rule':'nonzero'},group)
    api.svg('path',{d:strokes.map(s=>s.lines).join(''),fill:'none','stroke-width':2.8,'stroke-linecap':'round'},group)
    return group
  }
  const upper=voice(p.ink,63),lower=voice(p.accent,179)
  // Fine, offset overprint at the leading edge of each lower-voice note.
  let edge=''
  for(let j=-1;j<17;j++)edge+='M'+pt(...node(j,.27))+curve(j,.27)
  api.svg('path',{d:edge,fill:'none',stroke:p.ink,'stroke-width':1.7},lower)
  const mark=api.el('div',{class:'notation'},score)
  function arrow(forward){
    const btn=api.el('button',{type:'button','aria-label':forward?'Delay by half a beat':'Advance by half a beat'},mark)
    const icon=api.svg('svg',{viewBox:'0 0 36 36','aria-hidden':'true'},btn)
    api.svg('path',{d:'M2 18H33 M20 5L33 18L20 31',fill:'none',stroke:'currentColor',
      'stroke-width':2.7,transform:forward?'':'rotate(180 18 18)'},icon)
    api.on(btn,'click',()=>commit(Math.round(delay*2)/2+(forward ? .5 : -.5)))
    return btn
  }
  const earlier=arrow(false)
  const value=api.el('span',{class:'rest','aria-hidden':'true'},mark)
  const quaver=api.svg('svg',{viewBox:'0 0 52 72','aria-hidden':'true'},mark)
  api.svg('path',{d:'M30 3L34 2V51C34 62 22 70 11 69C-2 68 0 55 11 50Q21 45 30 48Z',fill:'currentColor'},quaver)
  const later=arrow(true)
  let delay=0,display=-1,phase=0,drag=null,vertical=false
  const initial=Math.max(0,Math.min(7.5,Math.round((Number(p.delay)||0)*2)/2))
  function position(n,scroll=0){
    delay=Math.max(0,Math.min(7.5,n))
    phase=scroll
    upper.setAttribute('transform','translate('+(-scroll*step)+' 63)')
    // One whole period of lead-in keeps the page inked on both edges.
    lower.setAttribute('transform','translate('+((delay-8-scroll)*step)+' 179)')
    const half=Math.round(2*delay)
    if(display===half)return
    display=half
    value.textContent=half===1?'':String(Math.floor(half/2))
    if(half%2)api.el('sup',{},value,'½')
    earlier.disabled=half===0
    later.disabled=half===15
    stage.setAttribute('aria-valuenow',half/2)
    stage.setAttribute('aria-valuetext',half/2+(half===2?' beat':' beats'))
  }
  const ease=t=>t*t*(3-2*t)
  function commit(n){
    const target=Math.max(0,Math.min(7.5,Math.round(n*2)/2)),from=delay,start=phase
    api.tween(460,t=>position(from+(target-from)*ease(t),start*(1-ease(t))))
    root.dispatchEvent(new CustomEvent('select',{detail:{index:target*2,beats:target},bubbles:true,composed:true}))
  }
  api.resize((w,h)=>{
    vertical=w<=.8*h
    stage.setAttribute('aria-orientation',vertical?'vertical':'horizontal')
  })
  api.on(stage,'keydown',e=>{
    const v={ArrowRight:.5,ArrowDown:.5,ArrowLeft:-.5,ArrowUp:-.5,Home:-delay,End:7.5-delay}[e.key]
    if(typeof v!=='number')return
    e.preventDefault();commit(delay+v)
  })
  function coord(e){return vertical?e.clientY:e.clientX}
  api.on(stage,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop()
    drag={id:e.pointerId,x:coord(e),n:delay}
    stage.setPointerCapture(e.pointerId)
  })
  api.on(stage,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const dx=coord(e)-drag.x
    if(Math.abs(dx)>2)drag.moved=true
    position(drag.n+dx*1280/(step*Math.max(1,vertical?stage.clientHeight:stage.clientWidth)),phase)
  })
  api.on(stage,'pointerup',e=>{
    if(drag?.id!==e.pointerId)return
    commit(drag.moved?delay:(Math.round(delay*2)+1)%16/2)
    drag=null
  })
  api.on(stage,'lostpointercapture',()=>{if(drag)position(Math.round(delay*2)/2);drag=null})
  position(initial)
  function seek(t){position(initial+(initial>4?-3:3)*ease(t),.86*Math.sin(t*Math.PI))}
  return {seek,play(){api.tween(p.duration,seek)}}
}
