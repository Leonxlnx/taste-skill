export const meta={
  id:'cast-in-motion',title:'Cast in motion',kind:'component',ratio:1.55,
  tags:['dance','repertoire','performing arts','cast','illustration'],
  use:'Filter a dance repertoire by cast size. The title clears a stage for the corresponding formation.',
  interaction:'Choose an arrangement by name, drag the dancers across the stage or use Left and Right.',
  defaults:{paper:'#ed4939',ink:'#371222',accent:'#fff2bd',font:'Anton,Impact,sans-serif',
    arrangements:['Solo','Duet','Trio','Corps'],duration:3750}
}
// Cut-paper costumes. The centre of each cut is the dancer’s hip.
const costumes=[
  [
    'M-29 -98Q-56 -130 -47 -141Q-28 -163 -16 -147Q-4 -132 -20 -121L-10 -98Z',
    'M-34 -107C-74 -106 -103 -139 -120 -164L-155 -202Q-147 -213 -138 -204L-112 -184Q-78 -145 -30 -137L-11 -105Z',
    'M-18 -107Q19 -111 57 -142L120 -177L135 -177L130 -165L62 -115Q39 -102 4 -78Z',
    'M-43 -115Q-18 -125 1 -109Q7 -80 2 -57L31 -20L-18 17Q-14 -27 -36 -67Q-53 -95 -43 -115Z',
    'M2 -37Q-38 -53 -91 -52L-154 -71L-190 -74Q-205 -66 -192 -59L-163 -55L-106 -25Q-76 -12 -39 -12Z',
    'M9 -33Q58 8 85 60L123 113L147 137Q144 149 131 142L104 123L55 80L-20 19Z',
    'M-6 -54Q-45 -31 -111 -35Q-88 30 -28 67Q-22 33 37 15L23 -33Z'
  ],
  [
    'M-24 -106L-24 -123Q-45 -140 -28 -154Q-10 -172 4 -154Q17 -135 -6 -123L-3 -106Z',
    'M-26 -115Q-49 -143 -48 -181L-47 -215Q-48 -239 -37 -239L-30 -212L-17 -161L-1 -114Z',
    'M-8 -111Q23 -144 57 -149L108 -175L137 -204L149 -199L123 -162L78 -124Q47 -112 16 -89Z',
    'M-33 -113Q-9 -125 13 -114L20 -84L5 -47Q39 -32 64 -3L30 20L-18 18Q-22 -8 -29 -46Q-42 -90 -33 -113Z',
    'M-24 -29L6 -28L8 55L-1 135L12 170L-2 176L-22 143L-31 50Z',
    'M20 -25L69 -9Q81 -1 68 23L37 60L66 102L61 120L18 76Q8 62 14 46L31 17L-8 9Z',
    'M-28 -51Q-59 -15 -63 33L-33 42Q-3 21 41 38L76 -5L4 -48Z'
  ]
]
const figures=[
  [[500,318,1.42,-9],[840,320,0,45],[100,130,0,-33],[900,100,0,40],[480,690,0,50]],
  [[414,300,1.2,-4],[659,314,1.04,21],[100,100,0,70],[780,90,0,-40],[700,640,0,-38]],
  [[530,225,.93,-15],[765,359,.87,13],[285,379,.83,19],[950,170,0,7],[350,680,0,-14]],
  [[290,216,.66,-2],[491,290,.76,9],[714,233,.71,-6],[205,442,.69,-19],[670,438,.71,20]]
]
export function mount(root,p,api){
  const words=meta.defaults.arrangements.map((s,i)=>p.arrangements?.[i]||s)
  api.css(`
    .dance{width:100%;height:100%;display:block;touch-action:pan-y;user-select:none;isolation:isolate}
    .cast{cursor:pointer;outline:none}
    .cast text{fill:var(--ink);letter-spacing:-.025em;pointer-events:none}
    .cast:hover text,.cast:focus-visible text{stroke:var(--accent);stroke-width:3;paint-order:stroke}
    .cast:focus-visible .cue{stroke:var(--ink);stroke-width:4;stroke-dasharray:12 6}
    .troupe{pointer-events:none;fill:var(--accent)}
  `)
  const scene=api.svg('svg',{class:'dance',viewBox:'0 0 1000 640',preserveAspectRatio:'none',role:'group','aria-label':'Cast size'},root)
  let current=1,pos=1,grab=null,dragged=false,stretch=1
  const titles=words.map((word,i)=>{
    const g=api.svg('g',{class:'cast',tabindex:0,role:'button','aria-label':word},scene)
    const cue=api.svg('rect',{class:'cue',fill:'transparent',y:20,height:600},g)
    const title=api.svg('text',{'text-anchor':'middle',lengthAdjust:'spacingAndGlyphs'},g,String(word).toUpperCase())
    api.on(g,'click',e=>{if(!e.detail||!dragged)go(i);dragged=false})
    api.on(g,'keydown',e=>{
      const j=({ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:3,' ':i,Enter:i})[e.key]
      if(j==null)return
      e.preventDefault();go(j);titles[current].g.focus({preventScroll:true})
    })
    return {g,cue,title}
  })
  const dancers=figures[3].map((_,i)=>{
    const group=api.svg('g',{class:'troupe','aria-hidden':true},scene)
    const form=api.svg('g',{transform:i===2||i===3?'scale(-1 1)':null},group)
    for(const d of costumes[i%2])api.svg('path',{d},form)
    const hem=i%2?'M-28 -51L4 -48M-53 34Q-24 13 22 29':'M-6 -54L23 -33M-84 -4Q-51 9 -34 40'
    api.svg('path',{d:hem,fill:'none',stroke:'var(--paper)','stroke-width':3},form)
    return group
  })
  function render(x){
    pos=x
    const a=Math.floor(x),b=Math.min(3,a+1),t=x-a
    let edge=23
    titles.forEach(({g,cue,title},i)=>{
      const w=Math.max(0,1-Math.abs(x-i)),width=102+546*w,cx=edge+width*.5
      const turn=Math.max(0,Math.min(1,(w-.15)/.74))
      const face=turn*turn*(3-2*turn)
      const angle=(i%2?90:-90)*(1-face)
      const c=Math.cos(angle*Math.PI/180),s=Math.abs(Math.sin(angle*Math.PI/180))
      const length=420+214*face, cap=89+411*face
      const shrink=Math.min(1,(width-7)/(length*c+cap*s),533/(length*s+cap*c))
      g.setAttribute('aria-pressed',String(i===Math.round(x)))
      cue.setAttribute('x',edge);cue.setAttribute('width',width)
      const size=(101+469*face)*shrink
      title.setAttribute('font-size',size)
      title.setAttribute('textLength',length*shrink)
      title.setAttribute('transform',`translate(${cx} 326) rotate(${angle}) translate(0 ${size*.435})`)
      edge+=width
    })
    dancers.forEach((g,i)=>{
      const [x0,y0,s,r]=figures[a][i].map((v,j)=>v+(figures[b][i][j]-v)*t)
      const leap=Math.sin(t*Math.PI)*(i%2?22:-40)
      g.setAttribute('transform',`translate(${x0} ${y0+leap}) scale(${s/stretch} ${s*stretch}) rotate(${r+leap*.42})`)
      g.setAttribute('visibility',s<.005?'hidden':'visible')
    })
  }
  function go(i){
    const from=pos,index=Math.max(0,Math.min(3,i))
    current=index
    api.tween(p.duration*.2,t=>render(from+(index-from)*(t*t*(3-2*t))))
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  api.on(scene,'pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return
    grab={x:e.clientX,id:e.pointerId,pos};dragged=false
  })
  api.on(scene,'pointermove',e=>{
    if(grab?.id!==e.pointerId)return
    const dx=e.clientX-grab.x
    if(!dragged&&Math.abs(dx)>6){dragged=true;scene.setPointerCapture(e.pointerId);api.stop()}
    if(dragged)render(Math.max(0,Math.min(3,grab.pos+dx*3.4/Math.max(1,scene.getBoundingClientRect().width))))
  })
  api.on(scene,'pointerup',()=>{if(grab&&dragged)go(Math.round(pos));grab=null})
  api.on(scene,'pointerleave',()=>{if(!dragged)grab=null})
  api.on(scene,'pointercancel',()=>{if(grab&&dragged)render(current);grab=null})
  function seek(t){
    const x=t*3,k=Math.min(2,Math.floor(x)),s=Math.min(1,(x-k)*1.3)
    const order=[1,0,2,3]
    render(order[k]+(order[k+1]-order[k])*s*s*(3-2*s))
    current=Math.round(pos)
  }
  api.resize((w,h)=>{
    stretch=Math.min(1.13,Math.max(.69,Math.sqrt(Math.max(w,1)*.64/Math.max(h,1))))
    render(pos)
  })
  return {seek,play:()=>api.tween(p.duration,seek)}
}
