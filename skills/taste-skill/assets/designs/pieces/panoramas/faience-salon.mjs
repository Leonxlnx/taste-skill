export const meta={
  id:'faience-salon',title:'Faience salon',kind:'component',ratio:1.55,
  tags:['ceramics','painting','composition','porcelain','gallery'],
  use:'Compare paintings as a hanging of five gilded porcelain plates with individually fluted rims.',
  interaction:'Choose any plate to exchange it with the centre. Twist the rim to inspect its image, or use the arrow keys to move around the hanging.',
  defaults:{paper:'#9ba784',ink:'#193657',accent:'#c8a05f',images:['@art/0','@art/8','@art/2','@art/4','@art/3'],duration:1380}
}
export function mount(root,p,api){
  api.css(`
    .wall,.wall:before,.dish,.basin,.ceramic,.glaze,.window,.bead,.terrace{position:absolute}
    .wall{inset:0;isolation:isolate;overflow:hidden;background:linear-gradient(116deg,#fffee329,#ffffff00 63%,#15210c33),var(--paper)}
    .wall:before{content:'';inset:-10%;background:repeating-linear-gradient(17deg,#ffffff06 0 1px,#14281604 1px 3px);pointer-events:none}
    .window{inset:-15%;pointer-events:none;transform:rotate(-26deg);filter:blur(1.5cqmin);z-index:16;
      background:linear-gradient(90deg,#14241433 6%,transparent 6% 33%,#1326111c 33.3% 36%,transparent 36.3% 82%,#23291220 82.4%),
      linear-gradient(0deg,#172e1729 16%,transparent 16.4% 84%,#1729141d 84.4%)}
    .dish{display:block;cursor:pointer;appearance:none;border:0;padding:0;margin:0;border-radius:50%;
      color:var(--ink);touch-action:pan-y;user-select:none;outline-offset:3px;
      background:radial-gradient(circle,#fff 51%,#e0e0d7 55%,#f8f6ea 61%,#fffdf5 67%,#bdbbb2 70%,#fff 71%)}
    .dish:focus-visible{outline:2px solid var(--ink)}
    .terrace{inset:1.1%;width:97.8%;height:97.8%;border-radius:50%;pointer-events:none;opacity:.85}
    .ceramic{inset:2.1%;border-radius:50%;pointer-events:none;
      background:radial-gradient(circle,transparent 58%,#e8e4d7 59%,#fffff58c 60%,#fffdf236 66%,#ffffefbf 69%,#aaa8a1 71%)}
    .basin{inset:9.1%;border-radius:50%;overflow:hidden;background:var(--ink);
      box-shadow:inset 0 0 1.4cqmin #2223,0 0 0 .11cqmin var(--ink),0 0 0 .38cqmin #fffdf6,0 0 0 .55cqmin var(--accent)}
    .basin img{display:block;object-fit:cover;pointer-events:none;width:100%;height:100%}
    .glaze,.bead{inset:0;border-radius:50%;pointer-events:none}
    .glaze{background:radial-gradient(circle at 54% 54%,transparent 37%,#080e171c 54%,#26364b37 57%,transparent 60%),
      radial-gradient(ellipse at 30% 15%,#fff4 0%,transparent 31%),linear-gradient(135deg,#fff1,transparent 47%,#030f1c0c 80%,#10213956);
      box-shadow:inset .12cqmin .13cqmin .2cqmin #fff9,inset -.14cqmin -.18cqmin .2cqmin #4540313b}
    .bead{background:radial-gradient(circle,transparent 68.3%,var(--accent) 68.5% 69%,#fbf8eab0 69.3% 70%,#5a4930 70.7%)}
  `)
  const wall=api.el('div',{class:'wall',role:'group','aria-label':'Painted plates. '+meta.interaction},root)
  const n=Math.max(1,p.images.length),at=i=>(i%n+n)%n
  let W=1,H=1,boxes=[],order=[0,1,2,3,4],focus=0,hand=null,transition=null
  const plates=Array.from({length:5},(_,i)=>{
    const node=api.el('button',{class:'dish',type:'button','aria-label':'Bring plate '+(i+1)+' to the centre'},wall)
    const ring=api.svg('svg',{class:'terrace','aria-hidden':'true',viewBox:'-100 -100 200 200'},node)
    let grooves='',flutes='',dots=''
    for(let k=0;k<52;k++){
      const a=k*Math.PI/26,xy=(x,y)=>(x*Math.cos(a)-y*Math.sin(a)).toFixed(2)+' '+(x*Math.sin(a)+y*Math.cos(a)).toFixed(2)+' '
      grooves+='M'+xy(-3.2,-86)+'Q'+xy(-5.1,-97.8)+xy(0,-97.4)+'Q'+xy(4.5,-96.1)+xy(3.2,-86)+'Q'+xy(0,-82)+xy(-3.2,-86)+'Z'
      flutes+='M'+xy(-3.7,-87)+'Q'+xy(-4,-97)+xy(0,-97.1)+'Q'+xy(2.8,-96.6)+xy(1.9,-87)+'Q'+xy(0,-83.8)+xy(-3.7,-87)+'Z'
      if(!(k%2))dots+='M'+xy(0,-87)+'Q'+xy(-4,-91)+xy(0,-95)+'Q'+xy(4,-91)+xy(0,-87)+'Z'
    }
    api.svg('path',{d:grooves,fill:'#b1aa94',opacity:'.36'},ring)
    api.svg('path',{d:flutes,fill:'#fffff8',opacity:'.88'},ring)
    api.svg('path',{d:dots,fill:'var(--ink)',opacity:'.8'},ring)
    api.el('div',{class:'ceramic'},node)
    const bowl=api.el('div',{class:'basin'},node)
    const print=api.el('img',{crossorigin:'anonymous',alt:'',draggable:'false'},bowl)
    api.el('div',{class:'glaze'},node);api.el('div',{class:'bead'},node)
    api.on(print,'error',()=>{
      if(print.hasAttribute('crossorigin')){print.removeAttribute('crossorigin');print.src=print.getAttribute('src')}
      else print.style.visibility='hidden'
    })
    api.on(print,'load',()=>{print.style.visibility='visible'})
    const src=p.images[at(i)]
    if(src)print.src=src
    return {node,print,i,angle:0}
  })
  api.el('div',{class:'window','aria-hidden':'true'},wall)
  function show(){
    for(const plate of plates){
      const {node,print,i,angle}=plate
      const slot=order.indexOf(i),t=transition?.t||0
      const dest=transition?(slot===0?transition.k:slot===transition.k?0:slot):slot
      const a=boxes[slot],b=boxes[dest],q=t*t*(3-2*t),e=dest===slot?0:Math.sin(q*Math.PI)
      const deltaX=b[0]-a[0],deltaY=b[1]-a[1]
      const x=a[0]+deltaX*q-deltaY*.25*e,y=a[1]+deltaY*q+deltaX*.25*e
      const lift=e*(dest===0?1:.19)
      const width=(a[2]+(b[2]-a[2])*q)*(1+lift*.062)
      const s=node.style
      s.width=s.height=width+'px';s.left=x-width/2+'px';s.top=y-width/2+'px'
      const turn=angle+(dest===0?.34:-.19)*e
      s.transform='rotate('+turn+'rad) scaleX('+(1-.16*e)+')'
      s.zIndex=String(e&&dest===0?10:slot===0?7:2)
      const u=width*.01
      s.boxShadow=(1.1*u)+'px '+(1.55*u)+'px '+(.92*u)+'px #2c23172b, '+((3+4*lift)*u)+'px '+((4.3+6.6*lift)*u)+'px '+((3.7+6*lift)*u)+'px #20200d55'
      print.style.transform='scale('+(n===1?1+slot*.16:1.008)+')'
      node.setAttribute('aria-pressed',String((q<.5?slot:dest)===0))
    }
  }
  function select(index){
    index=at(index)
    if(index!==focus){focus=index;root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))}
  }
  function commit(k){
    ;[order[0],order[k]]=[order[k],order[0]]
    transition=null;show();select(order[0])
  }
  function exchange(k){
    if(transition&&transition.t>=.5)commit(transition.k)
    transition=null
    if(!k)k=1
    api.tween(p.duration,t=>{if(t<1){transition={k,t};show()}else commit(k)})
  }
  function angle(e,node){
    const box=node.getBoundingClientRect()
    return Math.atan2(e.clientY-box.top-box.height/2,e.clientX-box.left-box.width/2)
  }
  for(const plate of plates){
    const {node,i}=plate
    api.on(node,'click',e=>{if(e.detail===0)exchange(order.indexOf(i))})
    api.on(node,'pointerdown',e=>{
      if(!e.isPrimary||e.button!==0)return
      api.stop();if(transition){if(transition.t>=.5)commit(transition.k);transition=null;show()}
      hand={i,id:e.pointerId,x:e.clientX,y:e.clientY,a:angle(e,node)}
      node.setPointerCapture(e.pointerId)
    })
    api.on(node,'pointermove',e=>{
      if(i!==hand?.i||e.pointerId!==hand.id)return
      const theta=angle(e,node),delta=theta-hand.a
      plate.angle+=Math.atan2(Math.sin(delta),Math.cos(delta));hand.a=theta;show()
    })
    const release=e=>{
      if(i!==hand?.i||e.pointerId!==hand.id)return
      const tap=e.type==='pointerup'&&Math.hypot(e.clientX-hand.x,e.clientY-hand.y)<6
      hand=null
      if(tap){plate.angle=0;exchange(order.indexOf(i));return}
      const start=plate.angle%(2*Math.PI),a=Math.atan2(Math.sin(start),Math.cos(start))
      api.tween(p.duration*.52,t=>{plate.angle=a*(1-t)**3;show()})
    }
    api.on(node,'pointerup',release);api.on(node,'pointercancel',release)
  }
  api.on(wall,'keydown',e=>{
    const slot={ArrowLeft:2,ArrowRight:4,ArrowUp:1,ArrowDown:3}[e.key]
    if(slot){e.preventDefault();exchange(slot)}
  })
  api.resize((w,h)=>{
    W=Math.max(w,1);H=Math.max(h,1)
    const side=H>W,long=side?H:W,short=side?W:H
    const unit=Math.min(short,long*.692),mx=long/2,my=short/2
    const offset=Math.max(long*.39,.629*unit),vy=Math.min(.307*short,.41*unit)
    boxes=[[mx,my,.82*unit],[mx-offset,my-vy,.564*unit],[mx-offset+.059*unit,my+vy,.456*unit],[mx+offset-.028*unit,my+vy,.526*unit],[mx+offset,my-vy,.506*unit]]
      .map(([x,y,d])=>side?[y,x,d]:[x,y,d])
    show()
  })
  function seek(t){
    hand=null;order=[0,1,2,3,4];plates.forEach(x=>{x.angle=0})
    transition={k:4,t}
    if(t===1)commit(4);else{if(t===0)transition=null;show();select(t>=.5?4:0)}
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
