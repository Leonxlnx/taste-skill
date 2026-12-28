export const meta={
  id:'tempo-ligature',title:'Tempo ligature',kind:'component',ratio:1.75,
  tags:['music','rehearsal','tempo','notation','accessibility'],
  use:'Choose a rehearsal tempo and see a silent four-beat count-in at the chosen speed. Numbers give beats per minute.',
  interaction:'Tap a note or press Enter to count four beats. Use Left and Right for the other tempo markings.',
  defaults:{paper:'#f7e8ef',ink:'#261232',accent:'#ba1647',font:'"Newsreader",Georgia,serif',
    markings:['Largo','Andante','Allegro','Presto'],beats:[52,84,132,180],duration:3400}
}
export function mount(root,p,api){
  const words=meta.defaults.markings.map((word,i)=>p.markings?.[i]||word)
  const rates=meta.defaults.beats.map((b,i)=>Math.max(30,Math.min(240,Math.round(Number(p.beats?.[i])||b))))
  api.css(`
    .score{display:block;width:100%;height:100%;user-select:none;isolation:isolate;touch-action:pan-y}
    .note{cursor:pointer;outline:none}
    .note text{pointer-events:none}
    .label{font-weight:550;letter-spacing:-.04em}
    .beat{font-family:"Barlow Condensed",Impact,sans-serif;font-weight:800;letter-spacing:-.05em}
    .note:hover .oval,.note:focus-visible .oval{stroke:var(--paper);stroke-width:6}
    .note:focus-visible .ring{stroke:var(--ink);stroke-width:3}
  `)
  const stage=api.svg('svg',{class:'score',viewBox:'0 0 1000 620',preserveAspectRatio:'none',role:'group','aria-label':'Rehearsal tempo'},root)
  const traces=Array.from({length:5},(_,i)=>api.svg('path',{fill:'none',stroke:'var(--ink)','stroke-width':i%2?1.8:2.6},stage))
  let current=1,state=[0,1,0,0],height=620
  const notes=words.map((word,i)=>{
    const g=api.svg('g',{class:'note',role:'button',tabindex:0,'aria-label':word+', '+rates[i]+' beats per minute. Count four beats'},stage)
    const stem=api.svg('path',{fill:'none','stroke-width':9},g)
    const hit=api.svg('rect',{x:-93,y:0,width:186,height:'100%',fill:'transparent'},g)
    const number=api.svg('text',{class:'beat','text-anchor':'middle',textLength:143,lengthAdjust:'spacingAndGlyphs'},g,rates[i])
    const head=api.svg('g',{},g)
    const ring=api.svg('ellipse',{class:'ring',fill:'none'},head)
    const oval=api.svg('ellipse',{class:'oval'},head)
    const title=api.svg('text',{class:'label','text-anchor':'middle',fill:'var(--paper)',lengthAdjust:'spacingAndGlyphs'},head,word)
    api.on(g,'click',()=>playFour(i))
    api.on(g,'keydown',e=>{
      const to=({ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:3,' ':i,Enter:i})[e.key]
      if(to==null)return
      e.preventDefault();playFour(Math.max(0,Math.min(3,to)));notes[current].g.focus({preventScroll:true})
    })
    return {g,stem,number,head,ring,oval,title,hit}
  })
  const set=(el,values)=>{for(const key in values)el.setAttribute(key,values[key])}
  function pose(weights,impact){
    state=weights
    const centre=weights.reduce((sum,w,i)=>sum+w*i,0)
    const kick=impact*height*.064
    traces.forEach((path,j)=>{
      const y=height*(.26+j*.12),x=129+centre*246
      path.setAttribute('d',`M-140 ${y} H${x-245} C${x-130} ${y} ${x-130} ${y+kick} ${x} ${y+kick}S${x+149} ${y} ${x+245} ${y}H1140`)
    })
    notes.forEach(({g,stem,number,head,ring,oval,title,hit},i)=>{
      const w=weights[i], isLow=i<2, d=isLow?1:-1
      const x=131+i*246, y=height*[.74,.62,.38,.26][i]+kick*w
      const tall=height>850
      const rx=103+22*w,ry=height*(.09+.032*w)
      const tilt=(tall?-13:-22)+impact*w*9
      const foot=(isLow ? .063 : .937)*height
      const color=`color-mix(in srgb,var(--accent) ${w*100}%,var(--ink))`
      set(g,{transform:`translate(${x} 0)`,'aria-pressed':String(i===current)})
      const edge=rx*.87*d
      set(stem,{stroke:color,d:`M${edge} ${y}V${foot}h${-d*157}`})
      set(hit,{width:rx*2,x:-rx})
      const typeHeight=height*.181
      set(number,{x:d*8,y:foot+(isLow?typeHeight*.93:-typeHeight*.25),fill:color,'font-size':typeHeight})
      set(head,{transform:`translate(0 ${y}) rotate(${tilt})`})
      set(oval,{rx,ry,fill:color})
      set(ring,{rx:rx+6,ry:ry+6})
      set(title,{y:ry*.3,'font-size':ry*.94,textLength:rx*1.72})
    })
  }
  api.resize((w,h)=>{
    height=Math.max(495,Math.min(985,1000*h/Math.max(1,w)))
    stage.setAttribute('viewBox','0 0 1000 '+height)
    pose(state,0)
  })
  function playFour(index){
    const from=state
    current=index
    api.tween(240000/rates[index],t=>{
      const m=Math.min(1,t*5.5),blend=m*m*(3-2*m)
      const beat=(t*4)%1
      pose(from.map((v,i)=>v+(+(i===index)-v)*blend),Math.sin(Math.PI*Math.min(1,beat*1.5))**2)
    })
    root.dispatchEvent(new CustomEvent('select',{detail:{index,bpm:rates[index]},bubbles:true,composed:true}))
  }
  function seek(t){
    const k=t*3,a=(1+Math.floor(k))%4,b=(a+1)%4,v=Math.min(1,(k%1)*1.9)
    const u=v*v*(3-2*v)
    current=u<.5?a:b
    pose(words.map((_,i)=>(i===a?1-u:0)+(i===b?u:0)),Math.sin(Math.PI*(k%1))**4)
  }
  return {seek,play:()=>api.tween(p.duration,seek)}
}
