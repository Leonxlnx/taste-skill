export const meta={
  id:'cedar-fissure',title:'Cedar fissure',kind:'component',ratio:1.26,
  tags:['timber','woodblock','exploded view','forestry'],
  use:'Open the natural checks in a piece of timber onto Yoshida Hiroshi’s Cryptomeria Avenue.',
  interaction:'Drag away from the centre to open the grain or back towards it to close. A tap or the arrow keys also move the pieces.',
  defaults:{paper:'#2b2626',ink:'#371b0a',accent:'#ffe5a7',font:'Georgia, serif',
    images:['@material/9','@woodcut/7'],duration:2750}
}

export function mount(root,p,api){
  api.css(`
    .block{position:absolute;inset:0;cursor:grab;overflow:hidden;touch-action:pan-y;user-select:none}
    .block:active{cursor:grabbing}
    .block:focus-visible{outline:2px solid var(--accent);outline-offset:-3px}
    .avenue,.piece,.wood,.wood img,.wood svg{position:absolute;pointer-events:none}
    .avenue{left:50%;top:50%;width:116%;height:111%;object-fit:cover;object-position:49% 62%;transform-origin:50% 50%}
    .piece{filter:drop-shadow(.3cqmin 1.4cqmin 1.6cqmin #100806aa)}
    .wood,.wood img,.wood svg{inset:0;width:100%;height:100%}
    .wood{background:var(--ink)}
    .wood img{object-fit:cover}
    .wood svg{stroke-linecap:round;fill:none;stroke:var(--accent)}
  `)
  const block=api.el('div',{class:'block',role:'slider',tabindex:0,'aria-label':'Spread the fractured timber to see the cedar avenue','aria-valuemin':0,'aria-valuemax':100},root)
  const avenue=api.el('img',{src:p.images[1%p.images.length],class:'avenue',alt:''},block)
  // Four contours, traced outwards from the pith in the timber photograph.
  const fissures=[
    [[249,182],[255,178],[259,171],[270,153],[277,137],[290,111],[297,102],[309,74],[319,59],[324,43],[334,26],[341,6],[345,0]],
    [[249,182],[264,193],[290,205],[317,224],[339,243],[347,267],[351,289],[354,299],[360,307],[369,336],[371,351],[381,368],[389,399]],
    [[249,182],[219,208],[194,228],[176,247],[161,271],[149,286],[143,296],[137,312],[125,328],[115,354],[106,368],[90,399]],
    [[249,182],[222,188],[200,192],[178,197],[147,207],[117,216],[95,225],[82,227],[52,230],[26,234],[0,237]]
  ]
  const corners=[[[530,0],[530,399]],[],[[0,399]],[[0,0]]]
  const vectors=[[.49,-.091,6],[.093,.562,-4],[-.402,.396,4],[-.369,-.409,-6]]
  const pieces=fissures.map((line,i)=>{
    const part=api.el('div',{class:'piece'},block)
    const plane=api.el('div',{class:'wood'},part)
    const polygon=[...line,...corners[i],...fissures[(i+1)%4].slice().reverse()]
    plane.style.clipPath='polygon('+polygon.map(([x,y])=>(100*x/530)+'% '+(100*y/399)+'%').join(',')+')'
    api.el('img',{src:p.images[0],alt:''},plane)
    const etch=api.svg('svg',{viewBox:'0 0 530 399','aria-hidden':true},plane)
    const path=(d,stroke,width,opacity)=>api.svg('path',{d,stroke,'stroke-width':width,opacity},etch)
    // A few uneven brass arcs are inlaid across the break. They reunite as it closes.
    for(const r of [62,65,112,171,174]){
      let d=''
      for(let j=0;j<=96;j++){
        const a=j*Math.PI/48
        const l=r*(1+.024*Math.sin(3*a+.16)+.021*Math.cos(5*a))+.7*Math.sin(17*a)
        d+=(j?'L':'M')+(249+Math.cos(a)*l).toFixed(2)+' '+(182+.96*Math.sin(a)*l).toFixed(2)
      }
      path(d,'var(--ink)',1.16,.52)
      path(d,'var(--accent)',r===62||r===171?1.18:.45,.86)
    }
    const edge='M'+polygon.map(xy=>xy.join(' ')).join('L')
    path(edge,'var(--ink)',2,.74)
    path(edge,'var(--accent)',.72,.92)
    return part
  })
  let w=1,h=1,state=.28,drag
  const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>.5-.5*Math.cos(Math.PI*clamp(x))
  function pose(value){
    state=clamp(value)
    avenue.style.transform='translate(-50%,-50%) scale('+(1.46-.46*state)+')'
    pieces.forEach((part,i)=>{
      const [x,y,angle]=vectors[i]
      const open=state*(1+.13*(1-state)*Math.sin(i*3.9))
      part.style.transform='translate('+x*open*w+'px,'+y*open*h+'px) rotate('+angle*open+'deg)'
    })
    block.setAttribute('aria-valuenow',Math.round(state*100))
  }
  api.resize((W,H)=>{
    w=W;h=H
    const scale=Math.max(w/496,h/364)
    for(const part of pieces)Object.assign(part.style,{width:530*scale+'px',height:399*scale+'px',left:w/2-249*scale+'px',top:h/2-182*scale+'px',transformOrigin:'46.98% 45.61%'})
    pose(state)
  })
  const radius=e=>{
    const box=block.getBoundingClientRect()
    return Math.hypot((e.clientX-box.left)/box.width-.5,(e.clientY-box.top)/box.height-.5)
  }
  api.on(block,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();block.setPointerCapture(e.pointerId)
    drag={r:radius(e),start:state,moved:false}
  })
  api.on(block,'pointermove',e=>{
    if(!drag||!block.hasPointerCapture(e.pointerId))return
    const d=radius(e)-drag.r
    if(Math.abs(d)>.009)drag.moved=true
    if(drag.moved)pose(drag.start+2.25*d)
  })
  function expand(){
    const from=state,end=state>.62?.02:1
    api.tween(p.duration*.63,t=>pose(from+(end-from)*ease(t)))
  }
  api.on(block,'pointerup',e=>{
    if(!drag||!e.isPrimary)return
    if(!drag.moved)expand()
    drag=null
  })
  api.on(block,'pointercancel',()=>{drag=null})
  api.on(block,'keydown',e=>{
    if(e.key===' '||e.key==='Enter'){e.preventDefault();expand();return}
    const next={ArrowRight:state+.08,ArrowLeft:state-.08,ArrowUp:state+.08,ArrowDown:state-.08,Home:0,End:1}[e.key]
    if(next==null)return
    e.preventDefault();api.stop();pose(next)
  })
  const seek=t=>pose(t<.2?.28-.28*ease(t*5):ease((t-.2)/.8))
  return {seek,play:()=>api.tween(p.duration,seek)}
}
