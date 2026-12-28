export const meta={
  id:'pocket-sitters',title:'Pocket sitters',kind:'component',
  tags:['portraits','archive','locket','hinge'],
  use:'Keep pairs of archival photographs together in a hinged, engine-turned portrait case.',
  interaction:'Pull the left half shut and release to reveal another pair. A press or arrow key turns a full leaf.',
  ratio:1.55,
  defaults:{paper:'#391222',ink:'#25180d',accent:'#deb877',font:'Newsreader, Georgia, serif',
    images:['@people/0','@people/3','@people/7','@people/9','@people/6','@people/8'],duration:2070}
}

export function mount(root,p,api){
  api.css(`
    .pair{display:block;position:absolute;inset:0;cursor:grab;touch-action:pan-y;user-select:none;perspective:calc(var(--size)*4.3)}
    .pair:active{cursor:grabbing}.pair:focus-visible{outline:2px solid var(--accent);outline-offset:-5px}
    .case,.leaf,.face,.rib,.hinge,.bail,.portrait,.portrait img,.pattern,.glint{position:absolute;pointer-events:none}
    .case{width:var(--size);height:var(--size);top:50%;left:50%;transform-style:preserve-3d;transform-origin:0 50%}
    .leaf{inset:0;transform-origin:0 50%;transform-style:preserve-3d}
    .face,.rib,.portrait,.glint{border-radius:50%}
    .face{inset:0;background:conic-gradient(from 25deg,#f8e3b4,#755020 9%,#fff5cd 22%,#99662f 32%,#452613 39%,var(--accent) 49%,#fff5d5 62%,#85572a 73%,#e0bc79 79%,#5f3d16 91%,#f8e3b4);box-shadow:inset 0 0 0 calc(.005*var(--size)) #291b0e8a,inset 0 0 0 calc(.01*var(--size)) #ffefc28a;backface-visibility:hidden}
    .rear{box-shadow:calc(.034*var(--size)) calc(.062*var(--size)) calc(.11*var(--size)) #08030bb0,calc(.006*var(--size)) calc(.016*var(--size)) calc(.019*var(--size)) #14050a8f}
    .inner{transform:rotateY(180deg) translateZ(calc(var(--size)*.017))}
    .cover{transform:translateZ(calc(var(--size)*.019))}
    .rib{inset:2.6%;background:repeating-conic-gradient(#4b2b13a3 0 .45deg,#f3e3a850 .6deg 1.64deg);box-shadow:0 0 0 calc(.003*var(--size)) #473319bd}
    .rib:after{content:'';position:absolute;inset:3.3%;border-radius:50%;background:linear-gradient(134deg,#4c2b13,#ffe9a8 40%,#8c612d 80%,var(--accent))}
    .portrait{inset:7.8%;background:var(--ink);overflow:hidden;box-shadow:0 0 0 calc(.003*var(--size)) #4b3417,0 0 0 calc(.012*var(--size)) #ffebad96}
    .portrait img{width:120%;height:120%;left:-10%;top:-10%;object-fit:cover;transform:rotate(var(--counter))}
    .portrait:after{content:'';position:absolute;inset:-1%;border-radius:50%;box-shadow:inset 0 0 calc(.05*var(--size)) calc(.017*var(--size)) #160f09bb;background:linear-gradient(147deg,#fff1bc29,transparent 58%)}
    .pattern{inset:7%;width:86%;height:86%;border-radius:50%;background:conic-gradient(from 61deg,#623411,#ecd6a5,#996430,var(--accent),#fcf2d4,#795629,#623411)}
    .glint{inset:0;background:linear-gradient(123deg,transparent 17%,#fff3c445 46%,transparent 65%);mix-blend-mode:screen}
    .hinge{left:-2%;width:4%;height:32%;top:34%;border-radius:14%;background:repeating-linear-gradient(0deg,#190f0b 0 .65%,#f5d894 .8% 1.6%,transparent 2.2% 20%),linear-gradient(90deg,#6e411b,#fbe6b2 32%,var(--accent) 42%,#63370d 78%,#b07b42);transform:translateZ(calc(.032*var(--size)))}
    .bail{top:-12%;left:42.5%;width:15%;height:15%;border-radius:50%;border:calc(.018*var(--size)) solid var(--accent);box-shadow:inset 1px 2px 2px #1a080647,0 1px 1px #211100}
    .bail:after{content:'';position:absolute;left:34%;bottom:-12%;width:32%;height:40%;background:linear-gradient(90deg,#66411a,#fff4ce,var(--accent),#603718)}
  `)
  const pair=api.el('div',{class:'pair',tabindex:'0',role:'button','aria-label':'Close the portrait case and open it to the next pair.'},root)
  const box=api.el('div',{class:'case'},pair)
  api.el('div',{class:'bail'},box)
  function face(host,name){
    const circle=api.el('div',{class:'face '+name},host)
    api.el('div',{class:'rib'},circle)
    const photo=api.el('div',{class:'portrait'},circle)
    return api.el('img',{alt:'',draggable:'false'},photo)
  }
  const right=face(box,'rear'),leaf=api.el('div',{class:'leaf'},box)
  const left=face(leaf,'inner'),cover=api.el('div',{class:'face cover'},leaf)
  api.el('div',{class:'rib'},cover)
  const plate=api.el('canvas',{class:'pattern',width:720,height:720},cover)
  const g=plate.getContext('2d')
  g.translate(360,360)
  // Two slowly offset sets of engine-turned curves meet at the central boss.
  for(let i=0;i<36;i++){
    g.beginPath()
    for(let j=0;j<=1550;j++){
      const a=j/1550*2*Math.PI
      const r=195+137*Math.cos(a*13+i*Math.PI/18)+16*Math.cos(a*26-i*.3)
      g.lineTo(r*Math.cos(a),r*Math.sin(a))
    }
    g.strokeStyle=i%2?'rgba(75,35,3,.59)':'rgba(255,244,183,.8)';g.lineWidth=1.6;g.stroke()
  }
  for(const r of [25,31,37,345,351]){
    g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.strokeStyle=p.ink;g.stroke()
  }
  const glint=api.el('div',{class:'glint'},cover)
  api.el('div',{class:'hinge'},box)
  let W=1,H=1,size=1,now=0,shown=-1,grab=null,selected=0
  const n=Math.max(1,p.images.length),pages=Math.ceil(n/2)
  function render(t){
    now=t
    const page=((Math.round(t)%pages)+pages)%pages
    if(shown!==page){
      shown=page
      if(p.images.length){left.src=p.images[(2*page)%n];right.src=p.images[(2*page+1)%n]}
    }
    const portrait=H>W*1.07
    const r=portrait?-83:-7
    const closed=Math.sin(Math.PI*t)**2
    const angle=-164+164*closed
    const leftReach=Math.max(0,-Math.cos(angle*Math.PI/180))
    const offset=-.5*(1-leftReach)*size
    const gain=1+.088*closed
    box.style.transform='translateY(-50%) rotateZ('+r+'deg) scale('+gain+') translateX('+offset+'px)'
    box.style.setProperty('--counter',-r+'deg')
    leaf.style.transform='translateZ('+(size*.021)+'px) rotateY('+angle+'deg)'
    glint.style.opacity=String(.36+.55*closed)
  }
  api.resize((w,h)=>{
    W=w;H=h
    size=Math.max(1,H>W*1.07?Math.min(H/2.4,W/1.63):Math.min(W/2.42,H/1.64))
    pair.style.setProperty('--size',size+'px');render(now)
  })
  function commit(){
    const index=shown*2
    if(selected===index)return
    selected=index;root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function leafTo(target){
    const from=now
    api.tween(p.duration*Math.max(.27,Math.min(1,Math.abs(target-from))),t=>{
      render(from+(target-from)*t*t*(3-2*t))
      if(t===1)commit()
    })
  }
  api.on(pair,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();grab={id:e.pointerId,x:e.clientX,from:now};pair.setPointerCapture(e.pointerId)
  })
  api.on(pair,'pointermove',e=>{
    if(grab?.id===e.pointerId)render(grab.from+Math.max(-1,Math.min(1,(e.clientX-grab.x)/(size*1.45))))
  })
  api.on(pair,'pointerup',e=>{
    if(grab?.id!==e.pointerId)return
    const d=now-grab.from
    leafTo(Math.round(grab.from)+(Math.abs(e.clientX-grab.x)<4?1:Math.abs(d)>.29?Math.sign(d):0))
    grab=null
  })
  api.on(pair,'pointercancel',()=>{grab=null;leafTo(Math.round(now))})
  api.on(pair,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight','Enter',' '].includes(e.key))return
    e.preventDefault();leafTo(Math.round(now)+(e.key==='ArrowLeft'?-1:1))
  })
  function seek(t){render(t*t*(3-2*t));if(t===0||t===1)commit()}
  return {seek,play(){leafTo(Math.round(now)+1)}}
}
