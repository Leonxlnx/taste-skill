export const meta = {
  "id": "hinge-commuter",
  "title": "Hinge commuter",
  "kind": "component",
  "tags": [
    "folding bicycle",
    "mechanism",
    "urban",
    "projection"
  ],
  "use": "Inspect a folding commuter as the saddle drops, the handlepost tips and the front wheel swings alongside the rear.",
  "interaction": "Scrub the fold with the slider, or choose either end position.",
  "ratio": 1.55,
  "defaults": {
    "paper": "#e8edf0",
    "ink": "#252732",
    "accent": "#e14530",
    "font": "DM Sans, sans-serif",
    "open": "Ride",
    "folded": "Fold",
    "position": 0,
    "duration": 3700
  }
}

export function mount(root,p,api){
  api.css(`
    .machine{position:absolute;inset:1% 2% 16%;width:96%;height:83%;display:block}
    .fold{position:absolute;bottom:3.3%;left:10%;width:80%;display:flex;align-items:center;justify-content:center;gap:min(2.4cqw,4cqh)}
    button{font-size:clamp(11px,min(2.6cqw,3.8cqh),30px);letter-spacing:-.04em;font-weight:550;line-height:1.1;max-width:28%;border:0;background:none;padding:0;cursor:pointer;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-height:22px}
    button:hover{color:var(--accent)}
    input{appearance:none;display:block;width:min(34cqw,59cqh);height:max(22px,6cqh);margin:0;border:0;cursor:ew-resize;background:linear-gradient(to right,var(--ink),var(--ink)) center/100% 1.5px no-repeat}
    input::-webkit-slider-thumb{appearance:none;width:clamp(14px,3.9cqh,32px);aspect-ratio:1;border:none;border-radius:100%;background:var(--accent)}
    input::-moz-range-thumb{width:clamp(14px,3.9cqh,32px);height:clamp(14px,3.9cqh,32px);border:0;border-radius:100%;background:var(--accent)}
    @container (aspect-ratio < 1){.machine{inset:3% 1% 20%;width:98%;height:77%}.fold{bottom:11%;width:96%;left:2%}button{font-size:4.8cqw}input{width:46cqw}}
  `)
  const {svg:s}=api
  const scene=s('svg',{class:'machine','aria-label':'Folding bicycle mechanism',role:'img'},root)
  const controls=api.el('div',{class:'fold'},root)
  const left=api.el('button',{type:'button'},controls,p.open)
  const range=api.el('input',{type:'range',min:0,max:100,step:1,'aria-label':'Bicycle fold'},controls)
  const right=api.el('button',{type:'button'},controls,p.folded)
  const {ink,accent}=p
  const metal='#9297a0',black='#17191f',silver='#d6dbe0'
  const pi=Math.PI
  let value=0,turn=0,lift=0,drop=0,steer=0,yaw=-.24,tilt=.43
  const hinge=91
  const projection=(where,front=false)=>{
    let [x,y,z]=typeof where==='function'?where():where
    if(front){
      const vx=x
      x=x*Math.cos(turn)-(y-hinge)*Math.sin(turn)
      y=hinge+vx*Math.sin(turn)+(y-hinge)*Math.cos(turn)
    }
    const a=x*Math.cos(yaw)-y*Math.sin(yaw)
    const b=(x*Math.sin(yaw)+y*Math.cos(yaw))*Math.sin(tilt)-z*Math.cos(tilt)
    return [a,b]
  }
  const moving=[]
  const bounds=[]
  function trace(front,points,stroke,width=1,opacity=1,props={}){
    const l=s('path',{stroke,'stroke-width':width,'stroke-linecap':'round','stroke-linejoin':'round',fill:'none',opacity,...props},scene)
    moving.push(()=>{
      const pos=points.map(pt=>projection(pt,front))
      l.setAttribute('d','M'+pos.map(([x,y])=>`${x.toFixed(2)},${y.toFixed(2)}`).join('L'))
    })
    return l
  }
  function bolt(front,at,r,fill,stroke,width){
    const node=s('circle',{r,fill,stroke,'stroke-width':width},scene)
    moving.push(()=>{
      const [x,y]=projection(at,front)
      node.setAttribute('cx',x);node.setAttribute('cy',y)
    })
  }
  function ribbon(front,points,w,color=accent){
    trace(front,points,black,w+2.6)
    trace(front,points,color,w)
    trace(front,points,'#fff',w*.15,.36,{transform:`translate(0 ${-w*.25})`})
  }
  const circle=(cx,y,z,r,from=0,to=2*pi,n=56)=>Array.from({length:n+1},(_,i)=>[cx+r*Math.cos(from+(to-from)*i/n),y,z+r*Math.sin(from+(to-from)*i/n)])
  function wheel(front){
    const x=front?462:-462
    const hub=[x,0,222]
    const tire=circle(x,0,222,201)
    const tirePath=(r,col,w,a=1)=>trace(front,circle(x,0,222,r),col,w,a)
    for(const pt of tire)bounds.push([front,pt])
    for(let i=0;i<20;i++){
      const a=i*pi/10,b=a+(i%2?.63:-.63)
      trace(front,[[x+19*Math.cos(a),i%2?-24:24,222+19*Math.sin(a)],[x+164*Math.cos(b),0,222+164*Math.sin(b)]],ink,1.9,.75)
    }
    trace(front,tire,black,41)
    tirePath(209,'#54555d',5,.73)
    tirePath(190,'#b89266',17)
    tirePath(180,'#dbb58d',3)
    tirePath(174,metal,12)
    tirePath(167,ink,4)
    trace(front,circle(x,0,222,232,front?.58:.08,front?3.15:3.43,35),ink,12)
    trace(front,[hub,[x+(front?-224:-219),0,202]],ink,4)
    if(!front){
      ribbon(false,[[x-220,0,178],[x-212,0,144]],14)
      trace(false,[[-618,0,222],[-612,0,486],[-302,0,486],[-232,0,438]],ink,8)
      trace(false,[hub,[-605,0,484]],ink,6)
    }
    bolt(front,hub,28,ink,metal,4)
  }
  wheel(false)
  const bb=[-167,0,229],post=[-225,0,466]
  ribbon(false,[[-462,19,222],[-338,19,234],bb],19)
  ribbon(false,[[-462,20,222],post],15)
  ribbon(false,[bb,[-234,0,509]],39)
  const seat=(x,y,z)=>()=>[x+drop*.23,y,z-drop]
  const top=seat(-301,0,796)
  ribbon(false,[post,top],23,metal)
  trace(false,[[-230,0,481],[-235,0,510]],black,46)
  trace(false,[[-231,0,493],[-276,0,510]],black,12)
  ribbon(false,[seat(-362,0,826),seat(-295,0,796),seat(-225,0,826)],8,ink)
  trace(false,[seat(-391,0,840),seat(-330,0,829),seat(-218,0,835)],black,28)
  trace(false,[seat(-386,0,849),seat(-331,0,841),seat(-222,0,844)],metal,3)
  bounds.push([false,seat(-391,0,840)],[false,seat(-218,0,841)])
  ribbon(false,[[-273,0,446],[-215,0,381],[0,0,387]],57)
  ribbon(false,[[-182,0,301],[-132,0,383]],32)
  ribbon(false,[[0,0,387],[0,hinge,387]],42,ink)
  for(const [x,r] of [[-462,29],[-167,78]]){
    trace(false,circle(x,40,x===-462?222:229,r),black,13)
    trace(false,circle(x,40,x===-462?222:229,r-8),metal,3)
  }
  trace(false,[[-462,40,251],[-167,40,307]],black,7)
  trace(false,[[-462,40,193],[-167,40,151]],black,7)
  for(let i=0;i<5;i++){
    const a=i*2*pi/5
    trace(false,[bb,[-167+75*Math.cos(a),40,229+75*Math.sin(a)]],black,12)
  }
  ribbon(false,[[-167,51,229],[-244,55,113]],18,black)
  trace(false,[[-281,62,113],[-207,62,113]],ink,14)
  bolt(false,bb,13,metal,ink,5)
  bolt(false,[-462,28,222],9,silver)
  wheel(true)
  ribbon(true,[[0,hinge,387],[0,0,387]],42,ink)
  ribbon(true,[[0,0,387],[158,0,395],[354,0,480]],57)
  ribbon(true,[[462,0,222],[418,0,298],[355,0,477]],26)
  bolt(true,[462,0,222],12,metal,black,5)
  ribbon(true,[[362,0,455],[336,0,550]],43)
  const pivot=[333,0,554]
  const handle=(side,len=390)=>()=>{
    const [x,y,z]=pivot
    return [x+side*Math.sin(steer)-len*.064,
      y-len*Math.sin(lift)+side*Math.cos(steer)*Math.cos(lift),
      z+len*Math.cos(lift)+side*Math.cos(steer)*Math.sin(lift)]
  }
  ribbon(true,[pivot,handle(0)],34,black)
  trace(true,[handle(-238),handle(238)],ink,19)
  for(const sign of [-1,1]){
    ribbon(true,[handle(146*sign),handle(239*sign)],29,black)
    trace(true,[handle(126*sign),handle(159*sign,346),handle(213*sign,351)],ink,10)
    bounds.push([true,handle(239*sign)])
  }
  trace(true,[handle(-128),handle(-122,257),[300,-80,522],[356,-60,463]],black,4)
  bolt(true,pivot,23,black,metal,4)
  bolt(true,[0,hinge,387],29,ink,accent,7)
  bolt(true,[0,hinge,387],10,silver)
  const ease=t=>.5-.5*Math.cos(pi*Math.max(0,Math.min(1,t)))
  function render(t){
    value=t
    drop=271*ease(t/.26)
    steer=pi/2*ease((t-.05)/.25)
    lift=2.32*ease((t-.19)/.33)
    turn=pi*ease((t-.41)/.59)
    yaw=-.24-.19*ease(t)
    tilt=.43+.42*ease((t-.3)/.67)
    const points=bounds.map(([side,a])=>projection(a,side))
    const xs=points.map(a=>a[0]),ys=points.map(a=>a[1])
    const x=Math.min(...xs)-55,y=Math.min(...ys)-72
    scene.setAttribute('viewBox',`${x} ${y} ${Math.max(...xs)+55-x} ${Math.max(...ys)+65-y}`)
    moving.forEach(update=>update())
    range.value=String(Math.round(t*100))
    range.setAttribute('aria-valuetext',`${Math.round(t*100)}% folded`)
  }
  function select(index){
    const start=value
    api.tween(p.duration*Math.abs(index-start),t=>render(start+(index-start)*t))
    if(index!==start)root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  api.on(left,'click',()=>select(0))
  api.on(right,'click',()=>select(1))
  api.on(range,'input',()=>{api.stop();render(+range.value/100)})
  render(Math.max(0,Math.min(1,Number(p.position)||0)))
  return {seek:render,play(){api.tween(p.duration,render)}}
}
